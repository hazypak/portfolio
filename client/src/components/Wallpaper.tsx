/**
 * The desktop wallpaper: the arches of the brand mark, nested like cut paper,
 * under a wide dot grid. Static SVG coloured by theme tokens.
 */
const RADII = [820, 690, 565, 445, 330, 220, 120] as const;
const CX = 1010;
const SPRING = 800;

const arch = (r: number) =>
  `M${CX - r} 1000V${SPRING}a${r} ${r} 0 0 1 ${2 * r} 0V1000Z`;

export function Wallpaper({ id }: { id: string }) {
  return (
    <div aria-hidden="true" className="wallpaper">
      <svg preserveAspectRatio="xMaxYMax slice" viewBox="0 0 1440 900">
        <defs>
          {RADII.map((r, i) => (
            <radialGradient
              cx={CX}
              cy={SPRING}
              gradientUnits="userSpaceOnUse"
              id={`${id}-${r}`}
              key={r}
              r={r}
            >
              {/* Darkest just outside the next arch, as if it casts a shadow. */}
              <stop
                offset={(RADII[i + 1] ?? 0) / r}
                stopColor={`var(--arch-${i}-in)`}
              />
              <stop
                offset={((RADII[i + 1] ?? 0) + 0.7 * (r - (RADII[i + 1] ?? 0))) / r}
                stopColor={`var(--arch-${i}-out)`}
              />
            </radialGradient>
          ))}
        </defs>
        {RADII.map(r => (
          <path className="wallpaper__arch" d={arch(r)} fill={`url(#${id}-${r})`} key={r} />
        ))}
      </svg>
      <div className="wallpaper__dots" />
    </div>
  );
}
