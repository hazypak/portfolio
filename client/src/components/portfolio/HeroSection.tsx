/**
 * Hero: the name set large in the serif over a faint dot grid, a stats row
 * from the data, and the About window with Bit, the pixel mascot, on top.
 */
import { ArrowDownRight, ArrowUpRight, Check, Copy } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Bit } from "@/components/portfolio/Bit";
import { BrandMark } from "@/components/portfolio/BrandMark";
import { MacWindow } from "@/components/portfolio/MacWindow";
import {
  certificates,
  claudeBadges,
  engagements,
  liveProjects,
  profile,
  projectCount,
  specSheet,
} from "@/data/portfolio";
import { useCopyEmail } from "@/hooks/useCopyEmail";

const ease = [0.22, 1, 0.36, 1] as const;

/** Counted from the data, so they stay true as entries change. */
const stats = [
  { value: liveProjects.length, label: "Live sites" },
  {
    value: certificates.length + claudeBadges.length,
    label: "Certificates & badges",
  },
  { value: engagements.length, label: "Businesses I build for" },
] as const;

export function HeroSection() {
  const reduceMotion = useReducedMotion();
  const { copied, copy } = useCopyEmail();
  const enter = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.9, ease },
        };

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pb-20 pt-32 sm:pb-28 sm:pt-40"
      id="top"
    >
      <div aria-hidden="true" className="hero-glow absolute inset-0 -z-10" />
      <div aria-hidden="true" className="hero-grid absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <motion.p className="pill" {...enter(0)}>
          <span aria-hidden="true" className="status-dot" />
          <span>
            {profile.role}
            <span className="hidden sm:inline"> · {profile.location}</span>
          </span>
        </motion.p>

        <motion.h1 className="mt-6 sm:mt-8" id="hero-title" {...enter(0.08)}>
          <span className="display block">
            <span className="block">{profile.firstName}</span>
            <span className="sr-only"> </span>
            <span className="block">{profile.lastName}</span>
          </span>
          <span className="sr-only"> </span>
          <span className="mt-5 block text-[0.8rem] font-medium uppercase tracking-[0.42em] text-mist sm:mt-6 sm:text-[0.9rem]">
            {profile.familyName}
          </span>
        </motion.h1>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:items-start">
          <motion.div className="lg:col-span-6" {...enter(0.2)}>
            <p className="lede max-w-xl text-pretty text-frost/80">
              {profile.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a className="btn btn-primary" href="#work">
                See the work
                <ArrowDownRight aria-hidden="true" size={16} />
              </a>
              <a className="btn btn-ghost" href="#contact">
                Start a project
                <ArrowUpRight aria-hidden="true" size={16} />
              </a>
              <button
                aria-live="polite"
                className="btn btn-ghost"
                onClick={copy}
                type="button"
              >
                {copied ? (
                  <Check aria-hidden="true" size={15} />
                ) : (
                  <Copy aria-hidden="true" size={15} />
                )}
                {copied ? "Email copied" : "Copy email"}
              </button>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 divide-x divide-line border-y border-line py-5">
              {stats.map(stat => (
                <div
                  className="flex flex-col px-4 first:pl-0"
                  key={stat.label}
                >
                  <dt className="mt-2 text-xs leading-snug text-mist sm:text-sm">
                    {stat.label}
                  </dt>
                  <dd className="stat-value order-first">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.aside
            aria-label="About me"
            className="relative mt-20 lg:col-span-5 lg:col-start-8 lg:mt-6"
            {...enter(0.32)}
          >
            <Bit className="absolute -top-[6.05rem] right-6 z-10 sm:right-10" />
            <MacWindow bodyClassName="px-6 pb-6 pt-7" title="About Hazqeel">
              <div className="flex flex-col items-center text-center">
                <BrandMark className="h-14 w-14 text-frost" />
                <p className="mt-4 text-lg font-semibold tracking-[-0.01em]">
                  {profile.firstName} {profile.lastName} {profile.familyName}
                </p>
                <p className="mt-0.5 text-sm text-mist">
                  {projectCount} systems shipped and running
                </p>
              </div>
              <dl className="mt-6 space-y-2.5 text-sm">
                {specSheet.map(row => (
                  <div
                    className="grid grid-cols-[6.5rem_1fr] gap-3"
                    key={row.label}
                  >
                    <dt className="text-right font-medium text-frost">
                      {row.label}
                    </dt>
                    <dd className="text-mist">
                      {row.href ? (
                        <a
                          className="text-link"
                          href={row.href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </MacWindow>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
