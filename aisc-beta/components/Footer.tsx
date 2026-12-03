import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-24 bg-club-950 text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo className="text-white" />
          <p className="mt-4 max-w-md text-sm leading-relaxed">
            Auckland Indian Sports Club. A not-for-profit club for hockey, cricket and netball, bringing Auckland&apos;s community together through sport since 1936.
          </p>
          <div className="mt-5 flex gap-4 text-sm">
            <a className="hover:text-white" href="https://www.facebook.com/AISCNZ/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a className="hover:text-white" href="https://www.instagram.com/aisc_est.1936" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a className="hover:text-white" href="https://www.youtube.com/channel/UC4i7nQPlbb3fMvBWlSHV-dQ" target="_blank" rel="noopener noreferrer">YouTube</a>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Play</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/join/">Join AISC</Link></li>
            <li><Link className="hover:text-white" href="/draw/">This weekend</Link></li>
            <li><Link className="hover:text-white" href="/hockey/">Teams</Link></li>
            <li><Link className="hover:text-white" href="/join/#fees">Fees</Link></li>
            <li><Link className="hover:text-white" href="/cricket-netball/">Cricket and netball</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Club</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/club/">Our story</Link></li>
            <li><Link className="hover:text-white" href="/sponsors/">Sponsors</Link></li>
            <li><Link className="hover:text-white" href="/news/">News</Link></li>
            <li><Link className="hover:text-white" href="/events/">Events</Link></li>
            <li><Link className="hover:text-white" href="/gallery/">Gallery</Link></li>
            <li><Link className="hover:text-white" href="/contact/">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Auckland Indian Sports Club Inc.</p>
          <p>Beta preview. Registrations and fixtures powered by PlayHQ.</p>
        </div>
      </div>
    </footer>
  );
}
