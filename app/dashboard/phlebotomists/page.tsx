"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function PhlebotomistsNetwork() {
  const [phlebs, setPhlebs] = useState<any[]>([]);
  const [selectedPhleb, setSelectedPhleb] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState("");

  // Filters State
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [availability, setAvailability] = useState("");
  const [pincode, setPincode] = useState("");
  const [qualification, setQualification] = useState("");

  // Details Tabs
  const [detailTab, setDetailTab] = useState("profile");

  // Edit states
  const [contactData, setContactData] = useState<any>(null);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [verificationForm, setVerificationForm] = useState<any>({});
  const [commercialsForm, setCommercialsForm] = useState<any>({});
  const [availabilityForm, setAvailabilityForm] = useState({ status: "" });
  
  // CRM Interaction Logger
  const [interactionForm, setInteractionForm] = useState({
    channel: "call",
    outcome: "",
    notes: "",
    followup_date: "",
    consent_obtained: false,
    next_action: "",
  });

  // Verification metadata references
  const [meta, setMeta] = useState<any>(null);

  const fetchPhlebotomists = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const queryParams = new URLSearchParams({
        q,
        status,
        availability,
        pincode,
        qualification,
      });

      const res = await fetch(`/api/phlebotomists?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to load phlebotomists");

      setPhlebs(data);
    } catch (err: any) {
      setError(err.message || "Failed to load network");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setRole(localStorage.getItem("role") || "");
    const fetchMeta = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/phlebotomists/meta", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setMeta(data);
      } catch (err) {}
    };

    fetchMeta();
    fetchPhlebotomists();
  }, [q, status, availability, pincode, qualification]);

  const loadDetails = async (id: string) => {
    setSelectedPhleb(null);
    setContactData(null);
    setPaymentData(null);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to load details");

      setSelectedPhleb(data);
      setVerificationForm(data.verification || {});
      setCommercialsForm(data.commercials || {});
      setAvailabilityForm({ status: data.availability?.status || "" });
    } catch (err: any) {
      alert(err.message || "Failed to load profile details");
    }
  };

  const handleRevealContact = async () => {
    if (!selectedPhleb) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${selectedPhleb.profile._id}/contact`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Contact lookup failed");

      setContactData(data);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRevealPayment = async () => {
    if (!selectedPhleb) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${selectedPhleb.profile._id}/payment-details`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Payment details lookup failed");

      setPaymentData(data);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateAvailability = async () => {
    if (!selectedPhleb) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${selectedPhleb.profile._id}/availability`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(availabilityForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Update failed");

      alert("Availability updated successfully");
      loadDetails(selectedPhleb.profile._id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateCommercials = async () => {
    if (!selectedPhleb) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${selectedPhleb.profile._id}/commercials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(commercialsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Update failed");

      alert("Commercial terms updated successfully");
      loadDetails(selectedPhleb.profile._id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleVerify = async () => {
    if (!selectedPhleb) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${selectedPhleb.profile._id}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(verificationForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Verification failed");

      alert(`Verification saved. Status Advanced: ${data.status}`);
      loadDetails(selectedPhleb.profile._id);
      fetchPhlebotomists();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLifecycleAction = async (action: string, promptReason = false) => {
    if (!selectedPhleb) return;
    let reason = "";
    if (promptReason) {
      const rawReason = prompt("Enter a reason for this action:");
      if (rawReason === null) return;
      reason = rawReason;
    } else {
      if (!confirm(`Are you sure you want to trigger this action: ${action}?`)) return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${selectedPhleb.profile._id}/${action}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Action failed");

      alert("Action completed successfully");
      loadDetails(selectedPhleb.profile._id);
      fetchPhlebotomists();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPhleb) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/phlebotomists/${selectedPhleb.profile._id}/interactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...interactionForm,
          followup_date: interactionForm.followup_date || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Log failed");

      alert("Outreach logged successfully");
      setInteractionForm({
        channel: "call",
        outcome: "",
        notes: "",
        followup_date: "",
        consent_obtained: false,
        next_action: "",
      });
      loadDetails(selectedPhleb.profile._id);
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
              placeholder="Search candidate name..."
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
                <option value="">All Statuses</option>
                {meta?.statuses?.map((s: string) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
              >
                <option value="">All Availability</option>
                {meta?.availability_statuses?.map((s: string) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                placeholder="Pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
              />
              <select
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
              >
                <option value="">Qualification</option>
                {meta?.qualifications?.map((q: string) => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#DBE7E4]">
            {phlebs.map((p) => (
              <button
                key={p._id}
                onClick={() => loadDetails(p._id)}
                className={`w-full text-left p-4 hover:bg-[#F6FAF9]/50 transition-all-200 block border-none outline-none ${
                  selectedPhleb?.profile?._id === p._id ? "bg-[#E1F1EF]/50" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-1 text-xs">
                  <h4 className="font-bold text-[#0E2A32] truncate max-w-[70%]">{p.full_name}</h4>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    p.status === "Active" || p.status === "Approved" ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-[#41626D]"
                  }`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#41626D]">{p.qualification || "No qualification"} • {p.pincode}</p>
                <div className="flex justify-between items-center mt-2 text-[10px] text-[#41626D]">
                  <span>Availability: <strong>{p.availability_status}</strong></span>
                  {p.reliability_score != null && <span>Reliability: {p.reliability_score}</span>}
                </div>
              </button>
            ))}
            {phlebs.length === 0 && !loading && (
              <p className="text-xs text-center py-8 text-[#41626D]">No profiles found.</p>
            )}
          </div>
        </div>

        {/* Right Side: Detail Pane */}
        <div className="flex-1 bg-white border border-[#DBE7E4] rounded-2xl flex flex-col overflow-hidden">
          {selectedPhleb ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              
              {/* Header Details Panel */}
              <div className="p-6 border-b border-[#DBE7E4] flex justify-between items-start bg-[#F6FAF9]/20">
                <div>
                  <h2 className="text-xl font-bold">{selectedPhleb.profile.full_name}</h2>
                  <p className="text-xs text-[#41626D] mt-1">
                    Application Source: <span className="font-semibold">{selectedPhleb.profile.source}</span> • Registered: {new Date(selectedPhleb.profile.created_at).toLocaleDateString()}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={handleRevealContact}
                      className="px-3 py-1 bg-[#0F766E]/10 hover:bg-[#0F766E]/20 text-[#0F766E] font-semibold text-xs rounded-lg transition-all-200"
                    >
                      Reveal Contact details
                    </button>
                    {role === "admin" && (
                      <button
                        onClick={handleRevealPayment}
                        className="px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-xs rounded-lg transition-all-200"
                      >
                        Reveal Bank/UPI
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  {canEdit && selectedPhleb.profile.status !== "Active" && (
                    <button
                      onClick={() => handleLifecycleAction("approve")}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-all-200 cursor-pointer"
                    >
                      Approve Profile
                    </button>
                  )}
                  {canEdit && selectedPhleb.profile.status !== "Rejected" && (
                    <button
                      onClick={() => handleLifecycleAction("reject", true)}
                      className="px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-600 font-semibold text-xs rounded-lg transition-all-200"
                    >
                      Reject
                    </button>
                  )}
                  {role === "admin" && selectedPhleb.profile.status !== "Blacklisted" && (
                    <button
                      onClick={() => handleLifecycleAction("blacklist", true)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-all-200"
                    >
                      Blacklist
                    </button>
                  )}
                  {canEdit && selectedPhleb.profile.status !== "Deactivated" && (
                    <button
                      onClick={() => handleLifecycleAction("deactivate")}
                      className="px-3 py-1.5 bg-zinc-600 hover:bg-zinc-700 text-white font-bold text-xs rounded-lg transition-all-200"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </div>

              {/* Revealed Contact Block */}
              {contactData && (
                <div className="mx-6 mt-4 p-4 border border-[#0F766E]/20 bg-[#E1F1EF]/30 rounded-xl grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-[#41626D] font-semibold mb-0.5">Mobile Number</p>
                    <p className="font-bold text-[#0E2A32]">{contactData.mobile}</p>
                  </div>
                  <div>
                    <p className="text-[#41626D] font-semibold mb-0.5">WhatsApp</p>
                    <p className="font-bold text-[#0E2A32]">{contactData.whatsapp}</p>
                  </div>
                  <div>
                    <p className="text-[#41626D] font-semibold mb-0.5">Email Address</p>
                    <p className="font-bold text-[#0E2A32]">{contactData.email || "No email"}</p>
                  </div>
                  <div>
                    <p className="text-[#41626D] font-semibold mb-0.5">Full Address</p>
                    <p className="font-bold text-[#0E2A32]">{contactData.address || "No address"}</p>
                  </div>
                </div>
              )}

              {/* Revealed Payment Block */}
              {paymentData && (
                <div className="mx-6 mt-4 p-4 border border-amber-200 bg-amber-50 rounded-xl grid grid-cols-2 gap-4 text-xs text-amber-900">
                  <div>
                    <p className="font-semibold mb-0.5">Bank Account Details (Decrypted)</p>
                    <p className="font-bold text-[#0E2A32] font-mono">{paymentData.bank_details || "No bank details recorded."}</p>
                  </div>
                  <div>
                    <p className="font-semibold mb-0.5">UPI ID (Decrypted)</p>
                    <p className="font-bold text-[#0E2A32] font-mono">{paymentData.upi_id || "No UPI ID recorded."}</p>
                  </div>
                </div>
              )}

              {/* Tabs selector */}
              <div className="flex border-b border-[#DBE7E4] px-6 mt-4 text-xs font-bold text-[#41626D]">
                <button
                  onClick={() => setDetailTab("profile")}
                  className={`py-2 px-4 border-b-2 outline-none border-none ${
                    detailTab === "profile" ? "border-[#0F766E] text-[#0F766E]" : "border-transparent"
                  }`}
                >
                  Experience &amp; Commercials
                </button>
                {canEdit && (
                  <>
                    <button
                      onClick={() => setDetailTab("verify")}
                      className={`py-2 px-4 border-b-2 outline-none border-none ${
                        detailTab === "verify" ? "border-[#0F766E] text-[#0F766E]" : "border-transparent"
                      }`}
                    >
                      Verification Status
                    </button>
                    <button
                      onClick={() => setDetailTab("outreach")}
                      className={`py-2 px-4 border-b-2 outline-none border-none ${
                        detailTab === "outreach" ? "border-[#0F766E] text-[#0F766E]" : "border-transparent"
                      }`}
                    >
                      Outreach logs
                    </button>
                  </>
                )}
              </div>

              {/* Tab Contents: Scrollable */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
                {detailTab === "profile" && (
                  <>
                    {/* Experience Grid */}
                    <div className="border border-[#DBE7E4] rounded-xl p-4 space-y-3">
                      <h4 className="font-bold text-[#0E2A32]">Qualification &amp; Skills</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div>
                          <p className="text-[#41626D] font-semibold mb-0.5">Qualification</p>
                          <p className="font-bold text-[#0E2A32]">{selectedPhleb.professional.qualification || "None"}</p>
                        </div>
                        <div>
                          <p className="text-[#41626D] font-semibold mb-0.5">Status</p>
                          <p className="font-bold text-[#0E2A32] capitalize">{selectedPhleb.professional.student_status}</p>
                        </div>
                        <div>
                          <p className="text-[#41626D] font-semibold mb-0.5">Institution</p>
                          <p className="font-bold text-[#0E2A32]">{selectedPhleb.professional.institution || "None"}</p>
                        </div>
                        <div>
                          <p className="text-[#41626D] font-semibold mb-0.5">Total Experience</p>
                          <p className="font-bold text-[#0E2A32]">{selectedPhleb.professional.total_experience_years} years</p>
                        </div>
                        <div>
                          <p className="text-[#41626D] font-semibold mb-0.5">Phlebotomy Experience</p>
                          <p className="font-bold text-[#0E2A32]">{selectedPhleb.professional.blood_collection_experience_years} years</p>
                        </div>
                        <div>
                          <p className="text-[#41626D] font-semibold mb-0.5">Languages</p>
                          <p className="font-bold text-[#0E2A32]">{selectedPhleb.professional.languages || "None"}</p>
                        </div>
                      </div>
                    </div>

                    {/* Commercials Update Form */}
                    {canEdit ? (
                      <div className="border border-[#DBE7E4] rounded-xl p-4 space-y-3">
                        <h4 className="font-bold text-[#0E2A32]">Update Commercial Rates</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block font-semibold text-[#41626D] mb-1">Expected charge per home collection (₹)</label>
                            <input
                              type="number"
                              value={commercialsForm.charge_home_collection || ""}
                              onChange={(e) => setCommercialsForm({ ...commercialsForm, charge_home_collection: parseInt(e.target.value) || null })}
                              className="w-full px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#41626D] mb-1">Expected charge per km (₹)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={commercialsForm.charge_per_km || ""}
                              onChange={(e) => setCommercialsForm({ ...commercialsForm, charge_per_km: parseFloat(e.target.value) || null })}
                              className="w-full px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                            />
                          </div>
                        </div>
                        <button
                          onClick={handleUpdateCommercials}
                          className="px-3 py-1.5 bg-[#0F766E] text-white font-bold rounded cursor-pointer mt-2"
                        >
                          Save Rates
                        </button>
                      </div>
                    ) : (
                      <div className="border border-[#DBE7E4] rounded-xl p-4 space-y-3">
                        <h4 className="font-bold text-[#0E2A32]">Commercial Rates</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[#41626D] font-semibold mb-0.5">Home Collection Charge</p>
                            <p className="font-bold text-[#0E2A32]">₹ {selectedPhleb.commercials.charge_home_collection || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[#41626D] font-semibold mb-0.5">Per km Travel Charge</p>
                            <p className="font-bold text-[#0E2A32]">₹ {selectedPhleb.commercials.charge_per_km || "N/A"}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {detailTab === "verify" && (
                  <div className="border border-[#DBE7E4] rounded-xl p-4 space-y-4">
                    <h4 className="font-bold text-[#0E2A32]">Verification Checklist</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!verificationForm.mobile_verified}
                          onChange={(e) => setVerificationForm({ ...verificationForm, mobile_verified: e.target.checked })}
                          className="accent-[#0F766E] h-4 w-4"
                        />
                        <span>Mobile verified</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!verificationForm.identity_verified}
                          onChange={(e) => setVerificationForm({ ...verificationForm, identity_verified: e.target.checked })}
                          className="accent-[#0F766E] h-4 w-4"
                        />
                        <span>Identity verified</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!verificationForm.qualification_verified}
                          onChange={(e) => setVerificationForm({ ...verificationForm, qualification_verified: e.target.checked })}
                          className="accent-[#0F766E] h-4 w-4"
                        />
                        <span>Qualification certificate verified</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!verificationForm.skill_assessment_completed}
                          onChange={(e) => setVerificationForm({ ...verificationForm, skill_assessment_completed: e.target.checked })}
                          className="accent-[#0F766E] h-4 w-4"
                        />
                        <span>Practical skill assessment completed</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!verificationForm.consent_received}
                          onChange={(e) => setVerificationForm({ ...verificationForm, consent_received: e.target.checked })}
                          className="accent-[#0F766E] h-4 w-4"
                        />
                        <span>Consent text on file (mandatory for active status)</span>
                      </label>
                    </div>

                    <div className="pt-2">
                      <label className="block font-semibold text-[#41626D] mb-1">Verification Remarks</label>
                      <textarea
                        value={verificationForm.remarks || ""}
                        onChange={(e) => setVerificationForm({ ...verificationForm, remarks: e.target.value })}
                        className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] h-16 text-xs"
                      />
                    </div>

                    <button
                      onClick={handleVerify}
                      className="px-3 py-1.5 bg-[#0F766E] text-white font-bold rounded cursor-pointer"
                    >
                      Save Verification Status
                    </button>
                  </div>
                )}

                {detailTab === "outreach" && (
                  <div className="space-y-6">
                    {/* outreach form */}
                    <form onSubmit={handleAddInteraction} className="border border-[#DBE7E4] rounded-xl p-4 space-y-4">
                      <h4 className="font-bold text-[#0E2A32]">Log Outreach Interaction</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block font-semibold text-[#41626D] mb-1">Outreach Channel</label>
                          <select
                            value={interactionForm.channel}
                            onChange={(e) => setInteractionForm({ ...interactionForm, channel: e.target.value })}
                            className="w-full px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                          >
                            <option value="call">Phone call</option>
                            <option value="whatsapp">WhatsApp</option>
                            <option value="email">Email</option>
                            <option value="visit">Physical visit</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-[#41626D] mb-1">Outcome</label>
                          <input
                            type="text"
                            placeholder="e.g. Call connected, Link shared"
                            value={interactionForm.outcome}
                            onChange={(e) => setInteractionForm({ ...interactionForm, outcome: e.target.value })}
                            className="w-full px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#41626D] mb-1">Followup Date</label>
                          <input
                            type="date"
                            value={interactionForm.followup_date}
                            onChange={(e) => setInteractionForm({ ...interactionForm, followup_date: e.target.value })}
                            className="w-full px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#41626D] mb-1">Next Action Actionable</label>
                          <input
                            type="text"
                            placeholder="e.g. Call on Monday"
                            value={interactionForm.next_action}
                            onChange={(e) => setInteractionForm({ ...interactionForm, next_action: e.target.value })}
                            className="w-full px-2 py-1 border border-[#DBE7E4] rounded bg-white text-[#0E2A32]"
                          />
                        </div>
                      </div>
                      
                      <label className="flex items-center gap-2 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={interactionForm.consent_obtained}
                          onChange={(e) => setInteractionForm({ ...interactionForm, consent_obtained: e.target.checked })}
                          className="accent-[#0F766E] h-4 w-4"
                        />
                        <span>Documented verbal/written consent obtained during this outreach</span>
                      </label>

                      <div>
                        <label className="block font-semibold text-[#41626D] mb-1">Outreach Notes</label>
                        <textarea
                          required
                          value={interactionForm.notes}
                          onChange={(e) => setInteractionForm({ ...interactionForm, notes: e.target.value })}
                          className="w-full px-2 py-1.5 border border-[#DBE7E4] rounded bg-white text-[#0E2A32] h-16"
                        />
                      </div>

                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-[#0F766E] text-white font-bold rounded cursor-pointer"
                      >
                        Log Interaction
                      </button>
                    </form>

                    {/* interaction history list */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-[#0E2A32]">Interaction History</h4>
                      <div className="space-y-2">
                        {selectedPhleb.interactions?.map((i: any) => (
                          <div key={i.id} className="p-3 border border-[#DBE7E4] rounded-lg space-y-1">
                            <div className="flex justify-between items-center text-[#41626D] text-[10px]">
                              <span>Logged by: <strong>{i.user}</strong></span>
                              <span>Channel: <strong className="capitalize">{i.channel}</strong> • {new Date(i.at).toLocaleDateString()}</span>
                            </div>
                            <p className="font-semibold text-[#0E2A32]">{i.outcome}</p>
                            <p className="text-[#41626D] italic">"{i.notes}"</p>
                            {i.followup_date && <p className="text-[10px] text-amber-800">Followup scheduled: {new Date(i.followup_date).toLocaleDateString()}</p>}
                          </div>
                        ))}
                        {(!selectedPhleb.interactions || selectedPhleb.interactions.length === 0) && (
                          <p className="text-xs text-[#41626D] text-center py-4">No interactions logged yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center text-[#41626D] font-semibold text-sm">
              Select a phlebotomist from the list to view profile details.
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}
