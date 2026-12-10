import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-display font-semibold text-slate-800">
            GDG AASTU | The Creator&apos;s Corner
          </p>
          <p className="text-xs text-slate-500">
            Curated &amp; published by <span className="font-medium text-slate-700">GDG AASTU Content Team</span> · Read-only permanent archive for Community Voices.
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs">
          <Link to="/" className="hover:text-slate-800">
            Browse Stories
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-800"
          >
            <Lock className="h-3 w-3" />
            Editor Sign In
          </Link>
        </div>
      </div>
    </footer>
  );
}

