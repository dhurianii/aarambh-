import type { GardenTheme } from '../types/aarambh';

interface PlantSVGProps {
  stage: number; // 0..5
  theme: GardenTheme;
  variant?: number; // 0, 1, 2
  droop?: number; // 0..1 (slight rest droop, never dead)
  revived?: boolean;
  size?: number;
  className?: string;
}

const THEME_PALETTES: Record<
  GardenTheme,
  { stem: string; leafA: string; leafB: string; leafC: string; bloom: string; bloomCenter: string; soil: string; glow: string }
> = {
  zen: {
    stem: '#5c6b58',
    leafA: '#6c9274',
    leafB: '#89ae8f',
    leafC: '#4d7057',
    bloom: '#e9c2bc',
    bloomCenter: '#f7e5c6',
    soil: '#8f7d6e',
    glow: 'rgba(233, 194, 188, 0.55)',
  },
  tropical: {
    stem: '#3e6b4f',
    leafA: '#4c8c64',
    leafB: '#6db07e',
    leafC: '#2f6c4a',
    bloom: '#f29f7e',
    bloomCenter: '#fae0a2',
    soil: '#6f5c4e',
    glow: 'rgba(130, 206, 152, 0.5)',
  },
  desert: {
    stem: '#64856d',
    leafA: '#7ea283',
    leafB: '#9bb999',
    leafC: '#587860',
    bloom: '#eab08a',
    bloomCenter: '#fce4b8',
    soil: '#b88c6f',
    glow: 'rgba(244, 196, 140, 0.58)',
  },
  himalayan: {
    stem: '#52606d',
    leafA: '#507d73',
    leafB: '#739f95',
    leafC: '#3c5e5a',
    bloom: '#b8a9dc',
    bloomCenter: '#f0e9ff',
    soil: '#6c6e7f',
    glow: 'rgba(184, 169, 220, 0.58)',
  },
};

