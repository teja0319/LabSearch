"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";

export default function Dashboard() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
          return;
        }

        const res = await fetch("/api/dashboard/metrics", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.detail || "Failed to load metrics");
        }

        setMetrics(data);
      } catch (err: any) {
        setError(err.message || "Failed to load metrics");
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [router]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64 text-[#0F766E] font-semibold">
          Loading metrics...
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4 text-xs font-semibold">
          {error}
        </div>
      </DashboardLayout>
    );
  }

  const totals = metrics?.totals || {};
  const phlebs = metrics?.phlebotomists || {};
  const assignments = metrics?.assignments || {};
  const recentSearches = metrics?.recent_searches || [];

  return (
    <DashboardLayout>
      <div className="space-y-8 text-[#0E2A32]">
        
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm stat-card transition-all-200">
            <h3 className="text-xs font-semibold text-[#41626D] uppercase tracking-wider mb-2">Coverage Searches</h3>
            <p className="text-3xl font-extrabold text-[#0F766E]">{totals.pincodes_searched || 0}</p>
            <p className="text-xs text-[#41626D] mt-2">Unique pincodes searched</p>
          </div>
          
          <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm stat-card transition-all-200">
            <h3 className="text-xs font-semibold text-[#41626D] uppercase tracking-wider mb-2">Labs On File</h3>
            <p className="text-3xl font-extrabold text-[#0F766E]">{totals.labs_identified || 0}</p>
            <p className="text-xs text-[#41626D] mt-2">{totals.labs_verified || 0} verified labs</p>
          </div>

          <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm stat-card transition-all-200">
            <h3 className="text-xs font-semibold text-[#41626D] uppercase tracking-wider mb-2">Active Phlebotomists</h3>
            <p className="text-3xl font-extrabold text-[#0F766E]">{phlebs.active || 0}</p>
            <p className="text-xs text-[#41626D] mt-2">{phlebs.available_now || 0} available now</p>
          </div>

          <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm stat-card transition-all-200">
            <h3 className="text-xs font-semibold text-[#41626D] uppercase tracking-wider mb-2">Open Assignments</h3>
            <p className="text-3xl font-extrabold text-[#0F766E]">{assignments.open || 0}</p>
            <p className="text-xs text-[#41626D] mt-2">{assignments.by_status?.["Completed"] || 0} completed total</p>
          </div>
        </div>

        {/* Dynamic Details Bands */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Operations Alerts */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">Operations Checklist</h3>
              <div className="space-y-3">
                {totals.followups_due > 0 && (
                  <div className="flex justify-between items-center p-3 border border-amber-200 bg-amber-50 rounded-xl text-xs font-semibold text-amber-800">
                    <span>⚠️ {totals.followups_due} CRM partner followups are due today</span>
                    <Link href="/dashboard/pipeline" className="underline hover:text-amber-950">View Pipeline</Link>
                  </div>
                )}
                {metrics?.lab_registrations_pending > 0 && (
                  <div className="flex justify-between items-center p-3 border border-[#0F766E]/20 bg-[#E1F1EF] rounded-xl text-xs font-semibold text-[#0B5D57]">
                    <span>🔬 {metrics.lab_registrations_pending} new public lab registrations pending review</span>
                    <Link href="/dashboard/registrations" className="underline hover:text-[#0E2A32]">Open Queue</Link>
                  </div>
                )}
                {phlebs.pending_verification > 0 && (
                  <div className="flex justify-between items-center p-3 border border-[#0F766E]/20 bg-[#E1F1EF] rounded-xl text-xs font-semibold text-[#0B5D57]">
                    <span>🩸 {phlebs.pending_verification} phlebotomist applications pending verification</span>
                    <Link href="/dashboard/phlebotomists" className="underline hover:text-[#0E2A32]">View Network</Link>
                  </div>
                )}
                {totals.followups_due === 0 && metrics?.lab_registrations_pending === 0 && phlebs.pending_verification === 0 && (
                  <div className="p-4 bg-[#F6FAF9] text-[#41626D] text-center rounded-xl text-sm font-semibold border border-[#DBE7E4]">
                    🎉 Operations queue is completely clear!
                  </div>
                )}
              </div>
            </div>

            {/* Recent Searches */}
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">Recent coverage audits</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DBE7E4] text-[#41626D]">
                      <th className="pb-3 font-semibold">Pincode</th>
                      <th className="pb-3 font-semibold">Radius</th>
                      <th className="pb-3 font-semibold">Search Type</th>
                      <th className="pb-3 font-semibold">Results</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DBE7E4]">
                    {recentSearches.map((r: any, idx: number) => (
                      <tr key={idx}>
                        <td className="py-3 font-bold text-[#0E2A32]">{r.pincode}</td>
                        <td className="py-3 text-[#41626D]">{r.radius_km} km</td>
                        <td className="py-3 text-[#41626D] capitalize">{r.type}</td>
                        <td className="py-3 text-[#41626D]">{r.results} matches</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            r.status === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                          }`}>
                            {r.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 text-[#41626D]">{new Date(r.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                      </tr>
                    ))}
                    {recentSearches.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-6 text-[#41626D]">No recent searches logged.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Side Info Panel */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">Quick actions</h3>
              <div className="space-y-2">
                <Link
                  href="/dashboard/search"
                  className="block text-center py-2.5 px-4 bg-[#0F766E] hover:bg-[#0B5D57] text-white font-bold rounded-xl text-sm transition-all-200 no-underline"
                >
                  Network Search (Pincode Audit)
                </Link>
                <Link
                  href="/dashboard/upload"
                  className="block text-center py-2.5 px-4 border border-[#DBE7E4] hover:border-[#0F766E] text-[#0E2A32] hover:text-[#0B5D57] font-semibold rounded-xl text-sm transition-all-200 no-underline"
                >
                  Upload Bulk Pincodes File
                </Link>
              </div>
            </div>

            {/* Quality Metrics */}
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">Quality metrics</h3>
              <div className="space-y-4 text-xs font-semibold">
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-[#41626D]">Contact details coverage</span>
                    <span className="text-[#0E2A32]">{totals.contact_success_rate_pct || 0}%</span>
                  </div>
                  <div className="h-1.5 bg-[#DBE7E4] rounded-full overflow-hidden">
                    <div className="h-full bg-[#0F766E]" style={{ width: `${totals.contact_success_rate_pct || 0}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-[#41626D]">Home collection support rate</span>
                    <span className="text-[#0E2A32]">{totals.home_collection_rate_pct || 0}%</span>
                  </div>
                  <div className="h-1.5 bg-[#DBE7E4] rounded-full overflow-hidden">
                    <div className="h-full bg-[#0F766E]" style={{ width: `${totals.home_collection_rate_pct || 0}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
