/**
 * All portfolio copy lives here so content can change without touching layout.
 * Only list URLs that are publicly reachable; leave `href` out for private work.
 * Every certificate and the PBSMUN entry are transcribed from the user's own
 * documents or words; nothing here is inferred.
 */
export interface PortfolioProject {
  id: string;
  title: string;
  /** What kind of system this is. */
  kind: string;
  role: string;
  location?: string;
  summary: string;
  highlights?: readonly string[];
  tags: readonly string[];
  href?: string;
  /** Screenshot in /projects: `<shot>.webp` (1600x1000) and `<shot>-800.webp`. */
  shot?: string;
  /**
   * Height of a full-page picture, `<shot>-tall.webp` (1200 wide) and
   * `<shot>-tall-800.webp`. The window scrolls through it.
   */
  tall?: number;
  /** Short name for the Dock and the window list. */
  short?: string;
}

export interface ProjectGroup {
  id: string;
  /** Anchor target for the section. */
  anchor?: string;
  eyebrow: string;
  title: string;
  description: string;
  projects: readonly PortfolioProject[];
}

export interface SpecRow {
  label: string;
  value: string;
  href?: string;
}

export const profile = {
  firstName: "Muhammad",
  lastName: "Hazqeel",
  familyName: "Abdullah",
  role: "Full-stack developer & AI systems builder",
  location: "United Arab Emirates",
  intro:
    "I build the booking portals, CRMs, web infrastructure and AI systems that businesses run on, and I stay on to keep them running after launch.",
  /** Its own line, so the text above never rewraps when the font arrives. */
  introAlso: "I also make Roblox games and AI videos.",
  github: "https://github.com/hazypak",
} as const;

/**
 * Stored in two parts and joined in the browser, so the address isn't sitting
 * in the HTML for scrapers.
 */
const emailParts = ["muh.hazqeel", "gmail.com"] as const;
export const contactEmail = () => emailParts.join("@");

export const specSheet: readonly SpecRow[] = [
  {
    label: "Maintaining",
    value: "virgolubes.com: SEO, analytics, DNS, hosting",
    href: "https://www.virgolubes.com/",
  },
  { label: "Also making", value: "Roblox games, VFX, game UI, AI videos" },
  { label: "Studying", value: "A-Level Mathematics, Physics, Chemistry" },
  {
    label: "Certified",
    value: "Oracle OCI AI Foundations, 6 Claude Academy badges",
  },
];

/** Live sites: the windows on the desktop and in the Work section. */
export const liveProjects: readonly PortfolioProject[] = [
  {
    id: "shabab-al-khor",
    title: "Shabab Al Khor Mobility Car Wash",
    kind: "Booking portal + CRM",
    role: "Full-stack developer & solutions architect",
    location: "Khorfakkan, UAE",
    summary:
      "An end-to-end appointment system: customers pick a slot, book and pay online, and staff run the day from a custom CRM that updates the schedule in real time.",
    tags: ["Booking flows", "Online payments", "Real-time scheduling", "CRM"],
    href: "https://shababalkhor.vercel.app/",
    shot: "shabab-al-khor",
    short: "Shabab Al Khor",
  },
  {
    id: "virgo-lubes",
    title: "Virgo Lubes",
    kind: "Corporate web & infrastructure",
    role: "Digital infrastructure lead & web developer",
    summary:
      "Built and deployed the corporate site, then took ownership of everything around it: technical Google SEO, custom analytics, domains, DNS records and hosting.",
    tags: ["Technical SEO", "Web analytics", "DNS & domains", "Hosting"],
    href: "https://www.virgolubes.com/",
    shot: "virgo-lubes",
    tall: 4238,
    short: "Virgo Lubes",
  },
  {
    id: "micro-freelance-hub",
    title: "Micro Freelance Hub",
    kind: "Marketplace platform, live as GigBridge",
    role: "Solo full-stack build",
    summary:
      "A full-stack marketplace where students post and pick up small freelance jobs, with proposals, submissions and role-based dashboards. Every table is locked down with Postgres row-level security.",
    tags: ["Next.js", "Supabase", "Postgres RLS", "Auth"],
    href: "https://micro-freelance-hub.vercel.app/",
    shot: "micro-freelance-hub",
    short: "GigBridge",
  },
  {
    id: "chassis-decoder",
    title: "Chassis Decoder",
    kind: "Automotive VIN decoder",
    role: "Design, build & deployment",
    summary:
      "Turns a VIN or chassis number into readable vehicle and build data. Shipped to production with a custom domain, SSL and Search Console indexing.",
    tags: ["VIN decoding", "Automotive data", "Production"],
    href: "https://chassis-decoder.vercel.app/",
    shot: "chassis-decoder",
    short: "Chassis Decoder",
  },
  {
    id: "pixel-planet-healers",
    title: "Pixel Planet Healers",
    kind: "Environmental web game, live as Eco Guardian",
    role: "Game design & development",
    summary:
      "A browser game where players restore a damaged world. Every action feeds back into the environment, so eco-restoration plays as a system rather than a story you read.",
    tags: ["Web game", "Game systems", "Eco-restoration"],
    href: "https://pixel-planet-healers.lovable.app/",
    shot: "pixel-planet-healers",
    short: "Eco Guardian",
  },
];

