import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-navy-300">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-4">
        <div className="space-y-4 md:col-span-2">
          <Logo size="sm" />
          <p className="max-w-md text-sm text-ash-300">
            Majlis is Kuwait&apos;s premium venue booking platform — owned by
            Mohamad Ali. We host weddings, corporate gatherings, and training
            programmes with a single point of contact for every detail.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold">
            Visit
          </p>
          <p className="mt-3 text-sm text-ash-300">
            Block 4, Salhiya Complex
            <br />
            Kuwait City, Kuwait
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold">
            Contact
          </p>
          <p className="mt-3 text-sm text-ash-300">
            +965 2200 0900
            <br />
            <a href="mailto:events@majlis.com" className="hover:text-gold">
              events@majlis.com
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-2 px-5 py-5 text-xs text-ash-400 sm:flex-row sm:items-center sm:px-8">
          <p>&copy; {new Date().getFullYear()} Majlis Venues. All rights reserved.</p>
          <p className="font-medium tracking-wider text-ash-300">
            Owned by Mohamad Ali · Kuwait
          </p>
        </div>
      </div>
    </footer>
  );
}
