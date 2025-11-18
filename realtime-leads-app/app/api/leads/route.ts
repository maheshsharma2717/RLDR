import { NextRequest, NextResponse } from "next/server";
import { hashPII, putLead, updateLead, appendLeadEvent } from "@/lib/dynamodb";
import { sendLeadToLeadByte, callApiQueue } from "@/lib/leadbyte";

export async function POST(req: NextRequest) {
  const data = await req.json();

  // 1. Generate numeric LeadId
  const lead_id = Date.now().toString();

  // 2. Hash PII
  const email_hash = data.email ? await hashPII(data.email) : null;
  const phone_hash = data.phone1 ? await hashPII(data.phone1) : null;
  const postcode_hash = data.Postcode ? await hashPII(data.Postcode) : null;

  // 3. Base snapshot
  const created_at_iso = new Date().toISOString();
  const dateKey = created_at_iso.slice(0, 10).replace(/-/g, "");

  const snapshot = {
    lead_id,
    created_at_iso,
    campaign: data.campaign,
    params_json: data.params,

    email_hash,
    phone_hash,
    postcode_hash,

    current_disposition: "Pending",
    current_disposition_at_iso: created_at_iso,

    gsi1_pk: `date#${dateKey}`,
    gsi1_sk: `${created_at_iso}#${lead_id}`,
  };

  // 4. Save initial snapshot
  await putLead(snapshot);
  await appendLeadEvent(lead_id, "lead.created", {});

  // -------------------------------
  // 5. SEND TO LEADBYTE (SAFE MODE)
  // -------------------------------
  let queueId: string | null = "412706637";

  try {
    const lbResponse = await sendLeadToLeadByte({ ...data, c1: lead_id });
    queueId = lbResponse?.results?.[0]?.queueId || null;

    if (!queueId) throw new Error("queueId missing");

    await appendLeadEvent(lead_id, "lb.queued", { queueId });

    await updateLead(lead_id, { lb_queue_id: queueId });
  }catch (err: unknown) {
  const message =
    err instanceof Error ? err.message : "Unknown LeadByte APIQueue error";

  console.warn("LeadByte APIQueue error:", message);
    await appendLeadEvent(lead_id, "lb.queued", { queueId });

    return NextResponse.json(
      {
        lead_id,
        status: "bypassed",
        message: "LeadByte send failed, bypassing LB workflow",
      },
      { status: 200 }
    );
  }

  // -------------------------------
  // 6. CALL APIQUEUE (SAFE MODE)
  // -------------------------------
  let lb_lead_id = null;
  let disposition = "Rejected (LB)";
  const dispositionTime = new Date().toISOString();

  try {
    const apiQueueRes = await callApiQueue(queueId!);
    const record = apiQueueRes?.records?.[0];

    if (record?.status === "Approved") {
      lb_lead_id = record.response?.leadId || null;
      disposition = "Submitted";

      await appendLeadEvent(lead_id, "lb.apiqueue_approved", record);

      await updateLead(lead_id, {
        lb_lead_id,
        current_disposition: "Submitted",
        current_disposition_at_iso: dispositionTime,
      });
    } else {
      throw new Error("Rejected or invalid status from apiqueue");
    }
  } catch (err: unknown) {
  const message =
    err instanceof Error ? err.message : "Unknown LeadByte APIQueue error";

  console.warn("LeadByte APIQueue error:", message);

  await appendLeadEvent(lead_id, "lb.apiqueue_rejected", {
    reason: message,
  });

  await updateLead(lead_id, {
    current_disposition: "Rejected (LB)",
    current_disposition_at_iso: dispositionTime,
  });
}
  // -------------------------------
  // 7. FINAL API RESPONSE
  // -------------------------------
  return NextResponse.json({
    lead_id,
    lb_lead_id,
    status: disposition === "Submitted" ? "accepted" : "rejected",
  });
}
