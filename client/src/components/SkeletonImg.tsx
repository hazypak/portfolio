/** An image that shows a grey sweeping placeholder until it has loaded. */
import { useState, type ImgHTMLAttributes } from "react";

export function SkeletonImg({
  className = "",
  alt = "",
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);

  return (
    <span className={`skel ${className}`} data-loaded={loaded || undefined}>
      <img
        {...props}
        alt={alt}
        decoding="async"
        onError={() => setLoaded(true)}
        onLoad={() => setLoaded(true)}
        ref={el => {
          // Cached images can finish before React attaches onLoad.
          if (el?.complete && el.naturalWidth > 0) setLoaded(true);
        }}
      />
    </span>
  );
}
