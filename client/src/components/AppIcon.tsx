/**
 * Dock icons. Shabab Al Khor and Virgo Lubes use the icons from their own
 * sites; the rest are drawn here.
 */
import { BrandMark } from "@/components/BrandMark";

const drawn: Record<string, React.ReactNode> = {
  "micro-freelance-hub": (
    <svg viewBox="0 0 48 48">
      <rect fill="#1c5fd1" height="48" width="48" />
      <path
        d="M6 33h36M10 33V15M38 33V15M10 16c5 11 23 11 28 0M17 33v-9.6M24 33v-8.6M31 33v-9.6"
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="2.8"
      />
    </svg>
  ),
  "chassis-decoder": (
    <svg viewBox="0 0 48 48">
      <rect fill="#2a2f3a" height="48" width="48" />
      <path
        d="M12 13v17M16.5 13v17M23 13v17M27 13v17M33 13v17M36.5 13v17"
        stroke="#fff"
        strokeWidth="2.4"
      />
      <path d="M19.8 13v17M30 13v17" stroke="#fff" strokeWidth="1.2" />
      <path
        d="M11 36h26"
        stroke="#7db4ff"
        strokeDasharray="3 2.75"
        strokeWidth="2.6"
      />
    </svg>
  ),
  "pixel-planet-healers": (
    <svg shapeRendering="crispEdges" viewBox="0 0 16 16">
      <rect fill="#0f5a49" height="16" width="16" />
      <path d="M7 7h2v5H7zM4 4h3v1H4zM3 5h4v2H4V6H3zM9 3h4v1H9zM9 4h3v2H9z" fill="#8fe3a4" />
      <path d="M4 12h8v1H4z" fill="#e8fff0" />
    </svg>
  ),
  terminal: (
    <svg viewBox="0 0 48 48">
      <rect fill="#2c2525" height="48" width="48" />
      <path d="M0 0h48v11H0z" fill="#584143" />
      <path
        d="m11 20 7 6.5-7 6.5M23 34h13"
        fill="none"
        stroke="#dab2b3"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.4"
      />
    </svg>
  ),
  game: (
    <svg shapeRendering="crispEdges" viewBox="0 0 16 16">
      <rect fill="#dfcbcb" height="16" width="16" />
      <path d="M0 13h16v3H0z" fill="#8a4c54" />
      <path d="M7 2h2v2H7z" fill="#c09092" />
      <path d="M4 4h8v7H4zM3 6h1v2H3zM12 6h1v2h-1zM5 11h2v1H5zM9 11h2v1H9z" fill="#b35b67" />
      <path d="M5 5h6v4H5z" fill="#1e1112" />
      <path d="M6 6h1v2H6zM9 6h1v2H9z" fill="#f7eef1" />
    </svg>
  ),
  about: (
    <span className="app-icon__mark">
      <BrandMark />
    </span>
  ),
  guestbook: (
    <svg viewBox="0 0 48 48">
      <rect fill="#ffffff" height="48" width="48" />
      <path d="M0 0h48v10H0z" fill="#842237" />
      <path
        d="M9 33c4-13 9-13 8-5s4 6 7-2 6-5 5 1 4 5 10 1"
        fill="none"
        stroke="#191617"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 48 48">
      <rect fill="#efebed" height="48" width="48" />
      <rect
        fill="#fff"
        height="21"
        rx="3"
        stroke="#842237"
        strokeWidth="2.6"
        width="30"
        x="9"
        y="13.5"
      />
      <path
        d="m10.5 16 13.5 10.5L37.5 16"
        fill="none"
        stroke="#842237"
        strokeLinejoin="round"
        strokeWidth="2.6"
      />
    </svg>
  ),
};

const images: Record<string, string> = {
  "shabab-al-khor": "/projects/shabab-al-khor-icon.svg",
  "virgo-lubes": "/projects/virgo-lubes-icon.webp",
};

export function AppIcon({ id }: { id: string }) {
  return (
    <span aria-hidden="true" className="app-icon">
      {images[id] ? (
        <img alt="" height="48" src={images[id]} width="48" />
      ) : (
        drawn[id]
      )}
    </span>
  );
}
