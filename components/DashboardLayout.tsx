"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("token");
    const storedEmail = localStorage.getItem("email") || "";
    const storedRole = localStorage.getItem("role") || "";

    if (!token) {
      router.push("/login");
      return;
    }

    setEmail(storedEmail);
    setRole(storedRole);
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    // Clear cookie
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    router.push("/login");
  };

  const navLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/search", label: "Search" },
    { href: "/dashboard/phlebotomists", label: "Phlebotomist Network" },
    { href: "/dashboard/upload", label: "Bulk upload" },
    { href: "/dashboard/pipeline", label: "Lab pipeline" },
    { href: "/dashboard/assignments", label: "Assignments" },
    { href: "/dashboard/registrations", label: "Registrations" },
  ];

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-screen bg-[#F6FAF9] text-[#0E2A32] font-sans">
      {/* Top Navbar */}
      <header className="h-[72px] bg-white border-b border-[#DBE7E4] flex items-center justify-between px-8 z-30 shrink-0">
        {/* Left Section - Logo & Links */}
        <div className="flex items-center gap-8">
          <Link href="/" className="logo flex items-center gap-[9px] font-bold text-[18px] text-[#0E2A32] no-underline tracking-wide shrink-0">
            <span className="mark w-[32px] h-[32px] rounded-[10px] bg-[#0F766E] text-white inline-flex items-center justify-center text-[18px] font-extrabold shadow-sm">✚</span>
            <span className="font-extrabold text-[19px] tracking-wider text-[#0E2A32]">MEDIREACH</span>
          </Link>
          
          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 ml-4">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-[13px] xl:text-[14px] font-semibold transition-all duration-150 no-underline whitespace-nowrap ${
                    isActive 
                      ? "bg-[#E1F1EF] text-[#0F766E]" 
                      : "text-[#41626D] hover:bg-[#F6FAF9] hover:text-[#0F766E]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Section - Profile & Logout */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-[#0E2A32] max-w-[180px] truncate leading-none mb-1">{email}</p>
            <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider bg-[#E1F1EF] text-[#0F766E] px-2.5 py-0.5 rounded-full">
              {role}
            </span>
          </div>
          
          <div className="h-6 w-[1px] bg-[#DBE7E4] hidden sm:block" />

          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-[#DBE7E4] hover:border-red-200 text-xs font-bold text-[#41626D] hover:text-red-600 hover:bg-red-50/50 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Mobile/Tablet Horizontal Scroll Nav Row */}
      <div className="lg:hidden bg-white border-b border-[#DBE7E4] px-6 py-2.5 overflow-x-auto flex gap-2 shrink-0 scrollbar-none">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 rounded-lg text-[13px] font-semibold transition-all no-underline whitespace-nowrap ${
                isActive 
                  ? "bg-[#E1F1EF] text-[#0F766E]" 
                  : "text-[#41626D] hover:bg-[#F6FAF9] hover:text-[#0F766E]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Main Content Pane */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
