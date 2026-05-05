import Link from "next/link";

interface Props {
  children: React.ReactNode;
  /** Eyebrow tag above heading (e.g. "Welcome back"). */
  tag: string;
  heading: string;
  subheading: string;
  /** Footer link prompt, e.g. "Don't have an account?" + "Sign up". */
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  /** Image side: hero image URL + caption block. */
  imageUrl: string;
  quote?: { text: string; author: string };
}

export default function AuthShell({
  children,
  tag,
  heading,
  subheading,
  footerPrompt,
  footerLinkLabel,
  footerLinkHref,
  imageUrl,
  quote,
}: Props) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Form pane */}
        <div className="relative flex flex-col px-5 py-8 sm:px-10 sm:py-10">
          <header className="flex items-center justify-between">
            <Link href="/" className="group flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#E5C185]/40 bg-gradient-to-br from-[#E5C185]/30 to-[#E5C185]/5 transition group-hover:from-[#E5C185]/40">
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
                <span className="text-base font-semibold tracking-tight text-white">
                  Majlis
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E5C185]/85">
                  Kuwait
                </span>
              </span>
            </Link>

            <Link
              href="/"
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              ← Back to site
            </Link>
          </header>

          <div className="flex flex-1 items-center">
            <div className="mx-auto w-full max-w-md py-12">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C185]/40 bg-[#E5C185]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E5C185]">
                <span className="h-1 w-1 rounded-full bg-[#E5C185]" />
                {tag}
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {heading}
              </h1>
              <p className="mt-2 text-sm text-slate-400">{subheading}</p>

              <div className="mt-8">{children}</div>

              <p className="mt-8 text-center text-sm text-slate-400">
                {footerPrompt}{" "}
                <Link
                  href={footerLinkHref}
                  className="font-semibold text-[#E5C185] hover:text-[#F0D6A1]"
                >
                  {footerLinkLabel}
                </Link>
              </p>
            </div>
          </div>

          <footer className="text-center text-[11px] text-slate-500">
            By continuing you agree to Majlis&apos;s{" "}
            <a href="#" className="hover:text-white">
              terms
            </a>{" "}
            and{" "}
            <a href="#" className="hover:text-white">
              privacy
            </a>
            .
          </footer>
        </div>

        {/* Image pane */}
        <aside className="relative hidden overflow-hidden lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/80" />

          <div className="relative flex h-full flex-col justify-end p-10">
            {quote && (
              <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-2xl">
                <svg
                  viewBox="0 0 24 24"
                  fill="#E5C185"
                  className="h-6 w-6 opacity-70"
                  aria-hidden
                >
                  <path d="M9 7H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v3a2 2 0 0 1-2 2H4v2h1a4 4 0 0 0 4-4V7zm12 0h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v3a2 2 0 0 1-2 2h-1v2h1a4 4 0 0 0 4-4V7z" />
                </svg>
                <p className="mt-3 text-base leading-relaxed text-white/95">
                  &ldquo;{quote.text}&rdquo;
                </p>
                <p className="mt-3 border-t border-white/10 pt-3 text-xs font-medium text-[#E5C185]">
                  {quote.author}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/60 px-3 py-1 backdrop-blur">
                <span className="h-1 w-1 rounded-full bg-[#E5C185]" />
                8 venues curated
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/60 px-3 py-1 backdrop-blur">
                <span className="h-1 w-1 rounded-full bg-emerald-400" />
                2,400+ events hosted
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
