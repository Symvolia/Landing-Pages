export type ProjectType = "concept" | "client" | "personal" | "product";

/** How the portfolio is organised: live sites first, then industry concepts, then audio software. */
export const projectGroups = ["live", "concept", "software"] as const;
export type ProjectGroup = (typeof projectGroups)[number];

export const projects = [
  {
    id: "blackmoth",
    group: "live",
    category: "creative",
    type: "personal",
    title: "Black Moth Audio",
    href: "https://blackmothaudio.com",
    image: "/work/blackmoth.jpg",
    tech: ["HTML/CSS/JS", "Web Audio", "Paddle", "Vercel"],
  },
  {
    id: "symvolia",
    group: "live",
    category: "creative",
    type: "personal",
    title: "Symvolia",
    href: "https://symvolia.xyz",
    image: "/work/symvolia.jpg",
    tech: ["HTML/CSS/JS", "Three.js", "GSAP", "Web Audio"],
  },
  {
    id: "velvet",
    group: "concept",
    category: "restaurant",
    type: "concept",
    title: "The Velvet Table",
    href: "https://the-velvet-table-symvolia.vercel.app/en",
    image: "/work/velvet.jpg",
    tech: ["Next.js", "GSAP", "Tailwind"],
  },
  {
    id: "hotel",
    group: "concept",
    category: "hospitality",
    type: "concept",
    title: "Hotel Bellavista",
    href: "https://hotel-bellavista-umber.vercel.app/",
    image: "/work/hotel.jpg",
    tech: ["React", "GSAP", "Tailwind", "Vite"],
  },
  {
    id: "studio",
    group: "concept",
    category: "legal",
    type: "concept",
    title: "Studio Legale Rossi",
    href: "https://studio-legale-rossi-taupe.vercel.app/",
    image: "/work/studio.jpg",
    tech: ["React", "Vite"],
  },
  {
    id: "gym",
    group: "concept",
    category: "fitness",
    type: "concept",
    title: "InShape Gym",
    href: "https://inshape-gym-ruddy.vercel.app/",
    image: "/work/gym.jpg",
    tech: ["React", "Tailwind", "Vite"],
  },
  {
    id: "synth",
    group: "software",
    category: "plugin",
    type: "product",
    title: "Into the Void",
    href: "https://blackmothaudio.com/into-the-void",
    image: "/work/itv.jpg",
    tech: ["C++20", "JUCE", "WebAssembly", "VST3 · AU · CLAP"],
  },
  {
    id: "perseid",
    group: "software",
    category: "plugin",
    type: "product",
    title: "Perseid",
    href: "https://blackmothaudio.com/#perseid",
    image: "/work/perseid.jpg",
    tech: ["Granular", "MPE", "Binaural · Ambisonics", "VST3 · AU · CLAP"],
  },
  {
    id: "urania",
    group: "software",
    category: "plugin",
    type: "product",
    title: "Urania",
    href: "https://blackmothaudio.com/urania",
    image: "/work/urania.jpg",
    tech: ["Granular", "Binaural", "VST3 · AU · CLAP"],
  },
  {
    id: "lunar",
    group: "software",
    category: "plugin",
    type: "product",
    title: "Lunar",
    href: "https://blackmothaudio.com/lunar",
    image: "/work/lunar.jpg",
    tech: ["C++20", "JUCE", "Binaural · Ambisonics", "VST3 · AU · CLAP"],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  group: ProjectGroup;
  category: string;
  type: ProjectType;
  title: string;
  href: string;
  image: string;
  tech: readonly string[];
}>;

export type ProjectId = (typeof projects)[number]["id"];
export type ProjectCategory = (typeof projects)[number]["category"];

/** Projects with a written case study (the plug-ins link to their product pages instead). */
const withoutCaseStudy: ReadonlySet<string> = new Set(["perseid", "urania", "lunar"]);
export function hasCaseStudy(id: string) {
  return !withoutCaseStudy.has(id);
}
