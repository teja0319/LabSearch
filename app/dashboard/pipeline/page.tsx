"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function LabPipeline() {
  const [labs, setLabs] = useState<any[]>([]);
  const [selectedLab, setSelectedLab] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState("");

  // Filters State
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [pincode, setPincode] = useState("");
  const [verified, setVerified] = useState("");

  // Edit Forms State
  const [crmForm, setCrmForm] = useState<any>({});
  const [newNote, setNewNote] = useState("");
  const [crmStatuses, setCrmStatuses] = useState<string[]>([]);

  const fetchLabs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const queryParams = new URLSearchParams({
        q,
        status,
        pincode,
        verified,
      });

      const res = await fetch(`/api/labs?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to load laboratories");

      setLabs(data);
    } catch (err: any) {
      setError(err.message || "Failed to query pipeline");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setRole(localStorage.getItem("role") || "");
    const fetchStatuses = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/labs/statuses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setCrmStatuses(data);
      } catch (err) {}
    };

    fetchStatuses();
    fetchLabs();
  }, [q, status, pincode, verified]);

  const loadLabDetails = async (id: string) => {
    setSelectedLab(null);
    setNewNote("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/labs/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to load laboratory details");

      setSelectedLab(data);
      setCrmForm(data.crm || {});
    } catch (err: any) {
      alert(err.message || "Failed to load details");
    }
  };

  const handleUpdateCrm = async () => {
    if (!selectedLab) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/labs/${selectedLab.lab._id}/crm`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(crmForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "CRM update failed");

      alert("CRM terms saved successfully");
      loadLabDetails(selectedLab.lab._id);
      fetchLabs();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLab || !newNote.trim()) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/labs/${selectedLab.lab._id}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ note: newNote }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to record note");

      setNewNote("");
      loadLabDetails(selectedLab.lab._id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleVerifyLab = async () => {
    if (!selectedLab) return;
    if (!confirm("Are you sure you want to verify this laboratory?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/labs/${selectedLab.lab._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ verified: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Verification failed");

      alert("Laboratory verified successfully");
      loadLabDetails(selectedLab.lab._id);
      fetchLabs();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const canEdit = role === "admin" || role === "ops";

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-140px)] gap-6 overflow-hidden text-[#0E2A32]">
        
        {/* Left Side: List Panel */}
        <div className="w-[340px] bg-white border border-[#DBE7E4] rounded-2xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#DBE7E4] space-y-3">
            <input
              type="text"
              placeholder="Search lab name..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full px-3 py-1.5 border border-[#DBE7E4] rounded-lg text-xs bg-white text-[#0E2A32]"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
              >
                <option value="">All Pipeline</option>
                {crmStatuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={verified}
                onChange={(e) => setVerified(e.target.value)}
                className="px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
              >
                <option value="">Verification</option>
                <option value="true">Verified Labs</option>
                <option value="false">Unverified</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Filter pincode..."
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full px-3 py-1.5 border border-[#DBE7E4] rounded-lg text-xs bg-white text-[#0E2A32]"
            />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#DBE7E4]">
            {labs.map((l) => (
              <button
                key={l._id}
                onClick={() => loadLabDetails(l._id)}
                className={`w-full text-left p-4 hover:bg-[#F6FAF9]/50 transition-all-200 block border-none outline-none ${
                  selectedLab?.lab?._id === l._id ? "bg-[#E1F1EF]/50" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-1 text-xs">
                  <h4 className="font-bold text-[#0E2A32] truncate max-w-[65%]">{l.name}</h4>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    l.crm?.status === "Active Partner" ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-[#41626D]"
                  }`}>
                    {l.crm?.status || "New Lead"}
                  </span>
                </div>
                <p className="text-[11px] text-[#41626D] truncate">{l.address}</p>
                <div className="flex justify-between items-center mt-2 text-[10px] text-[#41626D]">
                  <span>Pincode: <strong>{l.pincode || "N/A"}</strong></span>
                  {l.verified && <span className="text-emerald-700 font-bold">✓ Verified</span>}
                </div>
              </button>
            ))}
            {labs.length === 0 && !loading && (
              <p className="text-xs text-center py-8 text-[#41626D]">No laboratories found.</p>
            )}
          </div>
        </div>

        {/* Right Side: Detail Panel */}
        <div className="flex-1 bg-white border border-[#DBE7E4] rounded-2xl flex flex-col overflow-hidden">
          {selectedLab ? (
            <div className="flex-grow flex flex-col overflow-hidden">
              
              {/* Header Details Panel */}
              <div className="p-6 border-b border-[#DBE7E4] flex justify-between items-start bg-[#F6FAF9]/20">
                <div>
                  <h2 className="text-xl font-bold">{selectedLab.lab.name}</h2>
                  <p className="text-xs text-[#41626D] mt-1">{selectedLab.lab.address || "No address on file"}</p>
                  <p className="text-xs text-[#41626D] mt-0.5">Pincode: {selectedLab.lab.pincode} • Phone: {selectedLab.lab.phone || "N/A"}</p>
                </div>
                
                <div className="flex gap-2">
                  {canEdit && !selectedLab.lab.verified && (
                    <button
                      onClick={handleVerifyLab}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-all-200 cursor-pointer"
                    >
                      Verify Laboratory
                    </button>
                  )}
                  {selectedLab.lab.verified && (
                    <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-lg flex items-center gap-1 select-none">
                      ✓ Verified Profile
                    </span>
                  )}
                </div>
              </div>

              {/* Scrollable details view */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 text-xs">
                
                {/* CRM Form */}
                <div className="border border-[#DBE7E4] rounded-xl p-4 space-y-4">
                  <h3 className="font-bold text-sm border-b border-[#DBE7E4] pb-2 text-[#0F766E]">CRM pipeline status</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">CRM Status *</label>
                      <select
                        value={crmForm.status || "New Lead"}
                        disabled={!canEdit}
                        onChange={(e) => setCrmForm({ ...crmForm, status: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] font-semibold"
                      >
                        {crmStatuses.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Contact Person</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={crmForm.contact_person || ""}
                        onChange={(e) => setCrmForm({ ...crmForm, contact_person: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Contact Mobile</label>
                      <input
                        type="tel"
                        disabled={!canEdit}
                        value={crmForm.contact_mobile || ""}
                        onChange={(e) => setCrmForm({ ...crmForm, contact_mobile: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Contact Email</label>
                      <input
                        type="email"
                        disabled={!canEdit}
                        value={crmForm.contact_email || ""}
                        onChange={(e) => setCrmForm({ ...crmForm, contact_email: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Home Collection Charge (₹)</label>
                      <input
                        type="number"
                        disabled={!canEdit}
                        value={crmForm.home_collection_charge != null ? crmForm.home_collection_charge : ""}
                        onChange={(e) => setCrmForm({ ...crmForm, home_collection_charge: e.target.value === "" ? null : parseInt(e.target.value) })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Pickup Charge (₹)</label>
                      <input
                        type="number"
                        disabled={!canEdit}
                        value={crmForm.pickup_charge != null ? crmForm.pickup_charge : ""}
                        onChange={(e) => setCrmForm({ ...crmForm, pickup_charge: e.target.value === "" ? null : parseInt(e.target.value) })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Followup Date</label>
                      <input
                        type="date"
                        disabled={!canEdit}
                        value={crmForm.followup_date ? new Date(crmForm.followup_date).toISOString().split("T")[0] : ""}
                        onChange={(e) => setCrmForm({ ...crmForm, followup_date: e.target.value || null })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Serviceable Pincodes (comma separated)</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={crmForm.serviceable_pincodes || ""}
                        onChange={(e) => setCrmForm({ ...crmForm, serviceable_pincodes: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Processing Capabilities / Test Offerings</label>
                    <textarea
                      disabled={!canEdit}
                      value={crmForm.processing_capability || ""}
                      onChange={(e) => setCrmForm({ ...crmForm, processing_capability: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] h-16"
                    />
                  </div>

                  {canEdit && (
                    <button
                      onClick={handleUpdateCrm}
                      className="px-4 py-2 bg-[#0F766E] text-white font-bold rounded cursor-pointer transition-all-200"
                    >
                      Save CRM Profile
                    </button>
                  )}
                </div>

                {/* CRM Notes */}
                <div className="space-y-4">
                  {canEdit && (
                    <form onSubmit={handleAddNote} className="border border-[#DBE7E4] rounded-xl p-4 space-y-3">
                      <h4 className="font-bold text-sm text-[#0E2A32]">Record Partner Interaction Note</h4>
                      <textarea
                        required
                        placeholder="Type interaction notes..."
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] h-16 text-xs"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-[#0F766E] text-white font-bold rounded cursor-pointer"
                      >
                        Add CRM Note
                      </button>
                    </form>
                  )}

                  {/* Notes list */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-[#0E2A32]">Partner CRM history logs</h4>
                    <div className="space-y-2">
                      {selectedLab.notes?.map((n: any, idx: number) => (
                        <div key={idx} className="p-3 border border-[#DBE7E4] rounded-lg bg-[#F6FAF9]/50">
                          <p className="text-[10px] text-[#41626D] mb-1 font-semibold">
                            Recorded by: {n.author} • {new Date(n.created_at).toLocaleString()}
                          </p>
                          <p className="text-[#0E2A32] leading-relaxed">"{n.note}"</p>
                        </div>
                      ))}
                      {(!selectedLab.notes || selectedLab.notes.length === 0) && (
                        <p className="text-xs text-[#41626D] text-center py-4">No notes recorded.</p>
                      )}
                    </div>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center text-[#41626D] font-semibold text-sm">
              Select a laboratory from the pipeline list to view CRM details.
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}
