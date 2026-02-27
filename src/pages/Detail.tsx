import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  ArrowLeft,
  Wind,
  Droplets,
  Cloud,
  Sun,
  Calendar,
  Heart,
  Umbrella,
} from 'lucide-react';
import { fetchWeather, fetchForecast } from '../api/api';
import { addFavorite, removeFavorite } from '../store/favoritesSlice';
import { type RootState } from '../store';
import type { WeatherData, ForecastData } from '../types/weather';

// Format temperatury
const displayTemp = (temp: number, unit: string) => {
  if (unit === 'kelvin') return `${Math.round(temp)}K`;
  if (unit === 'fahrenheit') return `${Math.round(temp)}°F`;
  return `${Math.round(temp)}°C`;
};

// Format daty
const formatDateForForecast = (timestamp: number) => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

// Kierunek wiatru z stopni (N/NE/E/...)
const getWindDir = (deg?: number) => {
  if (deg === undefined || deg === null || Number.isNaN(deg)) return '—';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
  return dirs[Math.round(deg / 45) % 8];
};

// Strzałka wiatru (prosty znak)
const getWindArrow = (deg?: number) => {
  if (deg === undefined || deg === null || Number.isNaN(deg)) return '•';
  const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'] as const;
  return arrows[Math.round(deg / 45) % 8];
};

// Opady w mm (rain/snow z API forecast)
const getPrecipMM = (reading: any) => {
  const rain = reading?.rain?.['3h'];
  const snow = reading?.snow?.['3h'];
  const mm = (typeof rain === 'number' ? rain : 0) + (typeof snow === 'number' ? snow : 0);
  return mm;
};

// POP w % (0..1 -> 0..100)
const getPopPercent = (reading: any) => {
  const pop = reading?.pop;
  if (typeof pop !== 'number') return 0;
  return Math.round(pop * 100);
};

const getTempNumber = (temp: number, unit: string) => {
  if (unit === 'fahrenheit') return (temp * 9) / 5 + 32; // API daje w °C przy metric, w °F przy imperial — ale tu i tak pracujemy na "temp" które już dostajesz
  if (unit === 'kelvin') return temp + 273.15;
  return temp;
};

const makeSparkPath = (values: number[], w = 220, h = 56, pad = 6) => {
  if (!values.length) return { d: '', points: [] as { x: number; y: number; v: number }[] };

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1e-6, max - min);

  const step = values.length === 1 ? 0 : (w - pad * 2) / (values.length - 1);

  const points = values.map((v, i) => {
    const x = pad + i * step;
    const t = (v - min) / range;          // 0..1
    const y = pad + (1 - t) * (h - pad * 2); // odwrócone (wyżej = cieplej)
    return { x, y, v };
  });

  const d = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');

  return { d, points };
};

