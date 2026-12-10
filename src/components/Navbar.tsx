import { Link, useLocation } from 'react-router-dom';
import { Terminal } from 'lucide-react';

export function Navbar() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
        <Link to="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 transition-colors group-hover:border-slate-300 min-[420px]:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#4285F4]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#EA4335]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FBBC04]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#34A853]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:gap-2">
              <span className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                GDG AASTU
              </span>
              <span className="text-slate-300">|</span>
              <span className="truncate font-display text-sm font-semibold text-slate-700 sm:text-base">
                The Creator&apos;s Corner
              </span>
            </div>
            <p className="hidden text-[11px] font-medium tracking-wide text-slate-500 sm:block">
              COMMUNITY VOICES · WEEKLY ARCHIVE
            </p>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-1.5 text-xs font-medium sm:gap-3 sm:text-sm">
          <Link
            to="/"
            className={`rounded-lg px-2.5 py-1.5 transition-colors sm:px-3 ${
              location.pathname === '/'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Archive
          </Link>
          <a
            href="/#about-series"
            className="hidden rounded-lg px-3 py-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:inline-block"
          >
            About
          </a>
          <a
            href="/#community-suggest"
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 sm:px-3"
          >
            Suggest
          </a>
          {isAdminRoute && (
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700 sm:inline-flex">
              <Terminal className="h-3.5 w-3.5" />
              Admin
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}

