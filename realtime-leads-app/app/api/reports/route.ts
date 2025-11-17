import { NextRequest, NextResponse } from 'next/server';
import { getLeads } from '@/lib/dynamodb';
import { verifyToken } from '@/lib/verifyToken';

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

  const leads = await getLeads(from, to, campaign, pageSize, lastEvaluatedKey);

  return NextResponse.json({
    items: leads.items,
    lastEvaluatedKey: leads.lastEvaluatedKey,
    totalCount: leads.items.length,
  });
}
