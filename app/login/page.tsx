"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If token exists, redirect to dashboard
    if (localStorage.getItem("token")) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Incorrect email or password");
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("email", data.email);

      // Save token in cookie so middleware can verify page requests
      document.cookie = `token=${data.access_token}; path=/; max-age=43200; SameSite=Strict`;

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6FAF9] flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] bg-white border border-[#DBE7E4] rounded-2xl shadow-sm p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-[9px] font-bold text-lg text-[#0E2A32] tracking-wide mb-2">
            <span className="mark w-[30px] h-[30px] rounded-[8px] bg-[#0F766E] text-white inline-flex items-center justify-center text-[16px]">✚</span>
            MEDIREACH OPERATIONS
          </div>
          <p className="text-xs text-[#41626D]">Laboratory discovery &amp; phlebotomist network platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#41626D] mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
              className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E] bg-white text-[#0E2A32]"
            />
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-[#41626D] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E] bg-white text-[#0E2A32]"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-xs font-medium p-3 rounded-[8px] border border-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] hover:border-[#0B5D57] text-white font-semibold py-2.5 rounded-[10px] text-[15px] transition-all-200 cursor-pointer disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="text-center mt-6 text-xs">
          <Link href="/" className="text-[#0F766E] hover:text-[#0B5D57] no-underline">
            ← Back to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
