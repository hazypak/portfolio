/** An image that shows a grey sweeping placeholder until it has loaded. */
import { useState, type ImgHTMLAttributes } from "react";

export function SkeletonImg({
  className = "",
  onLoad,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);

  return (
    <img
      {...props}
      className={`skel ${className}`}
      data-loaded={loaded || undefined}
      onLoad={event => {
        setLoaded(true);
        onLoad?.(event);
      }}
      ref={el => {
        // Cached images can finish before React attaches onLoad.
        if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
      }}
    />
  );
}
