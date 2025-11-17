'use client';

import { useEffect, useState } from 'react';

type Lead = {
  lead_id: string;
  lb_lead_id?: string;
  created_at_iso: string;
  campaign: string;
  current_disposition?: string;
};

type FilterState = {
  from: string;
  to: string;
  campaign: string[];
  params: string[];
};

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    from: new Date().toISOString().slice(0, 10) + 'T00:00:00', // today start
    to: new Date().toISOString().slice(0, 10) + 'T23:59:59',   // today end
    campaign: [],
    params: [],
  });
  const pageSize = 50;

  async function fetchLeads(append = false) {
    setLoading(true);
    setError(null);
    try {
      const url = new URL('/api/reports', window.location.origin);
      url.searchParams.append('pageSize', pageSize.toString());
      url.searchParams.append('from', filters.from);
      url.searchParams.append('to', filters.to);
      if (filters.campaign.length) url.searchParams.append('campaign', filters.campaign.join(','));
      if (filters.params.length) url.searchParams.append('params', filters.params.join(','));
      if (lastKey) url.searchParams.append('lastKey', lastKey);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error('Failed to fetch leads');
      const data = (await res.json()) as { items: Lead[]; lastEvaluatedKey?: string };
      setLeads((prev) => (append ? [...prev, ...data.items] : data.items));
      setLastKey(data.lastEvaluatedKey ?? null);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError('Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeads(false);
  }, [filters]);

  function handleCampaignChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const selected = Array.from(e.target.selectedOptions, (option) => option.value);
    setFilters((prev) => ({ ...prev, campaign: selected }));
  }

  // similarly handlers for from, to, params...

  return (
    <main className="p-4">
      <h1 className="text-xl font-bold mb-4">Lead Dashboard</h1>

      {/* Filters Section */}
      <section className="mb-4 space-y-2">
        <label>
          From:{' '}
          <input
            type="datetime-local"
            value={filters.from}
            onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
          />
        </label>
        <label>
          To:{' '}
          <input
            type="datetime-local"
            value={filters.to}
            onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
          />
        </label>
        <label>
          Campaign:
          <select multiple value={filters.campaign} onChange={handleCampaignChange}>
            {/* Populate options dynamically */}
            <option value="campaign1">Campaign 1</option>
            <option value="campaign2">Campaign 2</option>
          </select>
        </label>

        {/* Add params filter similarly */}
      </section>

      {/* Main Table */}
      <section>
        {error && <p className="text-red-600 mb-2">Error: {error}</p>}
        {loading && <p>Loading...</p>}
        {!loading && leads.length === 0 && <p>No leads found.</p>}
        {leads.length > 0 && (
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr>
                <th className="border border-gray-300 px-2 py-1">LeadId</th>
                <th className="border border-gray-300 px-2 py-1">LB LeadId</th>
                <th className="border border-gray-300 px-2 py-1">Created Date</th>
                <th className="border border-gray-300 px-2 py-1">Campaign</th>
                <th className="border border-gray-300 px-2 py-1">Current Disposition</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.lead_id}>
                  <td className="border border-gray-300 px-2 py-1">{lead.lead_id}</td>
                  <td className="border border-gray-300 px-2 py-1">{lead.lb_lead_id ?? '-'}</td>
                  <td className="border border-gray-300 px-2 py-1">{new Date(lead.created_at_iso).toLocaleString()}</td>
                  <td className="border border-gray-300 px-2 py-1">{lead.campaign}</td>
                  <td className="border border-gray-300 px-2 py-1">{lead.current_disposition ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!loading && lastKey && (
          <button
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
            onClick={() => fetchLeads(true)}
            disabled={loading}
            aria-label="Load more leads"
          >
            Load More
          </button>
        )}
      </section>
    </main>
  );
}
