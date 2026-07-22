"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";

export default function RegisterLab() {
  const [form, setForm] = useState({
    lab_name: "",
    contact_person: "",
    phone: "",
    email: "",
    address: "",
    pincode: "",
    serviceable_radius_km: 20,
    home_collection: false,
    tests_processed: "",
    accreditations: "",
    operating_hours: "",
    commercial_interest: "",
    consent_accepted: false,
    terms_accepted: false,
  });

  const [message, setMessage] = useState({ text: "", isError: false });
  const [success, setSuccess] = useState(false);
  const [regId, setRegId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: "", isError: false });

    if (!form.consent_accepted || !form.terms_accepted) {
      setMessage({ text: "Please accept the consent and terms checkboxes to continue.", isError: true });
      return;
    }

    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
      setMessage({ text: "Enter a valid 6-digit pincode", isError: true });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/public/labs/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Registration failed");
      }

      setSuccess(true);
      setRegId(data.registration_id);
      setMessage({ text: data.message, isError: false });
    } catch (err: any) {
      setMessage({ text: err.message || "Registration failed. Please try again.", isError: true });
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9] text-[#0E2A32]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h2 className="text-3xl font-bold mb-2">Register Your Laboratory</h2>
          <p className="text-sm text-[#41626D] mb-8">
            Join our partner network to receive home-collection samples from your area. Our partnerships team reviews every registration and contacts you to discuss commercials and onboarding.
          </p>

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

          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Lab Details */}
              <div className="border border-[#DBE7E4] rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-lg border-b border-[#DBE7E4] pb-2">Laboratory details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Laboratory name *</label>
                    <input
                      type="text"
                      required
                      value={form.lab_name}
                      onChange={(e) => updateField("lab_name", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Contact person</label>
                    <input
                      type="text"
                      value={form.contact_person}
                      onChange={(e) => updateField("contact_person", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Phone *</label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Pincode *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) => updateField("pincode", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Serviceable radius</label>
                    <select
                      value={form.serviceable_radius_km}
                      onChange={(e) => updateField("serviceable_radius_km", parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    >
                      <option value="20">Within 20 km</option>
                      <option value="30">Within 30 km</option>
                      <option value="50">Within 50 km</option>
                      <option value="100">Within 100 km</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41626D] mb-1">Full address</label>
                  <textarea
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32] h-20"
                  />
                </div>
              </div>

              {/* Capabilities */}
              <div className="border border-[#DBE7E4] rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-lg border-b border-[#DBE7E4] pb-2">Capabilities</h3>
                <label className="flex items-start gap-2.5 text-[#0E2A32] font-normal cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.home_collection}
                    onChange={(e) => updateField("home_collection", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>We can support home sample collection (accept samples collected at patients' homes)</span>
                </label>
                <div>
                  <label className="block text-xs font-semibold text-[#41626D] mb-1">
                    Tests processed (routine biochemistry, CBC, thyroid, cultures…)
                  </label>
                  <textarea
                    value={form.tests_processed}
                    onChange={(e) => updateField("tests_processed", e.target.value)}
                    className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32] h-20"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Accreditations (NABL, ISO…)</label>
                    <input
                      type="text"
                      value={form.accreditations}
                      onChange={(e) => updateField("accreditations", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41626D] mb-1">Operating hours</label>
                    <input
                      type="text"
                      placeholder="e.g. Mon–Sat 7 am – 9 pm"
                      value={form.operating_hours}
                      onChange={(e) => updateField("operating_hours", e.target.value)}
                      className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41626D] mb-1">
                    Commercial interest (rates, volumes, pickup support…)
                  </label>
                  <textarea
                    value={form.commercial_interest}
                    onChange={(e) => updateField("commercial_interest", e.target.value)}
                    className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32] h-20"
                  />
                </div>
              </div>

              {/* Consent and Terms */}
              <div className="space-y-2">
                <label className="flex items-start gap-2.5 text-[#0E2A32] font-normal cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.consent_accepted}
                    onChange={(e) => updateField("consent_accepted", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>I am authorised to register this laboratory and consent to being contacted by the MediReach partnerships team. *</span>
                </label>
                <label className="flex items-start gap-2.5 text-[#0E2A32] font-normal cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.terms_accepted}
                    onChange={(e) => updateField("terms_accepted", e.target.checked)}
                    className="mt-1 accent-[#0F766E] h-4 w-4"
                  />
                  <span>
                    I have read and accept the{" "}
                    <Link href="/terms" target="_blank" className="text-[#0F766E] font-semibold hover:underline">Terms &amp; Conditions</Link>{" "}
                    and{" "}
                    <Link href="/privacy" target="_blank" className="text-[#0F766E] font-semibold hover:underline">Privacy Policy</Link>. *
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] hover:border-[#0B5D57] text-white font-bold px-6 py-3 rounded-[10px] text-base transition-all-200 cursor-pointer disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit registration"}
              </button>
            </form>
          ) : (
            <div className="space-y-6 mt-8">
              <div className="text-center p-6 border border-[#DBE7E4] rounded-xl bg-[#F6FAF9]/50">
                <h3 className="font-bold text-xl text-[#0F766E] mb-2">Registration received ✔</h3>
                <p className="text-sm text-[#41626D]">
                  Thank you — your reference number is <strong className="text-[#0E2A32]">#{regId}</strong>. Our partnerships team will contact you shortly to discuss onboarding and commercials.
                </p>
              </div>
              <p className="text-center">
                <Link href="/" className="btn border border-[#DBE7E4] text-[#0E2A32] px-6 py-2.5 rounded-[10px] text-sm hover:border-[#0F766E] transition-all-200 inline-block">
                  Back to homepage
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
