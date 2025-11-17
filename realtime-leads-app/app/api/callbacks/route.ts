import { NextRequest, NextResponse } from 'next/server';
import { getLeadByLbLeadId, appendLeadEvent, updateLeadSnapshotDisposition } from '@/lib/dynamodb';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { leadId: lb_lead_id, status } = data;

    // Look up our lead snapshot by LB's leadId
    const lead = await getLeadByLbLeadId(lb_lead_id);

    if (!lead) {
      // Log unmatched callback leadId but return 200 OK (no error)
      console.warn(`Callback leadId not found in system: ${lb_lead_id}`);
      // Put CloudWatch logging here if desired
      return NextResponse.json({ ok: true });
    }

    // Append client.disposition event to LeadEvents
    await appendLeadEvent(lead.lead_id, 'client.disposition', { status });

    // Update lead snapshot with latest disposition and timestamp
    await updateLeadSnapshotDisposition(lead.lead_id, status);

    // Return success
    return NextResponse.json({ message: 'Callback processed', ok: true, data });
  } catch (error) {
    console.error('Error processing callback:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
