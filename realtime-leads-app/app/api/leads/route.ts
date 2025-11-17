import { NextRequest, NextResponse } from "next/server";
import { hashPII, putLead, appendLeadEvent } from "@/lib/dynamodb";
import { sendLeadToLeadByte, callApiQueue } from "@/lib/leadbyte";

export async function POST(req: NextRequest) {
  const data = await req.json();
  // 1. Generate numeric LeadId (example: Date.now())
  const lead_id = Date.now().toString(); // Replace with a better unique numeric generator for production

  // 2. Hash personally identifiable info
  const email_hash = data.email ? await hashPII(data.email) : null;
  const phone_hash = data.phone1 ? await hashPII(data.phone1) : null;
  const postcode_hash = data.Postcode ? await hashPII(data.Postcode) : null;

  // 3. Build the lead snapshot
  const leadSnapshot = {
    lead_id,
    created_at_iso: new Date().toISOString(),
    campaign: data.campaign,
    params_json: data.params,
    email_hash,
    phone_hash,
    postcode_hash,
    current_disposition: "Pending",
  };

  // 4. Save to DynamoDB -- add helper in lib/dynamodb.ts
  await putLead(leadSnapshot);
  await appendLeadEvent(lead_id, "lead.created", {});

  // 5. Send to LeadByte (lib/leadbyte.ts)
  const lbResponse = await sendLeadToLeadByte({ ...data, c1: lead_id });
  const queueId = lbResponse.results?.[0]?.queueId;
  if (!queueId) {
    // handle error, save failed request to LbOutboundAudit
    return NextResponse.json({ error: "No queueId from LeadByte" }, { status: 500 });
  }
  await appendLeadEvent(lead_id, "lb.queued", { queueId });
  // Update snapshot with queueId
  await putLead({ ...leadSnapshot, lb_queue_id: queueId });

  // 6. Call apiqueue to finalize immediately
  const apiQueueRes = await callApiQueue(queueId);
  const record = apiQueueRes.records?.[0];
  let lb_lead_id = null;
  if (record?.status === "Approved") {
    lb_lead_id = record.response?.leadId;
    await appendLeadEvent(lead_id, "lb.apiqueue_approved", record);
    await putLead({ ...leadSnapshot, lb_queue_id: queueId, lb_lead_id, current_disposition: "Submitted" });
  } else {
    await appendLeadEvent(lead_id, "lb.apiqueue_rejected", record);
    await putLead({ ...leadSnapshot, lb_queue_id: queueId, current_disposition: "Rejected (LB)" });
  }

  // 7. Return response
  return NextResponse.json({
    lead_id,
    lb_lead_id,
    status: record?.status === "Approved" ? "accepted" : "rejected",
  });
}
