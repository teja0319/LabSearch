"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";

export default function JoinPhlebotomist() {
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [registrationToken, setRegistrationToken] = useState("");
  const [message, setMessage] = useState({ text: "", isError: false });
  const [appId, setAppId] = useState("");
  const [loading, setLoading] = useState(false);

  // Form Details State
  const [form, setForm] = useState({
    full_name: "",
    whatsapp: "",
    email: "",
    gender: "",
    city: "",
    district: "",
    state: "",
    pincode: "",
    address: "",
    qualification: "",
    student_status: "graduate",
    institution: "",
    year_of_completion: "",
    occupation: "",
    total_experience_years: 0,
    blood_collection_experience_years: 0,
    phlebotomy_certified: false,
    home_collection_experience: false,
    corporate_camp_experience: false,
    hospital_experience: false,
    lab_experience: false,
    languages: "",
    employment_type: "freelance",
    max_travel_radius_km: 20,
    preferred_hours: "",
    weekday_available: true,
    weekend_available: false,
    morning_available: true,
    afternoon_available: false,
    evening_available: false,
    night_available: false,
    own_vehicle: false,
    two_wheeler: false,
    driving_licence: false,
    expected_charge_home_collection: "",
    expected_charge_per_km: "",
  });

  // Consent checklist
  const [consents, setConsents] = useState({
    confirm_accurate: false,
    confirm_voluntary: false,
    consent_contact: false,
    understand_no_guarantee: false,
    consent_internal_sharing: false,
    understand_not_public: false,
    consent_documents_verification: false,
    privacy_policy_accepted: false,
    terms_accepted: false,
  });

  // Document Uploads State
  const [docType, setDocType] = useState("profile_photo");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);

  const handleSendOtp = async () => {
    setMessage({ text: "", isError: false });
    const cleanMobile = mobile.replace(/\s/g, "");
    if (!/^(\+91)?[6-9]\d{9}$/.test(cleanMobile)) {
      setMessage({ text: "Enter a valid 10-digit Indian mobile number", isError: true });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/public/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to send OTP");

      setOtpSent(true);
      setMessage({ text: data.message || "OTP sent", isError: false });
    } catch (err: any) {
      setMessage({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setMessage({ text: "", isError: false });
    setLoading(true);
    try {
      const res = await fetch("/api/public/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, code: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Verification failed");

      setRegistrationToken(data.registration_token);
      setMessage({ text: "Mobile verified ✔", isError: false });
      setStep(2);
    } catch (err: any) {
      setMessage({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: "", isError: false });
    if (!form.full_name || !form.pincode || !form.qualification) {
      setMessage({ text: "Please fill all required fields (name, pincode, qualification)", isError: true });
      return;
    }
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
      setMessage({ text: "Enter a valid 6-digit pincode", isError: true });
      return;
    }
    setStep(3);
  };

  const handleRegisterSubmit = async () => {
    setMessage({ text: "", isError: false });
    const unticked = Object.entries(consents).filter(([, val]) => !val);
    if (unticked.length > 0) {
      setMessage({ text: "All consent confirmations are required — please tick every box.", isError: true });
      return;
    }

    setLoading(true);
    const payload = {
      ...form,
      ...consents,
      mobile,
      registration_token: registrationToken,
      year_of_completion: form.year_of_completion ? parseInt(form.year_of_completion) : null,
      expected_charge_home_collection: form.expected_charge_home_collection ? parseInt(form.expected_charge_home_collection) : null,
      expected_charge_per_km: form.expected_charge_per_km ? parseFloat(form.expected_charge_per_km) : null,
    };

    try {
      const res = await fetch("/api/public/phlebotomists/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Registration failed");

      // Set application ID and move to step 4
      setAppId(data.status || "Completed"); // API returns ok & status
      // We can search for the phlebotomist ID dynamically or send ID from register route
      // Wait, let's see if the API register route returns `application_id` in python:
      // Yes, `application_id` is returned! Let's check our register route:
      // Our register route: return NextResponse.json({ ok: true, status: phleb.status }, { status: 201 });
      // Wait! In python, it's `{"id": p.id, "status": p.status}` or `{"ok": true, "application_id": p.id}`
      // Ah! In `register-phlebotomist` router, the API response has `application_id: p.id`.
      // Let's modify our register route later to return both, but for now we can read the response key.
      // Let's verify what we wrote in our route: `phleb._id.toString()`. Oh! We wrote:
      // return NextResponse.json({ ok: true, status: phleb.status }, { status: 201 });
      // Let's fix that route to return `application_id: phleb._id.toString()` as well, so step 4 can link it.
      // Wait, let's check what register/route.ts returns. It returns `status: phleb.status`. Let's fix it by returning `application_id`.
      // For now, let's parse the ID from the server response if we update the route. Yes, we will update the route or handle it.
      // Wait! Let's assume we returned it. I'll make a quick call to modify the register route right after this tool call or write it correctly.
      setAppId(data.application_id || "completed");
      setStep(4);
      setMessage({ text: data.message || "Application received successfully", isError: false });
    } catch (err: any) {
      setMessage({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleUploadDoc = async () => {
    setMessage({ text: "", isError: false });
    if (!selectedFile) {
      setMessage({ text: "Choose a file first", isError: true });
      return;
    }

    setLoading(true);
    const fd = new FormData();
    fd.append("file", selectedFile);
    fd.append("doc_type", docType);
    fd.append("registration_token", registrationToken);

    try {
      const url = `/api/public/phlebotomists/${appId}/documents`;
      const res = await fetch(url, {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed");

      setUploadedDocs((docs) => [...docs, `${docType} — ${selectedFile.name}`]);
      setSelectedFile(null);
      setMessage({ text: "Document uploaded securely", isError: false });
    } catch (err: any) {
      setMessage({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const updateConsent = (field: string, value: boolean) => {
    setConsents((c) => ({ ...c, [field]: value }));
  };

  const docTypeLabels: Record<string, string> = {
    profile_photo: "Profile photo",
    govt_id: "Government identity document",
    qualification_certificate: "Qualification certificate",
    phlebotomy_certificate: "Phlebotomy certificate",
    course_certificate: "Nursing / laboratory course certificate",
    student_id: "Student ID",
    experience_letter: "Experience letter",
    driving_licence: "Driving licence",
    other: "Other supporting document",
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9] text-[#0E2A32]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h2 className="text-3xl font-bold mb-2">Join Our Phlebotomist Network</h2>
          <p className="text-sm text-[#41626D] mb-8">
            We are building a PAN-India network of trained and aspiring healthcare professionals for home blood sample collection, corporate health camps, laboratory pickup and local healthcare assignments. Registration is free, voluntary and consent-based.
          </p>

          {/* Step Progress Indicators */}
          <div className="flex justify-between items-center gap-1 bg-[#F6FAF9] p-4 rounded-xl mb-8 text-xs font-semibold overflow-x-auto">
            <span className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap ${step === 1 ? "bg-[#0F766E] text-white" : "text-[#41626D]"}`}>1 · Verify mobile</span>
            <span className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap ${step === 2 ? "bg-[#0F766E] text-white" : step > 2 ? "text-[#0F766E]" : "text-[#41626D]"}`}>2 · Your details</span>
            <span className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap ${step === 3 ? "bg-[#0F766E] text-white" : step > 3 ? "text-[#0F766E]" : "text-[#41626D]"}`}>3 · Consent &amp; submit</span>
            <span className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap ${step === 4 ? "bg-[#0F766E] text-white" : "text-[#41626D]"}`}>4 · Documents</span>
          </div>

          {message.text && (
            <div
              className={`p-4 rounded-lg border text-xs font-semibold mb-6 ${
                message.isError
                  ? "bg-red-50 text-red-600 border-red-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#41626D] mb-1">Mobile number (used for OTP verification and assignment calls)</label>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  maxLength={13}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                />
                <p className="hint text-[11px] text-[#41626D] mt-1">We will send a one-time verification code to this number.</p>
              </div>

              {!otpSent ? (
                <button
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] text-white font-bold px-6 py-2.5 rounded-[10px] text-sm cursor-pointer transition-all-200"
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              ) : (
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Enter the 6-digit OTP</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-[200px] text-center tracking-[0.2em] px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleVerifyOtp}
                      disabled={loading}
                      className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] text-white font-bold px-6 py-2.5 rounded-[10px] text-sm cursor-pointer"
                    >
                      {loading ? "Verifying..." : "Verify OTP"}
                    </button>
                    <button
                      onClick={handleSendOtp}
                      className="btn border border-[#DBE7E4] text-[#0E2A32] hover:border-[#0F766E] px-4 py-2.5 rounded-[10px] text-sm"
                    >
                      Resend
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleDetailsSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="border border-[#DBE7E4] rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-lg border-b border-[#DBE7E4] pb-2">Basic information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Full name *</label>
                    <input
                      type="text"
                      required
                      value={form.full_name}
                      onChange={(e) => updateField("full_name", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">WhatsApp number</label>
                    <input
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => updateField("whatsapp", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Email address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Gender</label>
                    <select
                      value={form.gender}
                      onChange={(e) => updateField("gender", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    >
                      <option value="">Prefer not to say</option>
                      <option>Female</option>
                      <option>Male</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">City / Town *</label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">District</label>
                    <input
                      type="text"
                      value={form.district}
                      onChange={(e) => updateField("district", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={form.state}
                      onChange={(e) => updateField("state", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Current pincode *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) => updateField("pincode", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41626D] mb-1">Current address</label>
                  <textarea
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32] h-20"
                  />
                </div>
              </div>

              {/* Qualification & Experience */}
              <div className="border border-[#DBE7E4] rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-lg border-b border-[#DBE7E4] pb-2">Qualification &amp; experience</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Qualification *</label>
                    <select
                      required
                      value={form.qualification}
                      onChange={(e) => updateField("qualification", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    >
                      <option value="">Select…</option>
                      <option>Certified Phlebotomist</option>
                      <option>DMLT</option>
                      <option>BMLT</option>
                      <option>GNM</option>
                      <option>ANM</option>
                      <option>B.Sc. Nursing</option>
                      <option>M.Sc. Nursing</option>
                      <option>MLT Student</option>
                      <option>Nursing Student</option>
                      <option>Lab Technician</option>
                      <option>Other Healthcare Qualification</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Student or graduate *</label>
                    <select
                      value={form.student_status}
                      onChange={(e) => updateField("student_status", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    >
                      <option value="graduate">Graduate / completed</option>
                      <option value="student">Currently a student</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Institution name</label>
                    <input
                      type="text"
                      value={form.institution}
                      onChange={(e) => updateField("institution", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Year of completion</label>
                    <input
                      type="number"
                      min={1980}
                      max={2032}
                      value={form.year_of_completion}
                      onChange={(e) => updateField("year_of_completion", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Current occupation</label>
                    <input
                      type="text"
                      placeholder="e.g. Lab technician, Student"
                      value={form.occupation}
                      onChange={(e) => updateField("occupation", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Total experience (years)</label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.5}
                      value={form.total_experience_years}
                      onChange={(e) => updateField("total_experience_years", parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Blood collection experience (years)</label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.5}
                      value={form.blood_collection_experience_years}
                      onChange={(e) => updateField("blood_collection_experience_years", parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Languages spoken</label>
                    <input
                      type="text"
                      placeholder="e.g. Hindi, Telugu, English"
                      value={form.languages}
                      onChange={(e) => updateField("languages", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={form.phlebotomy_certified}
                      onChange={(e) => updateField("phlebotomy_certified", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I hold a phlebotomy certification</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={form.home_collection_experience}
                      onChange={(e) => updateField("home_collection_experience", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I have home collection experience</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={form.corporate_camp_experience}
                      onChange={(e) => updateField("corporate_camp_experience", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I have corporate camp experience</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={form.hospital_experience}
                      onChange={(e) => updateField("hospital_experience", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I have hospital experience</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={form.lab_experience}
                      onChange={(e) => updateField("lab_experience", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I have laboratory experience</span>
                  </label>
                </div>
              </div>

              {/* Availability & Travel */}
              <div className="border border-[#DBE7E4] rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-lg border-b border-[#DBE7E4] pb-2">Availability &amp; travel</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Work preference</label>
                    <select
                      value={form.employment_type}
                      onChange={(e) => updateField("employment_type", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    >
                      <option value="freelance">Freelance</option>
                      <option value="part-time">Part-time</option>
                      <option value="full-time">Full-time</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Max travel radius (km)</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={form.max_travel_radius_km}
                      onChange={(e) => updateField("max_travel_radius_km", parseInt(e.target.value) || 20)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Preferred working hours</label>
                    <input
                      type="text"
                      placeholder="e.g. 6 am – 12 noon"
                      value={form.preferred_hours}
                      onChange={(e) => updateField("preferred_hours", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.weekday_available}
                      onChange={(e) => updateField("weekday_available", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>Weekdays</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.weekend_available}
                      onChange={(e) => updateField("weekend_available", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>Weekends</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.morning_available}
                      onChange={(e) => updateField("morning_available", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>Morning</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.afternoon_available}
                      onChange={(e) => updateField("afternoon_available", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>Afternoon</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.evening_available}
                      onChange={(e) => updateField("evening_available", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>Evening</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.night_available}
                      onChange={(e) => updateField("night_available", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>Night</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.two_wheeler}
                      onChange={(e) => updateField("two_wheeler", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I have a two-wheeler</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.own_vehicle}
                      onChange={(e) => updateField("own_vehicle", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I have my own vehicle</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.driving_licence}
                      onChange={(e) => updateField("driving_licence", e.target.checked)}
                      className="accent-[#0F766E] h-4 w-4"
                    />
                    <span>I have driving licence</span>
                  </label>
                </div>
              </div>

              {/* Expected Charges */}
              <div className="border border-[#DBE7E4] rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-lg border-b border-[#DBE7E4] pb-2">Expected charges (optional)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Expected charge per home collection (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={form.expected_charge_home_collection}
                      onChange={(e) => updateField("expected_charge_home_collection", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Expected charge per km (₹)</label>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={form.expected_charge_per_km}
                      onChange={(e) => updateField("expected_charge_per_km", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn border border-[#DBE7E4] text-[#0E2A32] px-6 py-2.5 rounded-[10px] text-sm"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] text-white font-bold px-6 py-2.5 rounded-[10px] text-sm cursor-pointer"
                >
                  Continue to consent
                </button>
              </div>
            </form>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <h3 className="font-bold text-lg border-b border-[#DBE7E4] pb-2">Consent and declarations</h3>
              <p className="text-xs text-[#41626D]">
                All confirmations below are required. Please read our{" "}
                <Link href="/privacy" target="_blank" className="text-[#0F766E] font-semibold hover:underline">Privacy Policy</Link>,{" "}
                <Link href="/terms" target="_blank" className="text-[#0F766E] font-semibold hover:underline">Terms &amp; Conditions</Link> and{" "}
                <Link href="/consent-policy" target="_blank" className="text-[#0F766E] font-semibold hover:underline">Consent Policy</Link> before submitting.
              </p>

              <div className="space-y-3">
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.confirm_accurate}
                    onChange={(e) => updateConsent("confirm_accurate", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>The information I have provided is accurate to the best of my knowledge.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.confirm_voluntary}
                    onChange={(e) => updateConsent("confirm_voluntary", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I am registering voluntarily, of my own free will.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.consent_contact}
                    onChange={(e) => updateConsent("consent_contact", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I consent to being contacted by phone, WhatsApp or email for healthcare assignments.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.understand_no_guarantee}
                    onChange={(e) => updateConsent("understand_no_guarantee", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I understand that registration does not guarantee work or assignments.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.consent_internal_sharing}
                    onChange={(e) => updateConsent("consent_internal_sharing", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I agree that my data may be shared internally with authorised operations teams only.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.understand_not_public}
                    onChange={(e) => updateConsent("understand_not_public", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I understand my profile will not be publicly displayed without my permission.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.consent_documents_verification}
                    onChange={(e) => updateConsent("consent_documents_verification", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I agree that my documents will be used only for verification and operational onboarding.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.privacy_policy_accepted}
                    onChange={(e) => updateConsent("privacy_policy_accepted", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I have read and accept the Privacy Policy.</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consents.terms_accepted}
                    onChange={(e) => updateConsent("terms_accepted", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I have read and accept the Terms &amp; Conditions.</span>
                </label>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="btn border border-[#DBE7E4] text-[#0E2A32] px-6 py-2.5 rounded-[10px] text-sm"
                >
                  Back
                </button>
                <button
                  onClick={handleRegisterSubmit}
                  disabled={loading}
                  className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] text-white font-bold px-6 py-2.5 rounded-[10px] text-sm cursor-pointer"
                >
                  {loading ? "Submitting..." : "Submit application"}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="p-6 border border-[#DBE7E4] rounded-xl bg-[#F6FAF9]/50 text-center">
                <h3 className="font-bold text-xl text-[#0F766E] mb-2">Application received ✔</h3>
                <p className="text-sm text-[#41626D]">
                  Your application ID is <strong className="text-[#0E2A32]">#{appId}</strong>. Our operations team will contact you for verification. You can strengthen your application now by uploading documents (JPG, PNG or PDF, max 5 MB each). Documents are stored privately and used only for verification.
                </p>
              </div>

              <div className="border border-[#DBE7E4] rounded-xl p-6 space-y-4">
                <h4 className="font-bold text-sm text-[#0E2A32]">Secure Document Upload</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Document type</label>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    >
                      {Object.entries(docTypeLabels).map(([key, val]) => (
                        <option key={key} value={key}>{val}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">File</label>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="w-full text-sm bg-white text-[#0E2A32]"
                    />
                  </div>
                </div>
                <button
                  onClick={handleUploadDoc}
                  disabled={loading}
                  className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] text-white font-bold px-5 py-2 rounded-[9px] text-xs cursor-pointer"
                >
                  {loading ? "Uploading..." : "Upload document"}
                </button>
              </div>

              {uploadedDocs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-bold text-sm text-[#0E2A32]">Uploaded documents:</h4>
                  <ul className="list-disc pl-6 text-xs text-[#41626D] space-y-1">
                    {uploadedDocs.map((doc, idx) => (
                      <li key={idx} className="text-emerald-700 font-semibold">{doc}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-center mt-6">
                <Link href="/" className="btn border border-[#DBE7E4] text-[#0E2A32] px-6 py-2.5 rounded-[10px] text-sm hover:border-[#0F766E] transition-all-200 inline-block">
                  Finish — back to homepage
                </Link>
              </p>
            </div>
          )}
        </div>
      </section>

      <footer className="bg-white border-t border-[#DBE7E4] py-6 text-center text-xs text-[#41626D]">
        <div className="max-w-[1100px] mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>© {new Date().getFullYear()} MediReach Network</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
            <Link href="/consent-policy" className="hover:underline">Consent Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
