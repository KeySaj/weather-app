import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Heart, Wind, Cloud, ChevronRight } from 'lucide-react';
import { type RootState } from '../store';
import { addFavorite, removeFavorite } from '../store/favoritesSlice';
import { type WeatherData } from '../types/weather';
import { convertTemp } from '../utils/tempConverter';

interface Props {
  data: WeatherData;
}

export default function CityCard({ data }: Props) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const unit = useSelector((state: RootState) => state.settings.unit);
  const favorites = useSelector((state: RootState) => state.favorites.list);
  const isFav = favorites.some((f) => f.id === data.id);

  const toggleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    isFav ? dispatch(removeFavorite(data.id)) : dispatch(addFavorite(data));
  };

  const desc = data.weather?.[0]?.description ?? '';
  const icon = data.weather?.[0]?.icon ?? '01d';

  return (
    <div
      onClick={() => navigate(`/details/${data.name}`)}
      className="group relative cursor-pointer"
    >
      {/* glow */}
      <div className="pointer-events-none absolute -inset-1 rounded-3xl opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(600px_200px_at_30%_20%,rgba(99,102,241,0.25),transparent_60%),radial-gradient(600px_220px_at_80%_70%,rgba(16,185,129,0.18),transparent_65%)]" />

      {/* card */}
      <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl shadow-2xl shadow-black/35 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-white/15">
        {/* top gradient border */}
        <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]" />

        <div className="p-6">
          {/* header */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-lg sm:text-xl font-bold tracking-tight text-white">
                  {data.name}
                </h3>
                <span className="shrink-0 inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200/80 capitalize">
                  {desc}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300/60">
                Click to see details
              </p>
            </div>

            {/* fav button */}
            <button
              onClick={toggleFav}
              aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
              className={[
                'shrink-0 rounded-2xl p-2 transition-all duration-200',
                'border ring-1 ring-inset',
                isFav
                  ? 'bg-rose-500/15 border-rose-500/25 ring-rose-500/20 text-rose-300'
                  : 'bg-white/5 border-white/10 ring-white/10 text-slate-200/70 hover:text-rose-300 hover:bg-rose-500/10 hover:border-rose-500/20 hover:ring-rose-500/15',
              ].join(' ')}
            >
              <Heart fill={isFav ? 'currentColor' : 'none'} size={18} />
            </button>
          </div>

          {/* content */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tighter text-white">
                  {convertTemp(data.main.temp, unit)}
                </span>
                <span className="text-sm text-slate-200/60">
                  feels {convertTemp(data.main.feels_like, unit)}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200/70">
                  <Wind size={12} />
                  {data.wind.speed} m/s
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200/70">
                  <Cloud size={12} />
                  {data.clouds.all}%
                </span>
              </div>
            </div>

            {/* icon + chevron */}
            <div className="flex items-center gap-2">
              <div className="relative grid place-items-center">
                <div className="absolute inset-0 rounded-2xl bg-white/5 blur-md" />
                <img
                  src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
                  alt="weather icon"
                  className="relative w-20 h-20 drop-shadow-2xl"
                  loading="lazy"
                />
              </div>

              <ChevronRight
                size={18}
                className="text-slate-200/50 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </div>
          </div>

          {/* bottom divider */}
          <div className="mt-6 h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      </div>
    </div>
  );
}