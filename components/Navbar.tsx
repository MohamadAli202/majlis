import Link from "next/link";
import Logo from "./Logo";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-navy-300/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className="btn-ghost">
            Overview
          </Link>
          <Link href="/explore" className="btn-ghost">
            Explore
          </Link>
          <Link href="/admin" className="btn-ghost">
            Admin
          </Link>
        </nav>

        <Link href="/booking" className="btn-primary !py-2 !px-4">
          Book Your Venue
        </Link>
      </div>
    </header>
  );
}
