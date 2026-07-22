import Link from "next/link";
import Header from "@/components/Header";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9]">
      <Header />
      
      {/* Hero Section */}
      <section className="hero-gradient text-white py-20 px-[22px]">
        <div className="max-w-[1100px] mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 max-w-4xl tracking-tight">
            Home blood sample collection, powered by local labs and verified phlebotomists
          </h1>
          <p className="text-lg md:text-xl text-[#CFE5E1] max-w-3xl mb-10 font-normal leading-relaxed">
            We are building a PAN-India network of partner diagnostic laboratories and trained healthcare professionals — so a blood sample can be collected at any doorstep and processed at a nearby quality laboratory, in any pincode we serve.
          </p>
          <div className="flex flex-wrap gap-4 mb-12">
            <Link href="/login" className="btn bg-white hover:bg-zinc-100 text-[#0F766E] border-none font-bold px-6 py-3.5 rounded-[12px] text-base transition-all-200">
              Search the Network
            </Link>
            <Link href="/join-phlebotomist" className="btn bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-6 py-3.5 rounded-[12px] text-base transition-all-200">
              Join as a Phlebotomist
            </Link>
            <Link href="/register-lab" className="btn bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-6 py-3.5 rounded-[12px] text-base transition-all-200">
              Register Your Laboratory
            </Link>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-4 text-sm text-[#9FC6C0]">
            <span className="flex items-center gap-2">✔ Consent-based onboarding</span>
            <span className="flex items-center gap-2">✔ Verified professionals</span>
            <span className="flex items-center gap-2">✔ Radius search up to 100 km</span>
            <span className="flex items-center gap-2">✔ PAN-India vision</span>
          </div>
        </div>
      </section>

      {/* Network Benefits */}
      <section className="py-20 px-[22px]">
        <div className="max-w-[1100px] mx-auto text-center">
          <h2 className="text-3xl font-bold mb-3 text-[#0E2A32]">What the network does</h2>
          <p className="text-[#41626D] max-w-2xl mx-auto mb-12 text-base md:text-lg">
            One platform connecting customers, laboratories and sample-collection professionals around every Indian pincode.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 text-left hover:shadow-md transition-all-200">
              <div className="w-11 h-11 rounded-lg bg-[#E1F1EF] text-[#0F766E] flex items-center justify-center text-xl mb-4">🔬</div>
              <h3 className="font-bold text-lg mb-2 text-[#0E2A32]">Local laboratory discovery</h3>
              <p className="text-sm text-[#41626D]">
                Enter any pincode and a search radius — 20, 30, 50 or 100 km — and find nearby diagnostic labs, collection centres and hospital laboratories with verified contact details, ratings and home-collection capability.
              </p>
            </div>

            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 text-left hover:shadow-md transition-all-200">
              <div className="w-11 h-11 rounded-lg bg-[#E1F1EF] text-[#0F766E] flex items-center justify-center text-xl mb-4">🩸</div>
              <h3 className="font-bold text-lg mb-2 text-[#0E2A32]">Local phlebotomist network</h3>
              <p className="text-sm text-[#41626D]">
                Verified, consenting phlebotomists, DMLT/BMLT technicians and nursing professionals available for home collection, corporate camps and laboratory pickup — ranked by availability, distance, verification and experience.
              </p>
            </div>

            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 text-left hover:shadow-md transition-all-200">
              <div className="w-11 h-11 rounded-lg bg-[#E1F1EF] text-[#0F766E] flex items-center justify-center text-xl mb-4">🤝</div>
              <h3 className="font-bold text-lg mb-2 text-[#0E2A32]">Smart matching</h3>
              <p className="text-sm text-[#41626D]">
                For every collection request, the platform recommends the best feasible combination of nearby laboratory and available phlebotomist, with a 0–100 operational feasibility score.
              </p>
            </div>

            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 text-left hover:shadow-md transition-all-200">
              <div className="w-11 h-11 rounded-lg bg-[#E1F1EF] text-[#0F766E] flex items-center justify-center text-xl mb-4">📄</div>
              <h3 className="font-bold text-lg mb-2 text-[#0E2A32]">Bulk pincode processing</h3>
              <p className="text-sm text-[#41626D]">
                Upload customer Excel or CSV files. Every pincode is enriched with the nearest labs, available phlebotomists and a recommended operating combination — radius-controlled per file or per row.
              </p>
            </div>

            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 text-left hover:shadow-md transition-all-200">
              <div className="w-11 h-11 rounded-lg bg-[#E1F1EF] text-[#0F766E] flex items-center justify-center text-xl mb-4">🛡️</div>
              <h3 className="font-bold text-lg mb-2 text-[#0E2A32]">Privacy-first candidate data</h3>
              <p className="text-sm text-[#41626D]">
                Candidates join by explicit consent. Documents are stored privately, contact details are masked and access-audited, and profiles are never displayed publicly without permission.
              </p>
            </div>

            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 text-left hover:shadow-md transition-all-200">
              <div className="w-11 h-11 rounded-lg bg-[#E1F1EF] text-[#0F766E] flex items-center justify-center text-xl mb-4">📈</div>
              <h3 className="font-bold text-lg mb-2 text-[#0E2A32]">Operations dashboard</h3>
              <p className="text-sm text-[#41626D]">
                Partnership pipeline, verification queue, availability tracking, assignment history and coverage gaps — everything an operations team needs, in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Phlebotomist Steps */}
      <section className="bg-white py-20 px-[22px] border-t border-b border-[#DBE7E4]">
        <div className="max-w-[1100px] mx-auto">
          <h2 className="text-3xl font-bold mb-3 text-[#0E2A32]">For healthcare professionals</h2>
          <p className="text-[#41626D] max-w-3xl mb-12 text-base md:text-lg">
            Experienced phlebotomists, lab technicians, DMLT/BMLT holders, GNM/ANM and B.Sc. nursing students or graduates, and freelance healthcare workers — earn with flexible home-collection and camp assignments near you.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold text-xl mb-2 text-[#0E2A32]">1 · Register</h3>
              <p className="text-[#41626D] text-sm leading-relaxed">
                Verify your mobile with an OTP and tell us your qualification, experience, availability, travel radius and expected charges. Registration is free and voluntary.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-2 text-[#0E2A32]">2 · Get verified</h3>
              <p className="text-[#41626D] text-sm leading-relaxed">
                Our operations team verifies your identity, qualification and certificates, and may invite you to a practical skills assessment. Your documents stay private.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-2 text-[#0E2A32]">3 · Receive assignments</h3>
              <p className="text-[#41626D] text-sm leading-relaxed">
                Once approved, you appear in internal search for your area. Update your availability any time — accept or reject offers near you with total control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0E2A32] text-white py-12 px-[22px]">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row justify-between gap-8 text-sm text-[#CFE5E1]">
          <div>
            <div className="font-bold text-lg mb-2 text-white flex items-center gap-[9px]">
              <span className="mark w-[30px] h-[30px] rounded-[8px] bg-[#0F766E] text-white inline-flex items-center justify-center text-[16px]">✚</span>
              MediReach Network
            </div>
            <p className="max-w-xs text-xs text-[#9FC6C0]">
              Home sample collection platform connecting partner diagnostic labs and verified phlebotomy networks.
            </p>
          </div>
          
          <div className="flex flex-col gap-2">
            <span className="font-semibold text-white uppercase tracking-wider text-xs">Platform</span>
            <Link href="/about" className="hover:underline">About the Network</Link>
            <Link href="/faq" className="hover:underline">FAQ</Link>
            <Link href="/contact" className="hover:underline">Contact Info</Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-semibold text-white uppercase tracking-wider text-xs">Legal</span>
            <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:underline">Terms of Service</Link>
            <Link href="/consent-policy" className="hover:underline">Onboarding Consent</Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-semibold text-white uppercase tracking-wider text-xs">Apply</span>
            <Link href="/join-phlebotomist" className="hover:underline">Join as Phlebotomist</Link>
            <Link href="/register-lab" className="hover:underline">Register Laboratory</Link>
            <Link href="/login" className="hover:underline">Operations Login</Link>
          </div>
        </div>

        <div className="max-w-[1100px] mx-auto border-t border-white/10 mt-10 pt-6 text-center text-xs text-[#9FC6C0]">
          © {new Date().getFullYear()} MediReach Network. All rights reserved. Registered partners only.
        </div>
      </footer>
    </div>
  );
}
