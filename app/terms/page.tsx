import Link from "next/link";
import Header from "@/components/Header";

export default function Terms() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-[#0E2A32]">Terms &amp; Conditions</h1>
          <p className="text-xs text-[#41626D] mb-8">Version 2026-07-v1 · Last updated 17 July 2026</p>
          
          <div className="space-y-6 text-[#41626D] text-sm md:text-base leading-relaxed">
            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">1. About these terms</h2>
            <p>
              These terms govern the use of the MediReach Network website, candidate registration, laboratory registration and the internal operations platform.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">2. Candidate registration</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Registration is free and voluntary and may be withdrawn at any time.</li>
              <li>You confirm the information you provide is accurate and that uploaded documents are genuine and belong to you.</li>
              <li>Registration does not create employment and does not guarantee assignments or income.</li>
              <li>Assignments, where offered, are engaged per assignment on terms communicated at the time of the offer.</li>
              <li>We may decline, suspend or remove registrations that fail verification or breach these terms.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">3. Laboratory registration</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>The person registering confirms they are authorised to represent the laboratory.</li>
              <li>Listing in the network does not by itself create a commercial agreement; commercial terms are agreed separately during onboarding.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">4. Acceptable use</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>No false, misleading or impersonating registrations.</li>
              <li>No attempt to access other users’ data or to circumvent access controls.</li>
              <li>No automated scraping of this website.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">5. Service quality and liability</h2>
            <p>
              We verify partner laboratories and candidates with reasonable diligence but do not warrant uninterrupted service or the outcome of any diagnostic test, which remains the responsibility of the processing laboratory. To the maximum extent permitted by law our liability is limited to the fees paid to us for the specific service concerned.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">6. Privacy</h2>
            <p>
              Personal data is handled according to our <Link href="/privacy" className="text-[#0F766E] hover:underline font-semibold">Privacy Policy</Link> and <Link href="/consent-policy" className="text-[#0F766E] hover:underline font-semibold">Consent Policy</Link>, which form part of these terms.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">7. Changes</h2>
            <p>
              We may update these terms; material changes will be notified on this page with a new version number. Continued use after changes constitutes acceptance.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">8. Governing law</h2>
            <p>
              These terms are governed by the laws of India. Courts at the registered office of the operating company have exclusive jurisdiction.
            </p>
          </div>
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
