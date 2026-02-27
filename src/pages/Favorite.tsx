import { useSelector } from 'react-redux';
import { type RootState } from '../store';
import CityCard from '../components/CityCard';
import { HeartOff, Heart } from 'lucide-react';

export default function Favorites() {
  const favorites = useSelector((state: RootState) => state.favorites.list);

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] ring-1 ring-white/10 backdrop-blur-xl p-10 shadow-2xl shadow-black/30 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="relative mx-auto mb-6 w-fit">
            <div className="absolute inset-0 rounded-full bg-rose-500/20 blur-xl" />
            <HeartOff size={64} className="relative text-rose-300/80" />
          </div>

          <h2 className="text-xl font-semibold text-slate-100">
            No favorite locations yet
          </h2>
          <p className="text-sm text-slate-300/60 mt-2">
            Add cities to your favorites to see them here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-rose-500/15 border border-rose-500/25 ring-1 ring-rose-500/20">
              <Heart size={18} className="text-rose-300" />
            </span>
            Favorite Locations
          </h2>
          <p className="text-sm text-slate-300/60 mt-1">
            {favorites.length} saved {favorites.length === 1 ? 'location' : 'locations'}
          </p>
        </div>
      </div>

      {/* Grid wrapper shell */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-4 sm:p-6 shadow-xl shadow-black/25">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map((city) => (
            <CityCard key={city.id} data={city} />
          ))}
        </div>
      </div>
    </div>
  );
}