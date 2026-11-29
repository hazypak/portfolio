/** macOS-style window: traffic lights, a centred title and an optional accessory on the right. */
import type { ReactNode } from "react";

interface MacWindowProps {
  title: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Shown at the right edge of the title bar. */
  accessory?: ReactNode;
}

export function MacWindow({
  title,
  children,
  className = "",
  bodyClassName = "",
  accessory,
}: MacWindowProps) {
  return (
    <div className={`mac-window ${className}`}>
      <div className="mac-titlebar">
        <div aria-hidden="true" className="traffic-lights">
          <span />
          <span />
          <span />
        </div>
        <p className="mac-titlebar__title">{title}</p>
        {accessory ? <div className="ml-auto">{accessory}</div> : null}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
