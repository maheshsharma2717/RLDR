// lib/leadbyte.ts

import axios from "axios";
import type { LeadByteCreatePayload, LeadByteCreateResponse, LeadByteApiQueueResponse } from "@/types/leadbyte";

const LEADBYTE_API_URL = process.env.LEADBYTE_API_URL!;
const LEADBYTE_API_KEY = process.env.LEADBYTE_API_KEY!;

// export async function sendLeadToLeadByte(payload: LeadByteCreatePayload): Promise<LeadByteCreateResponse> {
//   const url = `${LEADBYTE_API_URL}/lead.create.json`;
//   const data = { ...payload, key: LEADBYTE_API_KEY };
//   const res = await axios.post<LeadByteCreateResponse>(url, data, {
//     headers: { "Content-Type": "application/json" }
//   });
//   return res.data;
// }
export async function sendLeadToLeadByte(payload: LeadByteCreatePayload): Promise<LeadByteCreateResponse> {
  
  console.log('dummy response -- need to use commented part to send Lead To Lead Byte')
  return {
        results: [
            { queueId: "ac1e0ac0-ac689d6a-691c47c5-365b-a14c658b" }
        ]
    } as LeadByteCreateResponse;
}

export async function callApiQueue(queueId: string): Promise<LeadByteApiQueueResponse> {
  // sanitize inputs: trim whitespace and strip surrounding quotes
  const sanitize = (s: string) => (s ?? "").trim().replace(/^['"]+|['"]+$/g, "");
  const base = sanitize(LEADBYTE_API_URL);
  const id = sanitize(queueId);

  if (!base) throw new Error("LEADBYTE_API_URL is not configured");
  if (!id) throw new Error("queueId is empty");

  // ensure no duplicate slashes and safely encode the id
  const url = `${base.replace(/\/+$/g, "")}/apiqueue/${encodeURIComponent(id)}`;
  console.log("Calling LeadByte apiqueue", { url });

  try {
    const res = await axios.get<LeadByteApiQueueResponse>(url, {
      headers: { "Content-Type": "application/json", "X-Key": LEADBYTE_API_KEY }
    });
    console.log("LeadByte apiqueue response", res.data);
    return res.data;
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unknown LeadByte APIQueue error";

    console.error("LeadByte apiqueue error", message ?? err);
    // rethrow a clearer error so callers can handle/report appropriately
    throw new Error(`Failed to call LeadByte apiqueue: ${message ?? err}`);
  }
}
