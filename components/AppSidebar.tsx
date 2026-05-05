"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  BookOpen,
  Shield,
  Sparkles,
  ChevronRight,
  LogIn,
  LogOut,
} from "lucide-react";

const NAV: {
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { href: "/", label: "Overview", Icon: LayoutDashboard },
  { href: "/explore", label: "Explore Venues", Icon: Building2 },
  { href: "/bookings", label: "My Bookings", Icon: CalendarCheck },
  { href: "/stories", label: "Stories", Icon: BookOpen },
  { href: "/admin", label: "Admin", Icon: Shield },
];

interface SidebarUser {
  id: string;
  name: string;
  email: string;
}

export default function AppSidebar({
  onOpenConcierge,
  user,
}: {
  onOpenConcierge?: () => void;
  user?: SidebarUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <aside className="flex h-screen flex-col border-r border-white/5 bg-slate-950/95 backdrop-blur-xl">
      {/* Brand */}
      <div className="px-5 py-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-gold/40 bg-gradient-to-br from-gold/30 to-gold/5 transition group-hover:from-gold/40">
            <svg
              viewBox="0 0 32 32"
              fill="none"
              stroke="#E5C185"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M4 26V14l4-3 4 3v12" />
              <path d="M20 26V10l4-3 4 3v16" />
              <path d="M2 28h28" />
              <path d="M11 26v-6h2v6" />
              <path d="M23 26v-7h2v7" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[1.05rem] font-semibold tracking-tight text-white">
              Majlis
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold/85">
              <span className="h-1 w-1 rounded-full bg-gold" />
              Kuwait
            </span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <p className="px-5 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        Navigation
      </p>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.Icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-[#E5C185]/15 text-[#E5C185] ring-1 ring-[#E5C185]/30 shadow-[0_0_30px_-12px_rgba(229,193,133,0.5)]"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white",
              ].join(" ")}
            >
              <Icon
                className={[
                  "h-4 w-4 shrink-0 transition",
                  active ? "text-[#E5C185]" : "text-slate-500 group-hover:text-white",
                ].join(" ")}
              />
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight className="h-3.5 w-3.5 text-[#E5C185]" />}
            </Link>
          );
        })}
      </nav>

      {/* Concierge AI button */}
      <div className="px-3 pb-5 pt-4">
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#E5C185]/15 via-white/[0.02] to-transparent p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#E5C185]/20 text-[#E5C185]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C185]">
                Concierge AI
              </p>
              <p className="text-[11px] text-slate-400">Ask Hala anything</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenConcierge}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5C185] px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-[#F0D6A1]"
          >
            Start chat
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {user ? (
          <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.02] p-2">
            <div className="flex items-center gap-3 px-1.5 py-1">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#E5C185]/20 text-xs font-semibold text-[#E5C185]">
                {initials(user.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-200 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-white transition hover:border-[#E5C185]/40 hover:bg-[#E5C185]/10 hover:text-[#E5C185]"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign in
            </Link>
            <Link
              href="/signup"
              className="text-center text-[11px] font-medium text-slate-400 hover:text-white"
            >
              New to Majlis? <span className="text-[#E5C185]">Create an account</span>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}
