// lib/leadbyte.ts

import axios from "axios";
import type { LeadByteCreatePayload, LeadByteCreateResponse, LeadByteApiQueueResponse } from "@/types/leadbyte";

const LEADBYTE_API_URL = process.env.LEADBYTE_API_URL!;
const LEADBYTE_API_KEY = process.env.LEADBYTE_API_KEY!;

export async function sendLeadToLeadByte(payload: LeadByteCreatePayload): Promise<LeadByteCreateResponse> {
  const url = `${LEADBYTE_API_URL}/lead.create.json`;
  const data = { ...payload, key: LEADBYTE_API_KEY };
  const res = await axios.post<LeadByteCreateResponse>(url, data, {
    headers: { "Content-Type": "application/json" }
  });
  return res.data;
}

export async function callApiQueue(queueId: string): Promise<LeadByteApiQueueResponse> {
  const url = `${LEADBYTE_API_URL}/apiqueue.json`;
  const data = { queueId, key: LEADBYTE_API_KEY };
  const res = await axios.post<LeadByteApiQueueResponse>(url, data, {
    headers: { "Content-Type": "application/json" }
  });
  return res.data;
}
