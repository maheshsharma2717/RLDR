import { NextRequest, NextResponse } from 'next/server';
import { getLeads } from '@/lib/dynamodb';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const from = url.searchParams.get('from') || '2025-01-01';
  const to = url.searchParams.get('to') || '2025-12-31';
  const campaign = url.searchParams.get('campaign') || '';
  const pageSize = Number(url.searchParams.get('pageSize')) || 10;

  // lastEvaluatedKey could be a JSON string in query param - parse it if exists
  const lastEvaluatedKeyParam = url.searchParams.get('lastEvaluatedKey');
  let lastEvaluatedKey;
  if (lastEvaluatedKeyParam) {
    try {
      lastEvaluatedKey = JSON.parse(lastEvaluatedKeyParam);
    } catch {
      lastEvaluatedKey = undefined;
    }
  }

  // Call getLeads with parameters for filtering and pagination
  const leads = await getLeads(from, to, campaign, pageSize, lastEvaluatedKey);

  return NextResponse.json({
    items: leads.items,
    lastEvaluatedKey: leads.lastEvaluatedKey,
    totalCount: leads.items.length,
  });
}
