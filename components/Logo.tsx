import { useId } from "react";

/**
 * Bijoux wordmark: heavy lowercase, white face with a red outline, extruded with diagonal
 * orange/yellow stripes (the 70s shop-sign genre). Letters are Fraunces Black, already loaded
 * by the layout, so the mark is ours and not a traced lettering. The viewBox hugs the drawing (ink x≈10–338,
 * y≈14–153 with the j's tail), so centring the box centres the word and nothing is clipped.
 * avoid-ai-design-ignore-file: T2 (Fraunces Black only in the wordmark, chosen with Simone 2026-11-30; UI type is Newsreader + Archivo)
 */
export function Logo({ width = 160, className }: { width?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const depth = 13;
  const at = (i: number) => ({ x: 14 + (depth - i) * 0.8, y: 108 + depth - i });
  return (
    <svg viewBox="0 8 350 150" width={width} height={(width * 150) / 350} role="img" aria-label="Bijoux" className={className}>
      <defs>
        <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
          <rect width="10" height="10" fill="#ffd23f" />
          <rect width="5" height="10" fill="#f78b43" />
        </pattern>
      </defs>
      <g
        letterSpacing="-3"
        // in style, not attributes: var() is not resolved in SVG presentation attributes everywhere
        style={{ fontFamily: "var(--font-fraunces), Georgia, serif", fontSize: 120, fontWeight: 900, fontVariationSettings: "'SOFT' 100, 'WONK' 1, 'opsz' 144" }}
        aria-hidden="true"
      >
        {Array.from({ length: depth + 1 }, (_, i) => (
          <text key={`r${i}`} {...at(i)} fill="#b3121b" stroke="#b3121b" strokeWidth="6" strokeLinejoin="round">
            bijoux
          </text>
        ))}
        {Array.from({ length: depth }, (_, i) => (
          <text key={`s${i}`} {...at(i)} fill={`url(#${id})`}>
            bijoux
          </text>
        ))}
        <text x="14" y="108" fill="#fff" stroke="#b3121b" strokeWidth="3.2" strokeLinejoin="round" paintOrder="stroke">
          bijoux
        </text>
      </g>
    </svg>
  );
}
