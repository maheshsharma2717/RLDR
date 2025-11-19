import { NextRequest, NextResponse } from "next/server";
import { POST as createLeadHandler } from "@/app/api/leads/route";

// This wrapper allows you to test your main POST handler
export async function GET() {
  const mockPayload = {
    campid: "WILLS--ESTATE-PLANN",
    sid: "412706637",
    email: "clairetest@gmail.com",
    firstname: "David",
    lastname: "test",
    phone1: "+447788402163",
    Postcode: "LE11LF",
    which_service: "wills",
    campaign: "Google_Wills_UK_Alpha",
    params: {
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "wills-alpha",
      gclid: "CjwK...",
    },
  };

  const request = new NextRequest("http://localhost:3000/leads", {
    method: "POST",
    body: JSON.stringify(mockPayload),
  });

  return createLeadHandler(request);
}
