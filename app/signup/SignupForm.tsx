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
import { ArrowRight, Mail, Lock, User, Phone } from "lucide-react";

export default function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState<{
    name?: boolean;
    email?: boolean;
    phone?: boolean;
    password?: boolean;
    confirm?: boolean;
  }>({});

  const router = useRouter();
  const { show } = useToast();

  // Inline field-level validation (only after blur or submit attempt)
  const nameError =
    touched.name && name.trim().length < 2
      ? "Please enter your full name."
      : null;
  const emailError =
    touched.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? "Please enter a valid email address."
      : null;
  const phoneError =
    touched.phone && phone && !/^[+\d\s-]{6,20}$/.test(phone.trim())
      ? "Please enter a valid phone number."
      : null;
  const passwordError =
    touched.password && password.length < 8
      ? "Password must be at least 8 characters."
      : null;
  const confirmError =
    touched.confirm && confirm !== password
      ? "Passwords don't match."
      : null;

  const strength = passwordStrength(password);

  const formValid =
    name.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    password.length >= 8 &&
    confirm === password &&
    agree;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirm: true,
    });
    if (!formValid) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone || undefined,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign up failed.");
      const firstName = (data.user?.name || data.user?.email || "you")
        .split(" ")[0]
        .split("@")[0];
      if (data.session) {
        // Supabase email-confirmation disabled — we're already signed in.
        show(`Welcome to Majlis, ${firstName}!`, "success");
        router.replace("/");
        router.refresh();
      } else {
        // Email confirmation required — pause and ask the user to verify.
        show("Check your inbox to confirm your account.", "info");
        router.replace("/login?just-signed-up=1");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign up failed.";
      setError(msg);
      show(msg, "error");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field
        id="name"
        type="text"
        label="Full name"
        placeholder="e.g. Mohamad Ali"
        autoComplete="name"
        value={name}
        onChange={(v) => {
          setName(v);
          setTouched((t) => ({ ...t, name: true }));
        }}
        Icon={User}
        error={nameError}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(v) => {
            setEmail(v);
            setTouched((t) => ({ ...t, email: true }));
          }}
          Icon={Mail}
          error={emailError}
        />
        <Field
          id="phone"
          type="tel"
          label="Phone (optional)"
          placeholder="+965 9000 0000"
          autoComplete="tel"
          value={phone}
          onChange={(v) => {
            setPhone(v);
            setTouched((t) => ({ ...t, phone: true }));
          }}
          Icon={Phone}
          error={phoneError}
          required={false}
        />
      </div>

      <PasswordField
        id="password"
        label="Password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        value={password}
        onChange={(v) => {
          setPassword(v);
          setTouched((t) => ({ ...t, password: true }));
        }}
        show={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
        Icon={Lock}
        error={passwordError}
      />

      {password.length > 0 && <PasswordStrengthMeter strength={strength} />}

      <PasswordField
        id="confirm"
        label="Confirm password"
        placeholder="Re-enter password"
        autoComplete="new-password"
        value={confirm}
        onChange={(v) => {
          setConfirm(v);
          setTouched((t) => ({ ...t, confirm: true }));
        }}
        show={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
        Icon={Lock}
        error={confirmError}
      />

      <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-300">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-white/20 bg-white/5 accent-[#E5C185]"
        />
        <span>
          I agree to the{" "}
          <a href="#" className="text-[#E5C185] hover:text-[#F0D6A1]">
            terms of service
          </a>{" "}
          and{" "}
          <a href="#" className="text-[#E5C185] hover:text-[#F0D6A1]">
            privacy policy
          </a>
          .
        </span>
      </label>

      {error && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !formValid}
        className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5C185] px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_10px_40px_-15px_rgba(229,193,133,0.7)] transition-all hover:bg-[#F0D6A1] hover:shadow-[0_15px_50px_-10px_rgba(229,193,133,0.85)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Creating account…" : "Create account"}
        {!submitting && (
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        )}
      </button>

      <Divider>or sign up with</Divider>
      <SocialButtons />
    </form>
  );
}

function PasswordStrengthMeter({
  strength,
}: {
  strength: { score: number; label: string; cls: string };
}) {
  return (
    <div className="-mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={[
              "h-1 flex-1 rounded-full transition",
              i < strength.score ? strength.cls : "bg-white/10",
            ].join(" ")}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px] text-slate-500">
        Password strength:{" "}
        <span className="font-semibold text-slate-300">{strength.label}</span>
      </p>
    </div>
  );
}

function passwordStrength(pw: string): {
  score: number;
  label: string;
  cls: string;
} {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1)
    return { score, label: "Weak", cls: "bg-red-400" };
  if (score === 2)
    return { score, label: "Fair", cls: "bg-amber-400" };
  if (score === 3)
    return { score, label: "Good", cls: "bg-emerald-400" };
  return { score, label: "Strong", cls: "bg-[#E5C185]" };
}