export const groups: readonly ProjectGroup[] = [
  {
    id: "more-systems",
    anchor: "systems",
    eyebrow: "More systems",
    title: "Infrastructure and automation",
    description:
      "AI agents and pipelines I built and run privately, and the site you're on.",
    projects: [
      {
        id: "developer-lab",
        title: "This portfolio",
        kind: "Vite + React on Vercel",
        role: "Design, engineering & security",
        summary:
          "Pre-rendered to static HTML with a strict content security policy, a self-hosted font, and a rate-limited contact API with server-side validation. The desktop, the terminal and Bit's game are plain React, CSS, SVG and canvas, with no animation or game library.",
        tags: ["React", "Pre-rendered HTML", "Vercel Functions", "CSP"],
        href: "https://hazqeel.vercel.app/",
      },
      {
        id: "agent-networks",
        title: "Autonomous agent networks",
        kind: "Local AI orchestration",
        role: "Builder",
        summary:
          "Local multi-agent workflows that route tasks and call open-weight models through Ollama, turning repetitive operations into unattended runs.",
        tags: ["Ollama", "Multi-agent", "Automation"],
      },
      {
        id: "content-engines",
        title: "Automated content engines",
        kind: "Scheduled cloud pipelines",
        role: "Builder",
        summary:
          "Scheduled cloud pipelines that generate, render and publish short-form video without a manual production step, alongside automated e-commerce order processing.",
        tags: ["Scheduling", "Rendering", "Order automation"],
      },
    ],
  },
];

/** In his own words (29 Dec 2026): Roblox developer, VFX artist, HUD, UI, UX, AI videos. */
export const studio = [
  {
    id: "roblox-games",
    title: "Roblox games",
    text: "I design, build and script games on Roblox.",
  },
  {
    id: "game-ui",
    title: "HUD, UI and UX",
    text: "Health bars, menus and buttons that stay clear while the game keeps moving.",
  },
  {
    id: "vfx",
    title: "Visual effects",
    text: "Bursts, trails and impacts, timed to what is happening on screen.",
  },
  {
    id: "ai-videos",
    title: "AI videos",
    text: "Videos made with AI tools, from the first prompt to the finished cut.",
  },
] as const;

/** As written by the user (29 Nov 2026). */
export const mun = {
  conference: "PBSMUN",
  conferenceFull: "Pace British School Model United Nations",
  date: "November 2026",
  role: "Delegate of the Republic of Croatia",
  committee: "UN Security Council",
  agendas: [
    "Combating and preventing biological threats and strengthening global biosecurity.",
    "The humanitarian and economic effects of sanctions on developing countries, and how to reform them.",
  ],
  work: [
    "Wrote a position paper covering both agendas, submitted on 17 November.",
    "Co-drafted a biosecurity resolution with the delegations of Colombia and South Korea.",
    "Gave the opening statement and General Speakers' List speeches citing treaty articles, including Articles IV, VI, VII and X of the Biological Weapons Convention and Article 41 of the UN Charter.",
    "Prepared researched points of information and follow-ups for the USA, China, France, Somalia and the Netherlands.",
  ],
} as const;

export const credentials = {
  track: "A-Level STEM: Mathematics, Physics, Chemistry",
  goal: "Aiming for a B.Sc. in Artificial Intelligence at MBZUAI (Mohamed bin Zayed University of Artificial Intelligence).",
} as const;

export interface Certificate {
  id: string;
  badge: string;
  title: string;
  note?: string;
  issuer: string;
  /** Name exactly as printed on the certificate. */
  holder: string;
  /** Extra detail rows shown under issuer and holder. */
  details?: readonly (readonly [string, string])[];
  /** ISO dates; omitted when the certificate doesn't print them. */
  issued?: string;
  validUntil?: string;
  credentialId?: string;
  /** Public verification page printed on the certificate. */
  verifyUrl?: string;
  image: string;
  imageSmall: string;
  imageWidth: number;
  imageHeight: number;
  pdf: string;
  downloadName: string;
}

