import { useDispatch, useSelector } from 'react-redux';
import { type RootState } from '../store';
import { setUnit } from '../store/unitsSlice';
import { type TemperatureUnit } from '../types/weather';

const labelFor = (u: TemperatureUnit) => (u === 'celsius' ? '°C' : u === 'fahrenheit' ? '°F' : 'K');

export default function UnitSelector() {
  const dispatch = useDispatch();
  const currentUnit = useSelector((state: RootState) => state.settings.unit);
  const units: TemperatureUnit[] = ['celsius', 'fahrenheit', 'kelvin'];

  return (
    <div
      className="relative inline-flex items-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10 border border-white/10 p-1 backdrop-blur-xl shadow-lg shadow-black/30"
      aria-label="Temperature unit selector"
      role="tablist"
    >
      {units.map((u) => {
        const active = currentUnit === u;

        return (
          <button
            key={u}
            type="button"
            onClick={() => dispatch(setUnit(u))}
            role="tab"
            aria-selected={active}
            className={[
              'relative px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25',
              active
                ? 'bg-white text-slate-950 shadow-md shadow-black/25'
                : 'text-slate-200/70 hover:text-white hover:bg-white/10',
            ].join(' ')}
          >
            {labelFor(u)}
          </button>
        );
      })}
    </div>
  );
}
