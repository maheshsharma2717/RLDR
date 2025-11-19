"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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
    from: new Date().toISOString().slice(0, 10) + "T00:00:00",
    to: new Date().toISOString().slice(0, 10) + "T23:59:59",
    campaign: [],
    params: [],
  });
  const pageSize = 50;

  // // Ensure user is authenticated on mount
  // useEffect(() => {
  //   const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  //   if (!token) {
  //     router.push('/');
  //   }
  // }, [router]);

  async function fetchLeads(append = false) {
    setLoading(true);
    setError(null);
    try {
      const url = new URL("/api/reports", window.location.origin);
      url.searchParams.append("pageSize", pageSize.toString());
      url.searchParams.append("from", filters.from);
      url.searchParams.append("to", filters.to);
      if (filters.campaign.length)
        url.searchParams.append("campaign", filters.campaign.join(","));
      if (filters.params.length)
        url.searchParams.append("params", filters.params.join(","));
      if (lastKey) url.searchParams.append("lastKey", lastKey);
      
   const tokenRaw = localStorage.getItem("token");
      const token = tokenRaw ? tokenRaw.replace(/^"|"$/g, "") : null; // remove surrounding quotes if any
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(url.toString(), {
        headers: Object.keys(headers).length ? headers : undefined,
      });

      if (!res.ok) {
        if (res.status === 401) {
          
          localStorage.removeItem("token");
          router.push("/");
          return;
        }
        throw new Error("Failed to fetch leads");
      }

      const data = (await res.json()) as {
        items: Lead[];
        lastEvaluatedKey?: string;
      };
      setLeads((prev) => (append ? [...prev, ...data.items] : data.items));
      setLastKey(data.lastEvaluatedKey ?? null);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Unknown error occurred");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeads(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);
useEffect(() => {
  const eventSource = new EventSource("/api/leads/stream");

  eventSource.onmessage = (event) => {
    debugger
    if (!event.data || event.data === "connected") return;

    const newLead: Lead = JSON.parse(event.data);

    // Add the new lead to the top of list
    setLeads((prev) => [newLead, ...prev]);
  };

  return () => {
    eventSource.close();
  };
}, []);

  function handleCampaignChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const selected = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );
    setFilters((prev) => ({ ...prev, campaign: selected }));
  }

  return (
    <div className="mx-auto">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lead Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            View and filter all campaign leads
          </p>
        </div>
        <button
          onClick={() => fetchLeads(false)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
        >
          Refresh
        </button>
      </div>

      <section className="mb-6 bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From
            </label>
            <input
              type="datetime-local"
              value={filters.from}
              onChange={(e) =>
                setFilters((f) => ({ ...f, from: e.target.value }))
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              To
            </label>
            <input
              type="datetime-local"
              value={filters.to}
              onChange={(e) =>
                setFilters((f) => ({ ...f, to: e.target.value }))
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Campaign
            </label>
            <select
              value={filters.campaign[0] ?? ""}
              onChange={handleCampaignChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All campaigns</option>
              <option value="Google_Wills_UK_Alpha">Campaign 1</option>
              <option value="campaign2">Campaign 2</option>
            </select>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-4">
            <p className="text-red-700 font-medium">⚠ Error: {error}</p>
          </div>
        )}

        {loading && (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading leads...</p>
          </div>
        )}

        {!loading && leads.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No leads found.</p>
          </div>
        )}

        {leads.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Lead ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    LB Lead ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Created Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Campaign
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Disposition
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {leads.map((lead) => (
                  <tr
                    key={leads.indexOf(lead)}
                    className="hover:bg-gray-50 transition"
                  >
                    <td className="px-4 py-2 border">{lead.lead_id}</td>
                    <td className="px-4 py-2 border">
                      {lead.lb_lead_id ?? "-"}
                    </td>
                    <td className="px-4 py-2 border">
                      {new Date(lead.created_at_iso).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                      {lead.campaign}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {lead.current_disposition ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && lastKey && (
          <div className="mt-6 text-center">
            <button
              onClick={() => fetchLeads(true)}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 font-medium"
            >
              Load More
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