/** Transcribed from the issued certificates in /certificates. Nothing is inferred. */
export const certificates: readonly Certificate[] = [
  {
    id: "oracle-oci-ai-foundations",
    badge: "Oracle Certified Foundations Associate",
    title:
      "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate",
    note: "Earned through Oracle's Race to AI programme.",
    issuer: "Oracle University",
    holder: "Muhammad Hazqeel Abdullah",
    issued: "2025-10-29",
    validUntil: "2027-10-29",
    credentialId: "323400890OCI25AICFA",
    image: "/certificates/oracle-oci-ai-foundations-2025.webp",
    imageSmall: "/certificates/oracle-oci-ai-foundations-2025-900.webp",
    imageWidth: 1800,
    imageHeight: 1265,
    pdf: "/certificates/oracle-oci-ai-foundations-2025.pdf",
    downloadName: "Hazqeel-Oracle-OCI-AI-Foundations-2025.pdf",
  },
  {
    id: "one-million-prompters",
    badge: "Certificate of Completion",
    title: "One Million Prompters",
    note: "Dubai's initiative, launched by His Highness Sheikh Hamdan bin Mohammed bin Rashid Al Maktoum, Crown Prince of Dubai, to train one million people in prompt engineering for AI systems, in line with the Dubai Universal Blueprint for Artificial Intelligence.",
    issuer:
      "Dubai Future Foundation, Dubai Centre for Artificial Intelligence",
    holder: "Muhammad Hazqeel",
    details: [["Focus", "Prompt engineering for AI systems"]],
    image: "/certificates/one-million-prompters.webp",
    imageSmall: "/certificates/one-million-prompters-900.webp",
    imageWidth: 1800,
    imageHeight: 1274,
    pdf: "/certificates/one-million-prompters.pdf",
    downloadName: "Hazqeel-One-Million-Prompters.pdf",
  },
];

function claudeBadge(
  slug: string,
  title: string,
  issued: string,
  verifyId: string
): Certificate {
  return {
    id: `claude-${slug}`,
    badge: "Course completion badge",
    title,
    issuer: "Claude Academy, Anthropic",
    holder: "Muhammad Hazqeel",
    issued,
    verifyUrl: `https://academy.claude.com/verify/${verifyId}`,
    image: `/certificates/${slug}.webp`,
    imageSmall: `/certificates/${slug}-900.webp`,
    imageWidth: 1800,
    imageHeight: 1302,
    pdf: `/certificates/${slug}.pdf`,
    downloadName: `Hazqeel-Claude-Academy-${slug}.pdf`,
  };
}

/** Claude Academy course badges, newest first. */
export const claudeBadges: readonly Certificate[] = [
  claudeBadge(
    "ai-fluency",
    "AI Fluency: Framework and Foundations",
    "2026-11-29",
    "b14919044534f7e6ea7a526976834ab4"
  ),
  claudeBadge(
    "claude-platform-101",
    "Claude Platform 101",
    "2026-11-29",
    "d6c4b436816398a60b9f691b966d6126"
  ),
  claudeBadge(
    "claude-tag",
    "Introduction to Claude Tag",
    "2026-11-29",
    "3a49009a388d1b846d25a7042a930bfd"
  ),
  claudeBadge(
    "claude-code-101",
    "Claude Code 101",
    "2026-11-15",
    "9b324e4d5f72fb2bdef4688b16b890dd"
  ),
  claudeBadge(
    "claude-101",
    "Claude 101",
    "2026-11-15",
    "155b720468ca298f18b7d196d814334d"
  ),
  claudeBadge(
    "claude-cowork",
    "Introduction to Claude Cowork",
    "2026-11-15",
    "8d658e9f118154268898e085dfd701ac"
  ),
];

/** This site's own Lighthouse scores out of 100, measured on the production build; the lower of two runs. */
export const lighthouse = {
  measured: "2026-12-29",
  scores: [
    ["Speed", 98],
    ["Accessibility", 100],
    ["Good practice", 100],
    ["SEO", 100],
  ],
  phoneSpeed: 93,
} as const;

export const projectCount =
  liveProjects.length +
  groups.reduce((total, group) => total + group.projects.length, 0);