export function PlantSVG({
  stage,
  theme,
  variant = 0,
  droop = 0,
  revived = false,
  size = 132,
  className = '',
}: PlantSVGProps) {
  const p = THEME_PALETTES[theme];
  const clampedStage = Math.max(0, Math.min(5, stage));
  const droopDeg = droop * (variant % 2 === 0 ? 11 : -11);
  const animClass = droop > 0.5 ? '' : variant % 2 === 0 ? 'animate-sway' : 'animate-sway-slow';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 150"
      fill="none"
      className={className}
      role="img"
      aria-label={`Plant at growth stage ${clampedStage + 1} of 6`}
    >
      {/* Revival halo glow */}
      {revived && (
        <ellipse
          cx="70"
          cy="78"
          rx="44"
          ry="48"
          fill={p.glow}
          className="animate-revive"
          style={{ filter: 'blur(12px)' }}
        />
      )}

      {/* Subtle soft shadow on ground */}
      <ellipse cx="70" cy="133" rx={24 + clampedStage * 3} ry="6" fill="rgba(36,48,42,0.12)" />

      {/* Soil mound / terracotta pot-base */}
      <path
        d="M38 130 C42 121, 56 118, 70 118 C84 118, 98 121, 102 130 C92 135, 48 135, 38 130 Z"
        fill={p.soil}
        opacity="0.9"
      />

      {/* Plant body with gentle sway & optional rest droop */}
      <g
        className={animClass}
        style={{
          transformOrigin: '70px 124px',
          transform: droop > 0 ? `rotate(${droopDeg}deg)` : undefined,
          transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Stage 0: Quiet seed */}
        {clampedStage === 0 && (
          <g>
            <ellipse cx="70" cy="117" rx="7" ry="5" fill="#d9c6a5" />
            <path d="M68 113 C70 107, 73 108, 74 112" stroke={p.leafB} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {/* Stage 1: Tender sprout */}
        {clampedStage === 1 && (
          <g>
            <path d="M70 121 Q69 108 70 96" stroke={p.stem} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M70 99 C60 95, 56 85, 65 82 C69 86, 70 93, 70 99 Z" fill={p.leafA} />
            <path d="M70 97 C80 93, 84 84, 75 81 C71 85, 70 92, 70 97 Z" fill={p.leafB} />
          </g>
        )}

        {/* Stage 2: Young sapling */}
        {clampedStage === 2 && (
          <g>
            <path d="M70 122 Q67 100 71 76" stroke={p.stem} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M69 102 C54 98, 48 86, 59 83 C65 88, 68 95, 69 102 Z" fill={p.leafC} />
            <path d="M70 96 C84 92, 92 81, 80 78 C75 83, 71 89, 70 96 Z" fill={p.leafA} />
            <path d="M71 78 C62 72, 58 60, 68 58 C72 64, 72 72, 71 78 Z" fill={p.leafB} />
            <path d="M71 78 C80 71, 86 62, 75 59 C72 65, 71 72, 71 78 Z" fill={p.leafA} />
          </g>
        )}

        {/* Stage 3: Leafy plant */}
        {clampedStage === 3 && (
          <g>
            <path d="M70 123 Q66 96 71 60" stroke={p.stem} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M69 102 Q54 92 44 82" stroke={p.stem} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M70 92 Q86 84 95 72" stroke={p.stem} strokeWidth="2.8" strokeLinecap="round" />
            {theme === 'himalayan' ? (
              <g>
                <polygon points="70,42 48,76 92,76" fill={p.leafA} />
                <polygon points="70,58 43,96 97,96" fill={p.leafC} />
                <polygon points="70,75 40,110 100,110" fill={p.leafB} opacity="0.92" />
              </g>
            ) : theme === 'desert' ? (
              <g>
                <path d="M70 120 L70 58" stroke={p.leafA} strokeWidth="16" strokeLinecap="round" />
                <path d="M70 90 Q49 90 49 74 L49 67" stroke={p.leafB} strokeWidth="10" strokeLinecap="round" fill="none" />
                <path d="M70 84 Q91 84 91 68 L91 62" stroke={p.leafC} strokeWidth="10" strokeLinecap="round" fill="none" />
              </g>
            ) : (
              <g>
                <ellipse cx="48" cy="80" rx="15" ry="9" transform="rotate(-24 48 80)" fill={p.leafC} />
                <ellipse cx="92" cy="72" rx="15" ry="9" transform="rotate(22 92 72)" fill={p.leafA} />
                <ellipse cx="55" cy="64" rx="14" ry="8" transform="rotate(-38 55 64)" fill={p.leafA} />
                <ellipse cx="85" cy="56" rx="13" ry="8" transform="rotate(34 85 56)" fill={p.leafB} />
                <ellipse cx="70" cy="50" rx="12" ry="18" fill={p.leafB} />
              </g>
            )}
          </g>
        )}

        {/* Stage 4: Flowering shrub / tree */}
        {clampedStage === 4 && (
          <g>
            <path d="M70 124 Q67 96 70 56" stroke={p.stem} strokeWidth="6" strokeLinecap="round" />
            <path d="M69 98 Q50 86 42 74" stroke={p.stem} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M70 90 Q90 80 98 68" stroke={p.stem} strokeWidth="3.5" strokeLinecap="round" />
            {theme === 'himalayan' ? (
              <g>
                <polygon points="70,26 42,64 98,64" fill={p.leafB} />
                <polygon points="70,46 36,88 104,88" fill={p.leafA} />
                <polygon points="70,66 32,110 108,110" fill={p.leafC} />
              </g>
            ) : (
              <g>
                <circle cx="52" cy="68" r="21" fill={p.leafC} />
                <circle cx="88" cy="64" r="20" fill={p.leafA} />
                <circle cx="70" cy="48" r="24" fill={p.leafB} />
              </g>
            )}
            {/* Soft blossoms */}
            <g>
              <circle cx="54" cy="60" r="6" fill={p.bloom} />
              <circle cx="54" cy="60" r="2.2" fill={p.bloomCenter} />
              <circle cx="84" cy="56" r="5.5" fill={p.bloom} />
              <circle cx="84" cy="56" r="2" fill={p.bloomCenter} />
              <circle cx="70" cy="39" r="6.5" fill={p.bloom} />
              <circle cx="70" cy="39" r="2.4" fill={p.bloomCenter} />
            </g>
          </g>
        )}

        {/* Stage 5: Full radiant canopy */}
        {clampedStage === 5 && (
          <g>
            {/* Ambient canopy glow */}
            <circle cx="70" cy="54" r="40" fill={p.glow} opacity="0.28" />
            {/* Trunk + roots */}
            <path
              d="M64 124 Q67 98 67 60 L73 60 Q73 98 77 124 Z"
              fill={p.stem}
            />
            <path d="M68 92 Q48 80 38 66" stroke={p.stem} strokeWidth="4" strokeLinecap="round" />
            <path d="M72 86 Q92 74 102 60" stroke={p.stem} strokeWidth="4" strokeLinecap="round" />

            {theme === 'himalayan' ? (
              <g>
                <polygon points="70,14 38,54 102,54" fill={p.leafB} />
                <polygon points="70,34 30,80 110,80" fill={p.leafA} />
                <polygon points="70,56 26,108 114,108" fill={p.leafC} />
              </g>
            ) : theme === 'desert' ? (
              <g>
                <path d="M70 120 L70 40" stroke={p.leafA} strokeWidth="20" strokeLinecap="round" />
                <path d="M70 86 Q42 86 42 64 L42 52" stroke={p.leafB} strokeWidth="13" strokeLinecap="round" fill="none" />
                <path d="M70 78 Q98 78 98 56 L98 46" stroke={p.leafC} strokeWidth="13" strokeLinecap="round" fill="none" />
              </g>
            ) : (
              <g>
                <circle cx="42" cy="64" r="24" fill={p.leafC} />
                <circle cx="96" cy="60" r="24" fill={p.leafA} />
                <circle cx="70" cy="42" r="30" fill={p.leafB} />
                <circle cx="56" cy="48" r="18" fill={p.leafA} opacity="0.65" />
                <circle cx="84" cy="48" r="18" fill={p.leafB} opacity="0.8" />
              </g>
            )}

            {/* Full bloom cluster */}
            {[
              [44, 56, 6.2],
              [62, 30, 7.2],
              [82, 34, 6.5],
              [96, 52, 6.2],
              [70, 52, 7.0],
              [52, 70, 5.4],
              [86, 68, 5.4],
            ].map(([cx, cy, r], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r={r} fill={p.bloom} />
                <circle cx={cx} cy={cy} r={r * 0.36} fill={p.bloomCenter} />
              </g>
            ))}

            {/* Gentle sunlit motes */}
            <circle cx="30" cy="36" r="2" fill={p.bloomCenter} opacity="0.85" />
            <circle cx="110" cy="32" r="2.2" fill={p.bloomCenter} opacity="0.8" />
            <circle cx="70" cy="14" r="1.8" fill={p.bloomCenter} opacity="0.9" />
          </g>
        )}
      </g>
    </svg>
  );
}
