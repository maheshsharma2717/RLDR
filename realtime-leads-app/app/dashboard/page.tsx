'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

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
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    from: new Date().toISOString().slice(0, 10) + 'T00:00:00',
    to: new Date().toISOString().slice(0, 10) + 'T23:59:59',
    campaign: [],
    params: [],
  });
  const pageSize = 50;

  // Ensure user is authenticated on mount
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      router.push('/');
    }
  }, [router]);

  async function fetchLeads(append = false) {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const url = new URL('/api/reports', window.location.origin);
      url.searchParams.append('pageSize', pageSize.toString());
      url.searchParams.append('from', filters.from);
      url.searchParams.append('to', filters.to);
      if (filters.campaign.length) url.searchParams.append('campaign', filters.campaign.join(','));
      if (filters.params.length) url.searchParams.append('params', filters.params.join(','));
      if (lastKey) url.searchParams.append('lastKey', lastKey);

      const res = await fetch(url.toString(), {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('token');
          router.push('/');
          return;
        }
        throw new Error('Failed to fetch leads');
      }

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  function handleCampaignChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const selected = Array.from(e.target.selectedOptions, (option) => option.value);
    setFilters((prev) => ({ ...prev, campaign: selected }));
  }

  function logout() {
    localStorage.removeItem('token');
    router.push('/');
  }

  return (
    <main className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Lead Dashboard</h1>
          <p className="text-gray-500 text-sm">View and filter all campaign leads</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => fetchLeads(false)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Refresh
          </button>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>

      <section className="mb-6 bg-white shadow-sm rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-medium text-gray-700 mb-4">Filters</h2>

        <div className="flex ">
          <div className="flex mx-3 flex-col">
            <label className="text-sm font-medium text-gray-600 mb-1">From</label>
            <input
              type="datetime-local"
              value={filters.from}
              onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
              className="border border-gray-300 w-full rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex mx-3 flex-col">
            <label className="text-sm font-medium text-gray-600 mb-1">To</label>
            <input
              type="datetime-local"
              value={filters.to}
              onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex mx-3 flex-col">
            <label className="text-sm font-medium text-gray-600 mb-1">Campaign</label>
            <select
              value={filters.campaign[0] ?? ''}
              onChange={handleCampaignChange}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All campaigns</option>
              <option value="wills-alpha">Campaign 1</option>
              <option value="campaign2">Campaign 2</option>
            </select>
          </div>
        </div>
      </section>

      <section className="bg-white shadow-sm rounded-xl border border-gray-200 p-6">
        {error && (
          <p className="text-red-600 mb-3 font-medium">⚠ Error: {error}</p>
        )}

        {loading && <p className="text-gray-600">Loading...</p>}

        {!loading && leads.length === 0 && (
          <p className="text-gray-500">No leads found.</p>
        )}

        {leads.length > 0 && (
          <div className="overflow-auto">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold border">Lead ID</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold border">LB Lead ID</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold border">Created Date</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold border">Campaign</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold border">Disposition</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr
                    key={leads.indexOf(lead)}
                    className="hover:bg-gray-50 transition"
                  >
                    <td className="px-4 py-2 border">{lead.lead_id}</td>
                    <td className="px-4 py-2 border">{lead.lb_lead_id ?? "-"}</td>
                    <td className="px-4 py-2 border">
                      {new Date(lead.created_at_iso).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 border">{lead.campaign}</td>
                    <td className="px-4 py-2 border">
                      {lead.current_disposition ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && lastKey && (
          <button
            onClick={() => fetchLeads(true)}
            disabled={loading}
            className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            Load More
          </button>
        )}
      </section>
    </main>
  );
}
