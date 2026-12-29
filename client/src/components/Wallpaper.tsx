import { CRESTS } from "@/lib/waves";

/**
 * The desktop wallpaper: silk waves rising to the right, under a wide dot
 * grid. SVG coloured by theme tokens, so it is sharp at any size.
 * On the first screen the waves ring when pressed (see lib/waves.ts).
 */
export function Wallpaper({ id }: { id: string }) {
  return (
    <div aria-hidden="true" className="wallpaper">
      <svg preserveAspectRatio="xMaxYMax slice" viewBox="0 0 1440 900">
        <defs>
          {CRESTS.map((_, i) => (
            // Light along the crest, darker where the next wave covers it.
            <linearGradient
              gradientUnits="userSpaceOnUse"
              id={`${id}-${i}`}
              key={i}
              x1={760 + i * 70}
              x2={960 + i * 76}
              y1={300 + i * 76}
              y2={560 + i * 72}
            >
              <stop stopColor={`var(--wave-${i})`} />
              <stop offset="1" stopColor={`var(--wave-${i}-low)`} />
            </linearGradient>
          ))}
        </defs>
        {CRESTS.map((crest, i) => (
          <path
            className="wallpaper__wave"
            d={`${crest}V960H0Z`}
            fill={`url(#${id}-${i})`}
            key={i}
          />
        ))}
      </svg>
      <div className="wallpaper__dots" />
    </div>
  );
}
