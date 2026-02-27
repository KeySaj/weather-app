import { NavLink, Outlet } from 'react-router-dom';
import { Search, Heart, CloudSun } from 'lucide-react';
import UnitSelector from './UnitSelector';

export default function Layout() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-white text-slate-950 shadow-md shadow-black/20'
        : 'text-slate-200/80 hover:text-white hover:bg-white/10'
    }`;

  return (
    <div className="min-h-screen text-slate-100 font-sans selection:bg-white/20 selection:text-white">
      {/* background */}
      <div className="fixed inset-0 -z-10">
        {/* base */}
        <div className="absolute inset-0 bg-[#070A12]" />

        {/* soft vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(255,255,255,0.08),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_10%_30%,rgba(99,102,241,0.14),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_90%_70%,rgba(16,185,129,0.10),transparent_60%)]" />

        {/* subtle grid */}
        <div className="absolute inset-0 opacity-[0.18] bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:32px_32px]" />

        {/* noise-like overlay (very subtle) */}
        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.8)_1px,transparent_0)] bg-[size:18px_18px]" />
      </div>

      {/* top bar */}
      <nav className="sticky top-0 z-50">
        <div className="border-b border-white/10 bg-black/25 backdrop-blur-xl">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            {/* brand */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center shadow-lg shadow-black/30">
                <CloudSun size={18} className="text-white" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold tracking-tight">Weather</div>
                <div className="text-xs text-slate-300/70">clean dashboard</div>
              </div>
            </div>

            {/* links (desktop) */}
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/5 ring-1 ring-white/10 p-1">
              <NavLink to="/" className={linkClass}>
                <Search size={16} /> Search
              </NavLink>
              <NavLink to="/favorites" className={linkClass}>
                <Heart size={16} /> Favorites
              </NavLink>
            </div>

            {/* unit */}
            <div className="flex items-center gap-2">
              <UnitSelector />
            </div>
          </div>

          {/* mobile tabs */}
          <div className="sm:hidden px-4 pb-3">
            <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-2 flex gap-2">
              <NavLink to="/" className={linkClass}>
                <Search size={16} /> Search
              </NavLink>
              <NavLink to="/favorites" className={linkClass}>
                <Heart size={16} /> Favorites
              </NavLink>
            </div>
          </div>
        </div>
      </nav>

      {/* page */}
      <main className="container mx-auto px-4 py-10">
        {/* content shell */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] shadow-2xl shadow-black/40 p-4 sm:p-6">
          <Outlet />
        </div>
      </main>

      <footer className="container mx-auto px-4 pb-10 pt-2 text-xs text-slate-300/60">
        Tip: try “Monaco”, “Warsaw”, “London”.
      </footer>
    </div>
  );
}