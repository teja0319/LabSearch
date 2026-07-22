import Link from "next/link";
import Header from "@/components/Header";

export default function ConsentPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-[#0E2A32]">Consent Policy</h1>
          <p className="text-xs text-[#41626D] mb-8">Version 2026-07-v1 · Last updated 17 July 2026</p>
          
          <div className="space-y-6 text-[#41626D] text-sm md:text-base leading-relaxed">
            <p>
              Consent is the foundation of our phlebotomist network. This policy describes exactly what candidates agree to and how consent is recorded, used and withdrawn.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">1. What you consent to when registering</h2>
            <p>During registration every candidate explicitly confirms that:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>the information provided is accurate;</li>
              <li>they are registering voluntarily;</li>
              <li>they consent to being contacted for healthcare assignments;</li>
              <li>they understand registration does not guarantee work;</li>
              <li>their data may be shared internally with authorised operations teams;</li>
              <li>their profile will not be publicly displayed without permission;</li>
              <li>their documents will be used only for verification and operational onboarding;</li>
              <li>they accept the Privacy Policy and Terms &amp; Conditions.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">2. How consent is recorded</h2>
            <p>
              Each confirmation is stored with a timestamp and the version of the policy text in force. Mobile numbers are verified by OTP before registration is accepted, so consent is tied to a verified contact.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">3. Public professional leads</h2>
            <p>
              Where we note professionals from permitted public sources (public directories, placement cells, public advertisements), those records are marked as leads only. Leads are <b>not</b> treated as consented candidates: they are never shown in operational search, and conversion to a network profile requires documented consent obtained during direct contact. “Do Not Contact” requests are recorded and enforced.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">4. Withdrawing consent</h2>
            <p>
              You may withdraw consent at any time via the <Link href="/contact" className="text-[#0F766E] hover:underline font-semibold">contact page</Link>. Withdrawal deactivates your profile, removes you from search results and stops all contact. You may also request full deletion of your data as described in the{" "}
              <Link href="/privacy" className="text-[#0F766E] hover:underline font-semibold">Privacy Policy</Link>.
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
