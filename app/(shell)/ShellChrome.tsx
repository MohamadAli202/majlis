"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AppSidebar from "@/components/AppSidebar";
import AIAssistant from "@/components/AIAssistant";
import { Menu, X } from "lucide-react";

interface SessionUser {
  id: string;
  name: string;
  email: string;
}

export default function ShellChrome({
  children,
  user,
}: {
  children: React.ReactNode;
  user: SessionUser | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function openConcierge() {
    window.dispatchEvent(new CustomEvent("majlis:open-concierge"));
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/5 bg-slate-950/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="rounded-md p-2 text-slate-300 hover:bg-white/5 hover:text-white"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-sm font-semibold tracking-tight">Majlis</span>
        <span className="w-9" />
      </header>

      <div className="lg:flex">
        {/* Desktop sidebar */}
        <div className="hidden lg:block lg:w-64 lg:shrink-0">
          <div className="fixed inset-y-0 left-0 w-64">
            <AppSidebar onOpenConcierge={openConcierge} user={user} />
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative flex w-72 max-w-[80vw] flex-col">
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-3 z-10 rounded-md p-2 text-slate-300 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <AppSidebar onOpenConcierge={openConcierge} user={user} />
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="min-h-[calc(100vh-3.5rem)] flex-1 lg:min-h-screen">
          {children}
        </main>
      </div>

      {/* Globally available concierge */}
      <AIAssistant />
    </div>
  );
}
