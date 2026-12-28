import { useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import type { AarambhState, LifeWheelArea } from '../types/aarambh';
import { LIFE_WHEEL_AREAS } from '../types/aarambh';
import { LIFE_AREA_LABELS, t } from '../utils/i18n';

interface LifeWheelViewProps {
  state: AarambhState;
  onSaveRating: (scores: Record<LifeWheelArea, number>) => void;
}

const AREAS: LifeWheelArea[] = LIFE_WHEEL_AREAS;

const LAYER_COLORS = [
  { stroke: '#587f68', fill: '#587f68', opacity: 0.28 }, // Most recent
  { stroke: '#7e739e', fill: '#7e739e', opacity: 0.16 },
  { stroke: '#c48b64', fill: '#c48b64', opacity: 0.12 },
  { stroke: '#8c9ba5', fill: '#8c9ba5', opacity: 0.08 },
];

export function LifeWheelView({ state, onSaveRating }: LifeWheelViewProps) {
  const { language, themeMode } = state.settings;
  const lastFourWeeks = useMemo(
    () => [...state.lifeWheelRatings].sort((a, b) => b.weekKey.localeCompare(a.weekKey)).slice(0, 4),
    [state.lifeWheelRatings]
  );

  const initialScores: Record<LifeWheelArea, number> = lastFourWeeks[0]?.scores ?? {
    health: 6,
    money: 6,
    career: 6,
    relationships: 6,
    learning: 6,
    joy: 6,
  };

  const [draft, setDraft] = useState<Record<LifeWheelArea, number>>(initialScores);

  const chartData = useMemo(() => {
    return AREAS.map((area) => {
      const point: Record<string, string | number> = {
        area: LIFE_AREA_LABELS[area][language],
      };
      lastFourWeeks.forEach((week, idx) => {
        point[`w${idx}`] = week.scores[area];
      });
      if (lastFourWeeks.length === 0) {
        point.w0 = draft[area];
      }
      return point;
    });
  }, [draft, language, lastFourWeeks]);

  const gridStroke = themeMode === 'dark' ? 'rgba(242,240,250,0.12)' : 'rgba(36,48,42,0.1)';
  const labelFill = themeMode === 'dark' ? '#c8cbe4' : '#46544d';

  return (
    <div className="space-y-5 pb-4">
      <div>
        <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
          {t(language, 'Last 4 weeks layered gently', 'Pichle 4 hafton ka balance')}
        </p>
        <p className="text-xs text-[#7b8880] dark:text-[#888eae] mt-0.5">
          {t(
            language,
            'Notice how areas shift over time rather than chasing a perfect 10.',
            'Perfect 10 ke peeche bhagne ki jagah, apna natural balance dekhein.'
          )}
        </p>
      </div>

      {/* Radar Chart */}
      <div className="glass-panel rounded-3xl p-4">
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData} outerRadius="74%">
              <PolarGrid stroke={gridStroke} />
              <PolarAngleAxis
                dataKey="area"
                tick={{ fill: labelFill, fontSize: 11, fontWeight: 500 }}
              />
              <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
              {lastFourWeeks.length === 0 ? (
                <Radar
                  dataKey="w0"
                  stroke={LAYER_COLORS[0].stroke}
                  fill={LAYER_COLORS[0].fill}
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
              ) : (
                [...lastFourWeeks]
                  .map((w, idx) => ({ w, idx }))
                  .reverse()
                  .map(({ w, idx }) => (
                    <Radar
                      key={w.id}
                      name={w.label}
                      dataKey={`w${idx}`}
                      stroke={LAYER_COLORS[idx].stroke}
                      fill={LAYER_COLORS[idx].fill}
                      fillOpacity={LAYER_COLORS[idx].opacity}
                      strokeWidth={idx === 0 ? 2.2 : 1.2}
                    />
                  ))
              )}
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Clean unboxed legend */}
        {lastFourWeeks.length > 0 && (
          <div className="mt-2 pt-3 border-t border-[#24302a]/8 dark:border-white/10 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#59675f] dark:text-[#b9bdd8]">
            {lastFourWeeks.map((w, idx) => (
              <div key={w.id} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: LAYER_COLORS[idx].stroke, opacity: idx === 0 ? 1 : 0.65 }}
                />
                <span>{idx === 0 ? t(language, 'Latest', 'Latest') : w.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weekly 6-Slider Check-in */}
      <div className="glass-panel rounded-3xl p-4 space-y-4">
        <h3 className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Update this week', 'Is hafte ka score update karein')}
        </h3>
        <div className="space-y-3.5">
          {AREAS.map((area) => (
            <div key={area} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#24302a] dark:text-[#f2f0fa]">
                  {LIFE_AREA_LABELS[area][language]}
                </span>
                <span className="tabular-nums text-[#59675f] dark:text-[#b9bdd8]">
                  {draft[area]}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={draft[area]}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, [area]: Number(e.target.value) }))
                }
                className="calm-slider"
                aria-label={`${LIFE_AREA_LABELS[area][language]} rating`}
              />
            </div>
          ))}
        </div>

        <button
          onClick={() => onSaveRating(draft)}
          className="w-full min-h-[48px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium active:scale-[0.98] transition-transform"
        >
          {t(language, 'Save weekly balance', 'Weekly balance save karein')}
        </button>
      </div>
    </div>
  );
}
