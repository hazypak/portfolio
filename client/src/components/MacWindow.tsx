/** macOS-style window: traffic lights, a centred title, an optional right side. */
import type { ReactNode } from "react";

interface MacWindowProps {
  title: ReactNode;
  children: ReactNode;
  className?: string;
  accessory?: ReactNode;
}

export function TrafficLights() {
  return (
    <span aria-hidden="true" className="lights">
      <span />
      <span />
      <span />
    </span>
  );
}

export function MacWindow({
  title,
  children,
  className = "",
  accessory,
}: MacWindowProps) {
  return (
    <div className={`window ${className}`}>
      <div className="window__bar">
        <TrafficLights />
        <p className="window__title">{title}</p>
        {accessory ? <div className="window__accessory">{accessory}</div> : null}
      </div>
      {children}
    </div>
  );
}
