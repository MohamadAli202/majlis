"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import {
  Field,
  PasswordField,
  Divider,
  SocialButtons,
} from "@/components/AuthFields";
import { Mail, Lock, ArrowRight } from "lucide-react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { show } = useToast();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed.");
      const firstName = (data.user?.name || data.user?.email || "you")
        .split(" ")[0]
        .split("@")[0];
      show(`Welcome back, ${firstName}`, "success");
      router.replace("/");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign in failed.";
      setError(msg);
      show(msg, "error");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field
        id="email"
        type="email"
        label="Email"
        placeholder="you@example.com"
        autoComplete="email"
        value={email}
        onChange={setEmail}
        Icon={Mail}
      />

      <PasswordField
        id="password"
        label="Password"
        placeholder="••••••••"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
        show={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
        Icon={Lock}
      />

      <div className="flex items-center justify-between text-xs">
        <label className="inline-flex cursor-pointer items-center gap-2 text-slate-300">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-white/20 bg-white/5 accent-[#E5C185]"
          />
          Remember me for 14 days
        </label>
        <a href="#" className="font-medium text-[#E5C185] hover:text-[#F0D6A1]">
          Forgot password?
        </a>
      </div>

      {error && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5C185] px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_10px_40px_-15px_rgba(229,193,133,0.7)] transition-all hover:bg-[#F0D6A1] hover:shadow-[0_15px_50px_-10px_rgba(229,193,133,0.85)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Signing in…" : "Sign in"}
        {!submitting && (
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        )}
      </button>

      <Divider>or continue with</Divider>
      <SocialButtons />

      <div className="mt-4 rounded-lg border border-[#E5C185]/30 bg-[#E5C185]/5 px-3 py-2 text-[11px] text-slate-300">
        <span className="font-semibold text-[#E5C185]">Demo:</span>{" "}
        <span className="font-mono">mohamad@majlis.com</span> /{" "}
        <span className="font-mono">demo1234</span>
      </div>
    </form>
  );
}
