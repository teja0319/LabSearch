"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function Assignments() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [selectedAss, setSelectedAss] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState("");

  // Filters State
  const [status, setStatus] = useState("");

  // Options references
  const [statuses, setStatuses] = useState<string[]>([]);
  const [availablePhlebs, setAvailablePhlebs] = useState<any[]>([]);
  const [availableLabs, setAvailableLabs] = useState<any[]>([]);

  // Modals & form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAss, setNewAss] = useState({
    pincode: "",
    address: "",
    requested_date: "",
    requested_slot: "",
    tests_package: "",
    fasting_status: "unknown",
    collection_charge: "",
    transport_charge: "",
    notes: "",
  });

  const [editForm, setEditForm] = useState<any>({});

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/assignments?status=${status}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to load assignments");

      setAssignments(data);
    } catch (err: any) {
      setError(err.message || "Failed to load assignments list");
    } finally {
      setLoading(false);
    }
  };

  const loadReferenceOptions = async () => {
    try {
      const token = localStorage.getItem("token");
      
      const resStatuses = await fetch("/api/assignments/statuses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dataStatuses = await resStatuses.json();
      setStatuses(dataStatuses);

      const resPhlebs = await fetch("/api/phlebotomists?limit=200", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dataPhlebs = await resPhlebs.json();
      setAvailablePhlebs(dataPhlebs);

      const resLabs = await fetch("/api/labs?limit=200", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dataLabs = await resLabs.json();
      setAvailableLabs(dataLabs);
    } catch (err) {}
  };

  useEffect(() => {
    setRole(localStorage.getItem("role") || "");
    loadReferenceOptions();
    fetchAssignments();
  }, [status]);

  const loadDetails = async (id: string) => {
    setSelectedAss(null);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/assignments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to load assignment details");

      setSelectedAss(data);
      setEditForm(data);
    } catch (err: any) {
      alert(err.message || "Failed to load details");
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newAss,
          collection_charge: newAss.collection_charge ? parseInt(newAss.collection_charge) : null,
          transport_charge: newAss.transport_charge ? parseInt(newAss.transport_charge) : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to create assignment");

      alert("Collection assignment request created successfully!");
      setShowAddForm(false);
      setNewAss({
        pincode: "",
        address: "",
        requested_date: "",
        requested_slot: "",
        tests_package: "",
        fasting_status: "unknown",
        collection_charge: "",
        transport_charge: "",
        notes: "",
      });
      fetchAssignments();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateAssignment = async () => {
    if (!selectedAss) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/assignments/${selectedAss.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...editForm,
          collection_charge: editForm.collection_charge === "" ? null : parseInt(editForm.collection_charge),
          transport_charge: editForm.transport_charge === "" ? null : parseInt(editForm.transport_charge),
          lab_id: editForm.lab_id || null,
          phlebotomist_id: editForm.phlebotomist_id || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to save assignment updates");

      alert("Assignment details updated successfully!");
      loadDetails(selectedAss.id);
      fetchAssignments();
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
            <div className="flex justify-between items-center">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-xs text-[#0E2A32] w-[180px]"
              >
                <option value="">All Assignments</option>
                {statuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {canEdit && (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-3 py-1.5 bg-[#0F766E] text-white font-bold text-xs rounded-lg transition-all-200 cursor-pointer"
                >
                  Create Request
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#DBE7E4]">
            {assignments.map((a) => (
              <button
                key={a.id}
                onClick={() => loadDetails(a.id)}
                className={`w-full text-left p-4 hover:bg-[#F6FAF9]/50 transition-all-200 block border-none outline-none ${
                  selectedAss?.id === a.id ? "bg-[#E1F1EF]/50" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-1 text-xs">
                  <h4 className="font-bold text-[#0E2A32] truncate max-w-[65%]">Pincode: {a.pincode}</h4>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    a.status === "Completed" ? "bg-emerald-50 text-emerald-700" :
                    a.status === "Cancelled" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-800"
                  }`}>
                    {a.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#41626D] truncate">{a.address}</p>
                <div className="flex justify-between items-center mt-2 text-[10px] text-[#41626D]">
                  <span>Slot: {a.requested_date} • {a.requested_slot}</span>
                  {a.phlebotomist_name && <span className="font-bold text-[#0F766E]">📞 Assigned</span>}
                </div>
              </button>
            ))}
            {assignments.length === 0 && !loading && (
              <p className="text-xs text-center py-8 text-[#41626D]">No assignments found.</p>
            )}
          </div>
        </div>

        {/* Right Side: Detail Panel */}
        <div className="flex-1 bg-white border border-[#DBE7E4] rounded-2xl flex flex-col overflow-hidden">
          {showAddForm ? (
            <div className="flex-grow flex flex-col overflow-hidden p-6">
              <h2 className="text-xl font-bold mb-4">Create Home Collection Request</h2>
              <form onSubmit={handleCreateAssignment} className="flex-grow overflow-y-auto space-y-4 pr-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Customer Pincode *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={newAss.pincode}
                      onChange={(e) => setNewAss({ ...newAss, pincode: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Requested Date (e.g. YYYY-MM-DD) *</label>
                    <input
                      type="date"
                      required
                      value={newAss.requested_date}
                      onChange={(e) => setNewAss({ ...newAss, requested_date: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Requested Time Slot *</label>
                    <input
                      type="text"
                      placeholder="e.g. 7 am – 9 am"
                      required
                      value={newAss.requested_slot}
                      onChange={(e) => setNewAss({ ...newAss, requested_slot: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Tests Package Description</label>
                    <input
                      type="text"
                      placeholder="e.g. Thyroid Profile, CBC"
                      value={newAss.tests_package}
                      onChange={(e) => setNewAss({ ...newAss, tests_package: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Fasting Status</label>
                    <select
                      value={newAss.fasting_status}
                      onChange={(e) => setNewAss({ ...newAss, fasting_status: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                    >
                      <option value="unknown">Unknown</option>
                      <option value="required">Fasting Required</option>
                      <option value="not_required">Non-fasting</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Collection Charge (₹)</label>
                    <input
                      type="number"
                      value={newAss.collection_charge}
                      onChange={(e) => setNewAss({ ...newAss, collection_charge: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#41626D] mb-1">Transport Charge (₹)</label>
                    <input
                      type="number"
                      value={newAss.transport_charge}
                      onChange={(e) => setNewAss({ ...newAss, transport_charge: e.target.value })}
                      className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#41626D] mb-1">Customer Address *</label>
                  <textarea
                    required
                    value={newAss.address}
                    onChange={(e) => setNewAss({ ...newAss, address: e.target.value })}
                    className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] h-16 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#41626D] mb-1">Customer Notes</label>
                  <textarea
                    value={newAss.notes}
                    onChange={(e) => setNewAss({ ...newAss, notes: e.target.value })}
                    className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] h-16 text-xs"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#0F766E] text-white font-bold rounded-lg cursor-pointer"
                  >
                    Submit Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 border border-[#DBE7E4] text-[#0E2A32] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : selectedAss ? (
            <div className="flex-grow flex flex-col overflow-hidden">
              
              {/* Header Details Panel */}
              <div className="p-6 border-b border-[#DBE7E4] flex justify-between items-start bg-[#F6FAF9]/20">
                <div>
                  <h2 className="text-xl font-bold">Assignment Pincode: {selectedAss.pincode}</h2>
                  <p className="text-xs text-[#41626D] mt-1">{selectedAss.address}</p>
                  <p className="text-xs text-[#41626D] mt-0.5">Created By: {selectedAss.created_by || "System"}</p>
                </div>
              </div>

              {/* Scrollable details view */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 text-xs">
                
                {/* Form fields */}
                <div className="border border-[#DBE7E4] rounded-xl p-4 space-y-4">
                  <h3 className="font-bold text-sm border-b border-[#DBE7E4] pb-2 text-[#0F766E]">Assignment Operations</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Lifecycle Status</label>
                      <select
                        value={editForm.status || "New Request"}
                        disabled={!canEdit}
                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] font-semibold"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Assign Phlebotomist</label>
                      <select
                        value={editForm.phlebotomist_id || ""}
                        disabled={!canEdit}
                        onChange={(e) => setEditForm({ ...editForm, phlebotomist_id: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      >
                        <option value="">Unassigned</option>
                        {availablePhlebs.map((p) => (
                          <option key={p._id} value={p._id}>{p.full_name} ({p.qualification})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Assign Processing Lab</label>
                      <select
                        value={editForm.lab_id || ""}
                        disabled={!canEdit}
                        onChange={(e) => setEditForm({ ...editForm, lab_id: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      >
                        <option value="">Unassigned</option>
                        {availableLabs.map((l) => (
                          <option key={l._id} value={l._id}>{l.name} ({l.pincode})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Fasting Status</label>
                      <select
                        value={editForm.fasting_status || "unknown"}
                        disabled={!canEdit}
                        onChange={(e) => setEditForm({ ...editForm, fasting_status: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      >
                        <option value="unknown">Unknown</option>
                        <option value="required">Fasting Required</option>
                        <option value="not_required">Non-fasting</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Collection Status</label>
                      <select
                        value={editForm.collection_status || "pending"}
                        disabled={!canEdit}
                        onChange={(e) => setEditForm({ ...editForm, collection_status: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      >
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="failed">Failed</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Sample Submission Status</label>
                      <select
                        value={editForm.submission_status || "pending"}
                        disabled={!canEdit}
                        onChange={(e) => setEditForm({ ...editForm, submission_status: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      >
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="failed">Failed</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Collection Charge (₹)</label>
                      <input
                        type="number"
                        disabled={!canEdit}
                        value={editForm.collection_charge != null ? editForm.collection_charge : ""}
                        onChange={(e) => setEditForm({ ...editForm, collection_charge: e.target.value === "" ? "" : parseInt(e.target.value) })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#41626D] mb-1">Transport Charge (₹)</label>
                      <input
                        type="number"
                        disabled={!canEdit}
                        value={editForm.transport_charge != null ? editForm.transport_charge : ""}
                        onChange={(e) => setEditForm({ ...editForm, transport_charge: e.target.value === "" ? "" : parseInt(e.target.value) })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-[#41626D] text-[10px]">
                    <div>
                      <span>Distance phleb to customer: <strong>{selectedAss.distance_to_customer_km || "N/A"} km</strong></span>
                    </div>
                    <div>
                      <span>Distance customer to lab: <strong>{selectedAss.distance_to_lab_km || "N/A"} km</strong></span>
                    </div>
                  </div>

                  {canEdit && (
                    <button
                      onClick={handleUpdateAssignment}
                      className="px-4 py-2 bg-[#0F766E] text-white font-bold rounded-lg cursor-pointer transition-all-200"
                    >
                      Save Assignment Updates
                    </button>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center text-[#41626D] font-semibold text-sm">
              Select an assignment from the queue to view details.
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}
