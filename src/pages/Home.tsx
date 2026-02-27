import React, { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SUGGESTED_CITIES = [
  'Warsaw',
  'Krakow',
  'Gdansk',
  'Wroclaw',
  'Poznan',
] as const;

export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) navigate(`/details/${query}`);
  };

  return (
    <div className="grid place-items-center min-h-[70vh] animate-in fade-in duration-700 px-4">
      <div className="w-full max-w-2xl">
        {/* Top badge */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 ring-1 ring-white/10 px-4 py-2 text-xs text-slate-200/70 backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]" />
            Live forecast • OpenWeather
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mt-6">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Find the weather{' '}
            <span className="text-slate-200/60">in seconds</span>
          </h1>
          <p className="mt-3 text-slate-200/60">
            Search any city to see current conditions and a 5-day forecast.
          </p>
        </div>

        {/* Search panel */}
        <div className="relative mt-8">
          {/* glow */}
          <div className="pointer-events-none absolute -inset-2 rounded-[32px] opacity-60 blur-2xl bg-[radial-gradient(700px_240px_at_30%_20%,rgba(99,102,241,0.25),transparent_60%),radial-gradient(700px_260px_at_80%_70%,rgba(16,185,129,0.16),transparent_65%)]" />

          <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] ring-1 ring-white/10 backdrop-blur-xl shadow-2xl shadow-black/35 p-3 sm:p-4">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-200/50"
                  size={20}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Wroclaw"
                  className="w-full rounded-2xl bg-white/5 border border-white/10 ring-1 ring-white/10 px-12 py-4 text-base sm:text-lg text-white placeholder:text-slate-200/35 focus:outline-none focus:ring-2 focus:ring-white/20"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 font-bold text-sm sm:text-base bg-white text-slate-950 hover:bg-white/90 transition shadow-lg shadow-black/25"
              >
                <Sparkles size={18} />
                Search
              </button>
            </form>

            <div className="mt-4 text-xs text-slate-200/55 text-center">
              Pro tip: try “Tokyo”, “New York”, “Lisbon”
            </div>

            {/* Suggested */}
            <div className="mt-6">
              <div className="text-xs text-slate-200/60 mb-2 text-center">
                Nearby cities (PL)
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                {SUGGESTED_CITIES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => navigate(`/details/${city}`)}
                    className="px-4 py-2 rounded-full bg-white/5 border border-white/10 ring-1 ring-white/10 text-sm text-slate-200/80 hover:text-white hover:bg-white/10 transition"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom hint */}
        <div className="mt-10 text-center text-xs text-slate-200/45">
          Tip: You can type country codes too, e.g. <span className="text-slate-100/70 font-semibold">Paris, FR</span>
        </div>
      </div>
    </div>
  );
}
