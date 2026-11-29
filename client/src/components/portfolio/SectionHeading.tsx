import type { ReactNode } from "react";
import { Reveal } from "@/components/portfolio/Reveal";

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  children,
}: SectionHeadingProps) {
  return (
    <Reveal className="mb-10 max-w-3xl lg:mb-14">
      <p className="pill">
        {eyebrow}
      </p>
      <h2 className="section-title mt-5 text-balance" id={id}>
        {title}
      </h2>
      {children ? (
        <div className="lede mt-4 max-w-2xl text-pretty">{children}</div>
      ) : null}
    </Reveal>
  );
}
