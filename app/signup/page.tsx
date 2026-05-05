import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import SignupForm from "./SignupForm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  // Only redirect if the cookie resolves to a live user — a stale cookie
  // must not block legitimate sign-up attempts.
  if (getSessionUser()) redirect("/");

  return (
    <AuthShell
      tag="Create account"
      heading="Plan your event in three minutes"
      subheading="Join the family-run platform that hosts Kuwait's most important moments — from grand weddings to confidential boardrooms."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
      imageUrl="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1600&q=80"
      quote={{
        text: "We launched our biggest product of the year at Pearl. Zero AV anxiety — the team rehearsed with us the night before.",
        author: "Khaled Al-Mutairi · VP Marketing, Knet",
      }}
    >
      <SignupForm />
    </AuthShell>
  );
}
