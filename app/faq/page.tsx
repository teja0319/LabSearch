import Link from "next/link";
import Header from "@/components/Header";

export default function FAQ() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-bold mb-8 text-[#0E2A32]">Frequently Asked Questions</h1>
          
          <div className="space-y-8">
            <div>
              <h2 className="text-lg md:text-xl font-bold mb-4 text-[#0F766E] border-b border-[#DBE7E4] pb-2">For phlebotomists and healthcare workers</h2>
              <div className="space-y-4">
                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>Who can join the network?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    Experienced phlebotomists, laboratory technicians, DMLT/BMLT holders, GNM/ANM/B.Sc./M.Sc. nursing students and graduates, MLT students, freelance healthcare workers and former diagnostic laboratory employees. Students are welcome — assignments are matched to qualification and verified skill level.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>Does registration guarantee work?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    No. Registration places you in our internal search for your area. Assignments depend on demand, your availability, verification status and distance.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>Is registration free?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    Yes. We never charge candidates to register or to receive assignments.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>What happens after I register?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    Our operations team verifies your identity, qualification and certificates, and may invite you to a practical skills assessment. Once approved, you appear in internal search results and can update your availability at any time.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>Who can see my profile and documents?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    Only authorised internal operations staff. Your profile is never displayed publicly. Documents are stored privately and every access to your contact details is logged.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>How do I update my availability or leave the network?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    Contact our operations team (or use the link shared during onboarding) to set your status — from “Available Now” to “Not Accepting Assignments” — or to deactivate your profile and request data deletion entirely.
                  </p>
                </details>
              </div>
            </div>

            <div>
              <h2 className="text-lg md:text-xl font-bold mb-4 text-[#0F766E] border-b border-[#DBE7E4] pb-2">For laboratories</h2>
              <div className="space-y-4">
                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>What does partnership involve?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    You receive home-collected samples from our network in your serviceable radius. We agree commercial terms (per-test or per-sample rates, pickup arrangements, TAT) during onboarding.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>What does it cost to join?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    Network registration is free. Commercials for sample processing are agreed bilaterally.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>How is my laboratory listed?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    From public business listings or your own registration. You can ask us to verify, correct or remove your listing at any time via the <Link href="/contact" className="text-[#0F766E] hover:underline font-semibold">contact page</Link>.
                  </p>
                </details>
              </div>
            </div>

            <div>
              <h2 className="text-lg md:text-xl font-bold mb-4 text-[#0F766E] border-b border-[#DBE7E4] pb-2">General</h2>
              <div className="space-y-4">
                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>Which areas do you cover?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    We are expanding pincode by pincode across India. Searches support radii of 20, 30, 50 and 100 km — 100 km is our maximum operating radius.
                  </p>
                </details>

                <details className="group border border-[#DBE7E4] rounded-[10px] p-4 bg-[#F6FAF9]/50 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex justify-between items-center font-semibold text-[#0E2A32] cursor-pointer outline-none">
                    <span>How is my data protected?</span>
                    <span className="text-[#0F766E] transition group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#41626D] leading-relaxed">
                    Encryption in transit, private document storage with expiring access links, masked contact numbers, role-based internal access and audit logs. Details in our <Link href="/privacy" className="text-[#0F766E] hover:underline font-semibold">Privacy Policy</Link>.
                  </p>
                </details>
              </div>
            </div>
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
