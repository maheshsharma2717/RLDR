// types/leadbyte.ts

export interface LeadByteCreatePayload {
  campid: string;
  sid: string;
  email: string;
  firstname: string;
  lastname: string;
  phone1: string;
  Postcode: string;
  which_service: string;
  campaign: string;
  params: Record<string, string>;
  c1: string; // your internal LeadId
  // Add more fields if needed by LeadByte API
}

export interface LeadByteCreateResponse {
  status: string;
  code: number;
  message: string;
  results: Array<{
    queueId: string;
    status: string;
    code: number;
  }>;
}

export interface LeadByteApiQueueResponse {
  status: string;
  message: string;
  records: Array<{
    queueId: string;
    status: string;
    processed: string;
    response: {
      code: number;
      response: string;
      info: Array<Record<string, unknown>>;
      leadId: number;
      rejectionId: number | null;
      timestamp: string;
    };
  }>;
}
