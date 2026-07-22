import Link from "next/link";
import Header from "@/components/Header";

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-[#0E2A32]">Privacy Policy</h1>
          <p className="text-xs text-[#41626D] mb-8">Version 2026-07-v1 · Last updated 17 July 2026</p>
          
          <div className="space-y-6 text-[#41626D] text-sm md:text-base leading-relaxed">
            <p>
              This policy explains how MediReach Network (“we”) collects, uses and protects personal data on this website and our operations platform.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">1. Data we collect</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><b>Candidate registrations</b> — name, contact details, qualification, experience, availability, expected charges and documents you choose to upload. Collected only with your explicit consent.</li>
              <li><b>Laboratory registrations</b> — business contact information and capabilities.</li>
              <li><b>Public business information</b> — laboratory listings from public sources such as Google business listings and OpenStreetMap, used under their terms.</li>
              <li><b>Public professional leads</b> — limited professional information published openly for professional or recruitment purposes, with the source recorded. We do not scrape private profiles, hidden contact details or content behind logins.</li>
              <li><b>Usage data</b> — internal audit logs of staff actions for security.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">2. How we use data</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Matching collection requests with nearby laboratories and available phlebotomists.</li>
              <li>Verification and onboarding of candidates and partner laboratories.</li>
              <li>Contacting you about assignments or partnership — only where you have consented.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">3. What we never do</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Display candidate profiles or documents publicly.</li>
              <li>Sell personal data.</li>
              <li>Export documents, government IDs or bank details into reports or spreadsheets.</li>
              <li>Contact anyone marked Do Not Contact.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">4. Security</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Encryption in transit (HTTPS) and encryption at rest for highly sensitive fields (bank details, UPI IDs).</li>
              <li>Private document storage; access only through short-lived signed links.</li>
              <li>Masked mobile numbers in internal lists; full contact access is role-restricted and audit-logged.</li>
              <li>Role-based access control, rate limiting and upload validation.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">5. Your rights</h2>
            <p>
              You may request access, correction, deactivation or deletion of your data, and may withdraw consent to be contacted, at any time via the <Link href="/contact" className="text-[#0F766E] hover:underline font-semibold">contact page</Link>. Deactivated profiles are removed from all search results.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">6. Retention</h2>
            <p>
              Candidate data is retained while your registration is active. On deletion requests we remove personal data except where a legal obligation requires limited retention (for example, financial records of completed assignments).
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">7. Contact</h2>
            <p>
              Privacy questions and data requests: see the <Link href="/contact" className="text-[#0F766E] hover:underline font-semibold">contact page</Link>.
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