export default function Details() {
  const { city } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const unit = useSelector((state: RootState) => state.settings.unit);
  const favorites = useSelector((state: RootState) => state.favorites.list);

  const [current, setCurrent] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!city) return;
    setLoading(true);
    setError('');

    Promise.all([fetchWeather(city, unit), fetchForecast(city, unit)])
      .then(([curr, fore]) => {
        setCurrent(curr);
        setForecast(fore);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('City not found');
        setLoading(false);
      });
  }, [city, unit]);

  if (loading) {
    return (
      <div className="flex flex-col items-center pt-20 gap-4">
        <div className="h-10 w-10 rounded-full border-2 border-white/15 border-t-white animate-spin" />
        <p className="text-slate-300/70 text-sm">Loading…</p>
      </div>
    );
  }

  if (error || !current || !forecast) {
    return (
      <div className="flex flex-col items-center pt-20 gap-4">
        <p className="text-rose-300">{error}</p>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 ring-1 ring-white/10 hover:bg-white/10 transition text-slate-200"
        >
          Go Home
        </button>
      </div>
    );
  }

  const isFav = favorites.some((f) => f.id === current.id);

  const dailyForecast = forecast.list
    .filter((reading: any) => String(reading.dt_txt).includes('12:00:00'))
    .slice(0, 5);

  const sparkTemps = dailyForecast.map((d: any) => getTempNumber(d.main.temp, unit));
  const { d: sparkD, points: sparkPoints } = makeSparkPath(sparkTemps, 240, 64, 8);

  const sparkMin = Math.round(Math.min(...sparkTemps));
  const sparkMax = Math.round(Math.max(...sparkTemps));

  const windDeg = (current as any)?.wind?.deg as number | undefined;
  const windDir = getWindDir(windDeg);
  const windArrow = getWindArrow(windDeg);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white/5 border border-white/10 ring-1 ring-white/10 text-slate-200/80 hover:text-white hover:bg-white/10 transition"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* Hero card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl shadow-2xl shadow-black/40">
        {/* glow blobs */}
        <div className="pointer-events-none absolute -top-32 left-1/4 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-indigo-500/25 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[520px] w-[520px] rounded-full bg-emerald-400/10 blur-[140px]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_50%_-10%,rgba(255,255,255,0.08),transparent_60%)]" />

        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="w-full">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="truncate text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                    {current.name}
                  </h1>
                  <p className="mt-2 inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-200/70 capitalize">
                    {current.weather[0].description}
                  </p>
                </div>

                <button
                  onClick={() =>
                    isFav
                      ? dispatch(removeFavorite(current.id))
                      : dispatch(addFavorite(current))
                  }
                  className={[
                    'shrink-0 p-3 rounded-2xl border ring-1 ring-inset transition-all',
                    isFav
                      ? 'bg-rose-500/15 border-rose-500/25 ring-rose-500/20 text-rose-300'
                      : 'bg-white/5 border-white/10 ring-white/10 text-slate-200/70 hover:text-rose-300 hover:bg-rose-500/10 hover:border-rose-500/20 hover:ring-rose-500/15',
                  ].join(' ')}
                  aria-label="Toggle favorite"
                  title="Toggle favorite"
                >
                  <Heart fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
                <div className="text-6xl sm:text-7xl font-extrabold tracking-tighter text-white">
                  {displayTemp(current.main.temp, unit)}
                </div>
                <div className="text-slate-200/60 text-sm">
                  Feels like <span className="text-slate-100/90 font-semibold">{displayTemp(current.main.feels_like, unit)}</span>
                </div>
              </div>
            </div>

            <div className="mx-auto md:mx-0">
              <div className="relative grid place-items-center rounded-3xl bg-white/5 border border-white/10 ring-1 ring-white/10 p-3">
                <img
                  src={`https://openweathermap.org/img/wn/${current.weather[0].icon}@4x.png`}
                  alt="weather icon"
                  className="w-40 h-40 drop-shadow-2xl"
                  onError={(e) => {
                    e.currentTarget.src = `https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`;
                  }}
                />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-4">
              <div className="flex items-center gap-2 text-slate-200/70">
                <Wind size={16} className="text-indigo-300" />
                <span className="text-xs uppercase tracking-wider">Wind</span>
              </div>
              <div className="mt-2 text-xl font-bold text-white">{current.wind.speed} m/s</div>
              <div className="mt-1 text-xs text-slate-200/60">
                {windArrow} {windDir} {windDeg ?? '—'}°
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-4">
              <div className="flex items-center gap-2 text-slate-200/70">
                <Droplets size={16} className="text-cyan-300" />
                <span className="text-xs uppercase tracking-wider">Humidity</span>
              </div>
              <div className="mt-2 text-xl font-bold text-white">{current.main.humidity}%</div>
              <div className="mt-1 text-xs text-slate-200/60">Comfort level</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-4">
              <div className="flex items-center gap-2 text-slate-200/70">
                <Cloud size={16} className="text-slate-200/70" />
                <span className="text-xs uppercase tracking-wider">Clouds</span>
              </div>
              <div className="mt-2 text-xl font-bold text-white">{current.clouds.all}%</div>
              <div className="mt-1 text-xs text-slate-200/60">Coverage</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-4">
              <div className="flex items-center gap-2 text-slate-200/70">
                <Sun size={16} className="text-amber-300" />
                <span className="text-xs uppercase tracking-wider">Pressure</span>
              </div>
              <div className="mt-2 text-xl font-bold text-white">{current.main.pressure} hPa</div>
              <div className="mt-1 text-xs text-slate-200/60">Sea level</div>
            </div>
          </div>
        </div>
      </div>

      {/* Forecast */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-6 sm:p-7 shadow-xl shadow-black/25">
        <h3 className="text-lg sm:text-xl font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <Calendar size={18} className="text-indigo-300" /> 5-Day Forecast
        </h3>

        {/* mini temp chart */}
        <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-semibold text-slate-100">Temperature trend</div>
            <div className="text-xs text-slate-200/60">
              min <span className="text-slate-100/80 font-semibold">{sparkMin}</span> · max{' '}
              <span className="text-slate-100/80 font-semibold">{sparkMax}</span>
            </div>
          </div>

          <div className="relative">
            <svg
              width="100%"
              viewBox="0 0 240 64"
              className="block"
              aria-label="Temperature chart"
              role="img"
            >
              {/* background line */}
              <path
                d={sparkD}
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* points */}
              {sparkPoints.map((p, idx) => (
                <g key={idx}>
                  <circle cx={p.x} cy={p.y} r="3.5" fill="rgba(255,255,255,0.75)" />
                  <circle cx={p.x} cy={p.y} r="7" fill="rgba(255,255,255,0.10)" />
                </g>
              ))}
            </svg>

            {/* labels under */}
            <div className="mt-2 grid grid-cols-5 text-[11px] text-slate-200/60">
              {dailyForecast.map((day: any) => (
                <div key={day.dt} className="text-center">
                  {new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {dailyForecast.map((day: any) => {
            const popPct = getPopPercent(day);
            const precipMM = getPrecipMM(day);

            return (
              <div
                key={day.dt}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] ring-1 ring-white/10 p-4 transition-all duration-200 hover:bg-white/[0.05] hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-200/60 text-xs">
                    {formatDateForForecast(day.dt)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200/70">
                    <Umbrella size={12} />
                    {popPct}%
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <img
                    src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`}
                    alt="icon"
                    className="w-12 h-12 drop-shadow"
                    loading="lazy"
                  />
                  <div className="text-right">
                    <div className="text-2xl font-extrabold tracking-tight text-white">
                      {displayTemp(day.main.temp, unit)}
                    </div>
                    <div className="text-[11px] text-slate-200/55 capitalize">
                      {day.weather[0].main}
                    </div>
                  </div>
                </div>

                {/* POP bar */}
                <div className="mt-4">
                  <div className="h-2 w-full rounded-full bg-white/5 border border-white/10 overflow-hidden">
                    <div
                      className="h-full bg-white/20"
                      style={{ width: `${popPct}%` }}
                      aria-label={`POP ${popPct}%`}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-200/60">
                    <span>Opady</span>
                    <span className="font-semibold text-slate-100/80">{precipMM.toFixed(1)} mm</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
