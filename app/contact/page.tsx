import Link from "next/link";
import Header from "@/components/Header";

export default function Contact() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9]">
      <Header />
      <section className="py-16 px-[22px] flex-1">
        <div className="max-w-[720px] mx-auto bg-white border border-[#DBE7E4] rounded-2xl p-8 md:p-12 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-bold mb-6 text-[#0E2A32]">Contact Us</h1>
          <div className="space-y-6 text-[#41626D] text-sm md:text-base leading-relaxed">
            <p>
              If you have any questions about the network, want to update your listing, or need operational support, reach out to our team:
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
              <div className="p-4 border border-[#DBE7E4] rounded-[10px] bg-[#F6FAF9]/50">
                <h3 className="font-bold text-[#0E2A32] mb-1">Email Support</h3>
                <p className="text-sm font-semibold text-[#0F766E]">support@medireach.example.com</p>
                <p className="text-xs text-[#41626D] mt-2">We reply within 1 business day.</p>
              </div>
              
              <div className="p-4 border border-[#DBE7E4] rounded-[10px] bg-[#F6FAF9]/50">
                <h3 className="font-bold text-[#0E2A32] mb-1">Partnerships</h3>
                <p className="text-sm font-semibold text-[#0F766E]">partners@medireach.example.com</p>
                <p className="text-xs text-[#41626D] mt-2">For diagnostic laboratory onboarding queries.</p>
              </div>
            </div>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">Registered Address</h2>
            <p className="bg-[#F6FAF9]/50 p-4 border border-[#DBE7E4] rounded-[10px] font-mono text-xs">
              MediReach Healthcare Network Pvt. Ltd.<br />
              Plot No. 42, Hitec City Phase 2,<br />
              Madhapur, Hyderabad, Telangana - 500081<br />
              India
            </p>

            <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 text-[#0E2A32]">Verification Requests</h2>
            <p>
              Diagnostic laboratories wishing to claim, modify, or remove their profile listing on our platform may send an email with proof of authorization (MCI/NABL license, or letterhead authorization) to our partnerships address.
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
