"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function LabRegistrations() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [selectedReg, setSelectedReg] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("new");

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/lab-registrations?status=${status}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to load registrations");

      setRegistrations(data);
    } catch (err: any) {
      setError(err.message || "Failed to load registrations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [status]);

  const handleApprove = async (id: string) => {
    if (!confirm("Are you sure you want to approve this laboratory registration? This will create a real partner laboratory profile and start the CRM onboarding pipeline.")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/lab-registrations/${id}/approve`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Approval failed");

      alert("Registration approved and laboratory profile created successfully!");
      setSelectedReg(null);
      fetchRegistrations();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm("Are you sure you want to reject this laboratory registration?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/lab-registrations/${id}/reject`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Rejection failed");

      alert("Registration rejected.");
      setSelectedReg(null);
      fetchRegistrations();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-140px)] gap-6 overflow-hidden text-[#0E2A32]">
        
        {/* Left Side: List Panel */}
        <div className="w-[340px] bg-white border border-[#DBE7E4] rounded-2xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#DBE7E4] space-y-3">
            <label className="block text-xs font-semibold text-[#41626D] mb-1">Queue Filter Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-1.5 border border-[#DBE7E4] rounded-lg text-xs bg-white text-[#0E2A32] font-semibold"
            >
              <option value="new">Pending Review (New)</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#DBE7E4]">
            {registrations.map((r) => (
              <button
                key={r._id}
                onClick={() => setSelectedReg(r)}
                className={`w-full text-left p-4 hover:bg-[#F6FAF9]/50 transition-all-200 block border-none outline-none ${
                  selectedReg?._id === r._id ? "bg-[#E1F1EF]/50" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-1 text-xs">
                  <h4 className="font-bold text-[#0E2A32] truncate max-w-[70%]">{r.lab_name}</h4>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    r.status === "new" ? "bg-amber-50 text-amber-800" :
                    r.status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                  }`}>
                    {r.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-[11px] text-[#41626D] truncate">{r.address}</p>
                <div className="flex justify-between items-center mt-2 text-[10px] text-[#41626D]">
                  <span>Pincode: <strong>{r.pincode}</strong></span>
                  <span>Contact: {r.phone}</span>
                </div>
              </button>
            ))}
            {registrations.length === 0 && !loading && (
              <p className="text-xs text-center py-8 text-[#41626D]">No registrations in this queue.</p>
            )}
          </div>
        </div>

        {/* Right Side: Detail Panel */}
        <div className="flex-grow bg-white border border-[#DBE7E4] rounded-2xl flex flex-col overflow-hidden">
          {selectedReg ? (
            <div className="flex-grow flex flex-col overflow-hidden p-6 space-y-6">
              <div className="border-b border-[#DBE7E4] pb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold">{selectedReg.lab_name}</h2>
                  <p className="text-xs text-[#41626D] mt-1">{selectedReg.address} • Pincode: {selectedReg.pincode}</p>
                  <p className="text-xs text-[#41626D] mt-0.5">Submitted: {new Date(selectedReg.created_at).toLocaleDateString()}</p>
                </div>

                {selectedReg.status === "new" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(selectedReg._id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-all-200 cursor-pointer"
                    >
                      Approve &amp; Onboard
                    </button>
                    <button
                      onClick={() => handleReject(selectedReg._id)}
                      className="px-4 py-2 border border-red-200 hover:bg-red-50 text-red-600 font-semibold text-xs rounded-lg transition-all-200 cursor-pointer"
                    >
                      Reject Request
                    </button>
                  </div>
                )}
              </div>

              {/* Core Details grid */}
              <div className="flex-grow overflow-y-auto space-y-6 text-xs">
                <div className="border border-[#DBE7E4] rounded-xl p-4 space-y-4">
                  <h3 className="font-bold text-sm border-b border-[#DBE7E4] pb-2 text-[#0F766E]">Registration details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Contact Person</p>
                      <p className="font-bold text-[#0E2A32]">{selectedReg.contact_person || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Direct Phone</p>
                      <p className="font-bold text-[#0E2A32]">{selectedReg.phone}</p>
                    </div>
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Email Address</p>
                      <p className="font-bold text-[#0E2A32]">{selectedReg.email || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Operating Hours</p>
                      <p className="font-bold text-[#0E2A32]">{selectedReg.operating_hours || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Accreditations</p>
                      <p className="font-bold text-[#0E2A32]">{selectedReg.accreditations || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Serviceable Radius</p>
                      <p className="font-bold text-[#0E2A32]">{selectedReg.serviceable_radius_km} km</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 pt-2">
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Tests Offered &amp; Processing Capability</p>
                      <p className="font-bold text-[#0E2A32] bg-[#F6FAF9] p-3 border border-[#DBE7E4] rounded-lg">
                        {selectedReg.tests_processed || "No test capability details provided."}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#41626D] font-semibold mb-0.5">Commercial Interest Notes</p>
                      <p className="font-bold text-[#0E2A32] bg-[#F6FAF9] p-3 border border-[#DBE7E4] rounded-lg">
                        {selectedReg.commercial_interest || "No commercial notes provided."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center text-[#41626D] font-semibold text-sm">
              Select a self-registration from the list queue to review details.
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}
