import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header bg-white border-b border-[#DBE7E4] sticky top-0 z-50">
      <div className="max-w-[1100px] mx-auto px-[22px] flex items-center justify-between h-[66px]">
        <Link href="/" className="logo flex items-center gap-[9px] font-bold text-[18px] text-[#0E2A32] no-underline tracking-wide">
          <span className="mark w-[30px] h-[30px] rounded-[8px] bg-[#0F766E] text-white inline-flex items-center justify-center text-[16px]">✚</span>
          MediReach Network
        </Link>
        <nav className="hidden md:flex gap-[4px] items-center">
          <Link href="/about" className="text-[#41626D] hover:bg-[#E1F1EF] hover:text-[#0B5D57] no-underline px-[12px] py-[8px] rounded-[8px] text-[15px] transition-all-200">
            About the Network
          </Link>
          <Link href="/faq" className="text-[#41626D] hover:bg-[#E1F1EF] hover:text-[#0B5D57] no-underline px-[12px] py-[8px] rounded-[8px] text-[15px] transition-all-200">
            FAQ
          </Link>
          <Link href="/contact" className="text-[#41626D] hover:bg-[#E1F1EF] hover:text-[#0B5D57] no-underline px-[12px] py-[8px] rounded-[8px] text-[15px] transition-all-200">
            Contact
          </Link>
        </nav>
        <div className="flex gap-[8px] items-center">
          <Link href="/join-phlebotomist" className="btn border border-[#DBE7E4] hover:border-[#0F766E] hover:text-[#0B5D57] text-[#0E2A32] font-semibold px-[20px] py-[11px] rounded-[10px] text-[15px] transition-all-200">
            Join as Phlebotomist
          </Link>
          <Link href="/login" className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] hover:border-[#0B5D57] text-white font-semibold px-[20px] py-[11px] rounded-[10px] text-[15px] transition-all-200">
            Business Login
          </Link>
        </div>
      </div>
    </header>
  );
}
