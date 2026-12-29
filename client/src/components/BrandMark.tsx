/** An H whose crossbar is one of the wallpaper's waves. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`brand-mark ${className}`} fill="none" viewBox="0 0 128 128">
      <path className="brand-mark__wave" d="M38 72C54 46 74 90 90 58" strokeWidth="15" />
      <path d="M38 32v64M90 32v64" stroke="currentColor" strokeLinecap="round" strokeWidth="20" />
    </svg>
  );
}
