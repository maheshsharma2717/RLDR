import { NextRequest, NextResponse } from 'next/server';
import { getAllLeadsScan, getLeads } from '@/lib/dynamodb';
import { verifyToken } from '@/lib/verifyToken';
import { unmarshall } from '@aws-sdk/util-dynamodb';

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '');
  const user = verifyToken(token);

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized - Invalid or missing token' },
      { status: 401 }
    );
  }

  const url = new URL(request.url);
  const from = url.searchParams.get('from') || '2025-01-01';
  const to = url.searchParams.get('to') || '2025-12-31';
  const campaign = url.searchParams.get('campaign') || '';
  const pageSize = Number(url.searchParams.get('pageSize')) || 10;

  const lastEvaluatedKeyParam = url.searchParams.get('lastEvaluatedKey');
  let lastEvaluatedKey;
  if (lastEvaluatedKeyParam) {
    try {
      lastEvaluatedKey = JSON.parse(lastEvaluatedKeyParam);
    } catch {
      lastEvaluatedKey = undefined;
    }
  }

  //const leads = await getLeads(from, campaign, pageSize, lastEvaluatedKey);
const leads= await getAllLeadsScan(from,to,campaign,pageSize)
const cleanItems = leads.items?.map(item => unmarshall(item)).sort((a, b) => {
    // We use Date.parse to convert the ISO strings to milliseconds for comparison
    const timeA = Date.parse(a.current_disposition_at_iso);
    const timeB = Date.parse(b.current_disposition_at_iso);
    
    // For DESCENDING order (latest disposition first): B - A
    // Note: Use a fallback to 0 if the field is missing (though it shouldn't be for disposed leads)
    return (timeB || 0) - (timeA || 0); 
  });;

  return NextResponse.json({
    items: cleanItems,
     lastEvaluatedKey: leads.lastEvaluatedKey,
  totalCount: cleanItems?.length,
  });
}
