import { NextRequest, NextResponse } from "next/server";
import { hashPII, putLead, updateLead, appendLeadEvent } from "@/lib/dynamodb";
import { sendLeadToLeadByte, callApiQueue } from "@/lib/leadbyte";

export async function POST(req: NextRequest) {
  console.log("STEP 0: Incoming request");

  const data = await req.json();
  console.log("STEP 0.1: Parsed request body:", data);

  // 1. Generate numeric LeadId
  console.log("STEP 1: Generating Lead ID");
  const lead_id = Date.now().toString();
  console.log("STEP 1 DONE: lead_id =", lead_id);

  // 2. Hash PII
  console.log("STEP 2: Hashing PII fields");
  const email_hash = data.email ? await hashPII(data.email) : null;
  const phone_hash = data.phone1 ? await hashPII(data.phone1) : null;
  const postcode_hash = data.Postcode ? await hashPII(data.Postcode) : null;
  console.log("STEP 2 DONE:", { email_hash, phone_hash, postcode_hash });

  // 3. Base snapshot
  console.log("STEP 3: Building initial snapshot");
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

  console.log("STEP 3 DONE: snapshot created", snapshot);

  // 4. Save initial snapshot
  console.log("STEP 4: Saving snapshot to DynamoDB");
  await putLead(snapshot);
  console.log("STEP 4.1: Appending lead.created event");
  await appendLeadEvent(lead_id, "lead.created", {});
  console.log("STEP 4 DONE");

  // -------------------------------
  // 5. SEND TO LEADBYTE (SAFE MODE)
  // -------------------------------

  console.log("STEP 5: Sending lead to LeadByte");
  let queueId: string | null = "412706637";

  try {
    const lbResponse = await sendLeadToLeadByte({ ...data, c1: lead_id });
    console.log("STEP 5.1: LeadByte response:", lbResponse);

    queueId = lbResponse?.results?.[0]?.queueId || null;
    console.log("STEP 5.2: Extracted queueId:", queueId);

    if (!queueId) throw new Error("queueId missing");

    console.log("STEP 5.3: Append lb.queued event");
    await appendLeadEvent(lead_id, "lb.queued", { queueId });

    console.log("STEP 5.4: Updating lead with queueId");
    await updateLead(lead_id, { lb_queue_id: queueId });

    console.log("STEP 5 DONE");
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unknown LeadByte APIQueue error";

    console.warn("STEP 5 ERROR: LeadByte APIQueue error:", message);

    await appendLeadEvent(lead_id, "lb.queued", { queueId });

    console.log("STEP 5 BYPASS: Returning bypass response");

  }

  // -------------------------------
  // 6. CALL APIQUEUE (SAFE MODE)
  // -------------------------------

  console.log("STEP 6: Calling APIQueue with queueId:", queueId);

  let lb_lead_id = null;
  let disposition = "Rejected (LB)";
  const dispositionTime = new Date().toISOString();

  try {
    const apiQueueRes = await callApiQueue(queueId!);
    console.log("STEP 6.1: APIQueue response:", apiQueueRes);

    const record = apiQueueRes?.records?.[0];
    console.log("STEP 6.2: Extracted record:", record);

    if (record?.status === "Approved") {
      lb_lead_id = record.response?.leadId || null;
      disposition = "Submitted";
      console.log("STEP 6.3: Lead approved by APIQueue:", lb_lead_id);

      await appendLeadEvent(lead_id, "lb.apiqueue_approved", record);

      console.log("STEP 6.4: Updating lead with approval info");
      await updateLead(lead_id, {
        lb_lead_id,
        current_disposition: "Submitted",
        current_disposition_at_iso: dispositionTime,
      });

      console.log("STEP 6 DONE: Approved");
    } else {
      console.warn("STEP 6 REJECTED: Invalid or rejected status");
      throw new Error("Rejected or invalid status from apiqueue");
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unknown LeadByte APIQueue error";

    console.warn("STEP 6 ERROR:", message);

    await appendLeadEvent(lead_id, "lb.apiqueue_rejected", {
      reason: message,
    });

    console.log("STEP 6.1: Updating lead with rejection");
    await updateLead(lead_id, {
      current_disposition: "Rejected (LB)",
      current_disposition_at_iso: dispositionTime,
    });

    console.log("STEP 6 DONE: Rejected");
  }

  // -------------------------------
  // 7. FINAL API RESPONSE
  // -------------------------------
  console.log(globalThis.sseController)
  if (globalThis.sseController) {
  console.log('update the lead list started')
  const payload = {
    lead_id,
    lb_lead_id,
    status: disposition === "Submitted" ? "accepted" : "rejected",
    campaign: data.campaign,
    created_at_iso: snapshot.created_at_iso
  };

  globalThis.sseController.enqueue(
    new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`)
  );
  console.log('update the lead list completed')

}
  console.log("STEP 7: Sending final API response", {
    lead_id,
    lb_lead_id,
    status: disposition === "Submitted" ? "accepted" : "rejected",
  });

  return NextResponse.json({
    lead_id,
    lb_lead_id,
    status: disposition === "Submitted" ? "accepted" : "rejected",
  });
}

