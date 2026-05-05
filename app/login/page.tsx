import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import LoginForm from "./LoginForm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  // Only redirect if the cookie actually resolves to a real user. A stale
  // cookie (after dev store reseed) must not lock the visitor out.
  if (getSessionUser()) redirect("/");

  return (
    <AuthShell
      tag="Welcome back"
      heading="Sign in to your account"
      subheading="Manage your bookings, view past invoices, and chat with our concierge — all from one place."
      footerPrompt="Don't have an account?"
      footerLinkLabel="Sign up"
      footerLinkHref="/signup"
      imageUrl="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80"
      quote={{
        text: "Three days of wedding events with not a single hand-off issue. Majlis became our family for that week.",
        author: "Aisha Al-Subaie · Bride at Al Murjan Grand Hall",
      }}
    >
      <LoginForm />
    </AuthShell>
  );
}
