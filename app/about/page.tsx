import Link from "next/link";
import Header from "@/components/Header";

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-bold mb-6 text-[#0E2A32]">About the Network</h1>
          <div className="space-y-6 text-[#41626D] text-sm md:text-base leading-relaxed">
            <p>
              MediReach Network is a home blood sample collection partner network. We connect three groups around every Indian pincode we serve:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-[#0E2A32] font-medium">
              <li>Customers and patients who need blood samples collected at home,</li>
              <li>Partner diagnostic laboratories that receive and process those samples, and</li>
              <li>Verified phlebotomists and healthcare professionals who perform the collection.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">Our vision</h2>
            <p>
              PAN-India serviceability: a customer in any pincode should be able to get a sample collected by a verified professional and processed at a quality laboratory within a practical travel radius — 20, 30, 50 or at most 100 kilometres.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">How we work</h2>
            <p>
              Our operations platform discovers nearby laboratories from public business listings and partner registrations, builds a consent-based network of sample-collection professionals, and matches every collection request with the best feasible laboratory–phlebotomist combination. Every partner laboratory is contacted and verified by our team before becoming active, and every phlebotomist joins voluntarily, passes identity and qualification verification, and controls their own availability.
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">Responsible data practices</h2>
            <p>
              We only use lawful information sources: public business listings, public professional directories, direct registrations and referrals. Candidate profiles are never displayed publicly, contact details are masked and access-audited internally, and documents are stored in private, access-controlled storage. See our{" "}
              <Link href="/privacy" className="text-[#0F766E] hover:underline font-semibold">Privacy Policy</Link> and{" "}
              <Link href="/consent-policy" className="text-[#0F766E] hover:underline font-semibold">Consent Policy</Link>.
            </p>

            <div className="border-t border-[#DBE7E4] pt-8 mt-8 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href="/join-phlebotomist" className="text-[#0F766E] hover:text-[#0B5D57] hover:underline">
                Join as a phlebotomist →
              </Link>
              <Link href="/register-lab" className="text-[#0F766E] hover:text-[#0B5D57] hover:underline">
                Register your laboratory →
              </Link>
              <Link href="/contact" className="text-[#0F766E] hover:text-[#0B5D57] hover:underline">
                Contact our team →
              </Link>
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
