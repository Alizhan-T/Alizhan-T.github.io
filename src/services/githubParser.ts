export interface GitHubUserRaw {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  created_at: string;
}

export interface GitHubRepoRaw {
  id: number;
  name: string;
  full_name?: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived?: boolean;
  size: number;
  topics?: string[];
  updated_at: string;
  pushed_at?: string;
}

export interface ParsedReadme {
  headline: string | null;
  summary: string | null;
  highlights: string[];
  skills: string[];
  education: string | null;
}

export interface LanguageStat {
  language: string;
  count: number;
  percent: number;
}

export type ProjectDiscipline = "Apple & Native" | "AI & Systems" | "Full-Stack Web";

export interface PortfolioProject {
  id: string;
  name: string;
  displayName: string;
  description: string;
  category: ProjectDiscipline;
  language: string;
  stars: number;
  forks: number;
  tags: string[];
  repoUrl: string;
  demoUrl: string | null;
  updatedAt: string;
  featured: boolean;
  priorityScore: number;
}

const SKIP_REPO_NAMES = new Set([
  "alizhan-t",
  "alizhan-t.github.io",
  "m5-showroom",
]);

const FEATURED_PATTERNS: ReadonlyArray<{
  match: RegExp;
  boost: number;
  featured: boolean;
  displayName?: string;
  category: ProjectDiscipline;
  fallbackDesc: string;
  extraTags: string[];
}> = [
  {
    match: /^mind-os$/i,
    boost: 220,
    featured: true,
    displayName: "mind-os",
    category: "Full-Stack Web",
    fallbackDesc:
      "Local-first Markdown workspace & orbital knowledge graph for projects and next steps across macOS, Windows, Linux, and Web.",
    extraTags: ["Local-First", "Electron", "Orbital Graph", "GitHub Sync", "Markdown"],
  },
  {
    match: /^firewatch-ai$/i,
    boost: 185,
    featured: true,
    displayName: "FireWatch-AI",
    category: "AI & Systems",
    fallbackDesc:
      "Native iOS 17+ Kazakhstan camera map & live HLS viewer with optional on-device Core ML and FastAPI + YOLOv8n fire/smoke detection.",
    extraTags: ["SwiftUI", "MapKit", "AVPlayer", "FastAPI", "YOLOv8"],
  },
  {
    match: /^alisnow$/i,
    boost: 165,
    featured: true,
    displayName: "AliSnow",
    category: "Apple & Native",
    fallbackDesc:
      "Native macOS 14+ Metal & SwiftUI desktop weather overlay with 7 GPU-accelerated modes, window snow physics, and cursor carving.",
    extraTags: ["Swift", "Metal", "SwiftUI", "macOS", "GPU Shaders"],
  },
  {
    match: /^crawler$/i,
    boost: 155,
    featured: true,
    displayName: "Arachnid Crawler",
    category: "AI & Systems",
    fallbackDesc:
      "10-language deep research web crawler across 12+ open-web sources with a native macOS SwiftUI wireframe IK spider overlay and live knowledge graph.",
    extraTags: ["Python", "FastAPI", "SwiftUI", "WebSockets", "Knowledge Graph"],
  },
  {
    match: /^kitchenapp$/i,
    boost: 84,
    featured: false,
    category: "Apple & Native",
    fallbackDesc:
      "Offline-first iOS recipe discovery app with SwiftUI, MVVM, Core Data caching, Firebase Auth, and real-time reviews.",
    extraTags: ["SwiftUI", "MVVM", "Core Data", "Firebase"],
  },
  {
    match: /^smartcampus$/i,
    boost: 78,
    featured: false,
    category: "Apple & Native",
    fallbackDesc:
      "Campus access control system in Swift & SwiftUI — polymorphic RBAC domain model with explicit revocations, iOS app, macOS CLI, and Swift Testing.",
    extraTags: ["Swift", "SwiftUI", "RBAC", "Swift Testing"],
  },
  {
    match: /^multiversewiki$/i,
    boost: 74,
    featured: false,
    category: "Apple & Native",
    fallbackDesc:
      "Native iOS Rick & Morty explorer with async/await API client, Core Data offline CRUD, Firebase Auth, and XCTest.",
    extraTags: ["SwiftUI", "Core Data", "MVVM", "XCTest"],
  },
  {
    match: /^weatherapp_aitu$/i,
    boost: 70,
    featured: false,
    category: "Apple & Native",
    fallbackDesc:
      "Native iOS SwiftUI MVVM weather app powered by Open-Meteo with 7-day WMO forecasts, offline snapshot caching, and Swift Testing.",
    extraTags: ["SwiftUI", "Open-Meteo", "MVVM", "Swift Testing"],
  },
  {
    match: /^alizhmarket$/i,
    boost: 68,
    featured: false,
    category: "Full-Stack Web",
    fallbackDesc:
      "Full-stack farmer-to-buyer marketplace with JWT RBAC auth, inventory CRUD, cart, and order workflow.",
    extraTags: ["Node.js", "Express", "MongoDB", "JWT"],
  },
  {
    match: /^city-dashboard$/i,
    boost: 64,
    featured: false,
    category: "Full-Stack Web",
    fallbackDesc:
      "Interactive city explorer combining 2GIS + Nominatim geocoding, Leaflet maps, Wikipedia insights, and live currency exchange rates.",
    extraTags: ["Node.js", "Express", "Leaflet", "REST API"],
  },
  {
    match: /^numerical-methods-python$/i,
    boost: 62,
    featured: false,
    category: "AI & Systems",
    fallbackDesc:
      "Modular Python scientific toolkit for curve fitting, interpolation, RK4 ODE solvers, and SIR epidemic modeling.",
    extraTags: ["Python", "NumPy", "SciPy", "Matplotlib"],
  },
  {
    match: /^crud-blog-api$/i,
    boost: 58,
    featured: false,
    category: "Full-Stack Web",
    fallbackDesc:
      "Hardened RESTful Blog CRUD API built with Node.js, Express 5, and MongoDB featuring ReDoS-safe search and node:test coverage.",
    extraTags: ["Node.js", "Express 5", "MongoDB", "node:test"],
  },
];

function stripMarkdown(input: string): string {
  return input
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[`*_~#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseProfileReadme(markdown: string): ParsedReadme {
  if (!markdown || !markdown.trim()) {
    return { headline: null, summary: null, highlights: [], skills: [], education: null };
  }

  const lines = markdown.split(/\r?\n/);
  let headline: string | null = null;
  let summary: string | null = null;
  let education: string | null = null;
  const highlights: string[] = [];
  const skillSet = new Set<string>();

  const knownSkills = [
    "Swift",
    "SwiftUI",
    "Metal",
    "TypeScript",
    "React",
    "Node.js",
    "Python",
    "FastAPI",
    "YOLOv8",
    "MongoDB",
    "Firebase",
    "Docker",
    "Flutter",
  ];

  for (const skill of knownSkills) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${escaped}\\b`, "i").test(markdown)) {
      skillSet.add(skill);
    }
  }

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (/^(\[!\[|!\[|<img|<p|<div|<a |<!--|---)/i.test(trimmed)) continue;

    if (!headline && /^#{1,2}\s+/.test(trimmed)) {
      const cleaned = stripMarkdown(trimmed);
      if (cleaned.length >= 4 && cleaned.length <= 120) headline = cleaned;
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const cleaned = stripMarkdown(trimmed.replace(/^[-*•]\s+/, ""));
      if (cleaned.length >= 10 && cleaned.length <= 180) {
        if (!education && /university|aitu|astana it|b\.sc|degree/i.test(cleaned)) {
          education = cleaned;
        }
        if (highlights.length < 5) highlights.push(cleaned);
      }
      continue;
    }

    if (!summary && !trimmed.startsWith("#")) {
      const cleaned = stripMarkdown(trimmed);
      if (cleaned.length >= 24 && cleaned.length <= 280) {
        summary = cleaned;
      }
    }
  }

  return { headline, summary, highlights, skills: Array.from(skillSet), education };
}

function inferCategory(repo: GitHubRepoRaw): ProjectDiscipline {
  const hay = `${repo.name} ${repo.description ?? ""} ${(repo.topics ?? []).join(" ")} ${repo.language ?? ""}`.toLowerCase();
  if (/\b(yolo|yolov8|ai|ml|computer.?vision|fastapi|pytorch|crawler|deep-research|numerical|scipy|numpy)\b/.test(hay)) {
    return "AI & Systems";
  }
  if (/\b(swift|swiftui|ios|macos|metal|xcode|appkit|iphone)\b/.test(hay)) {
    return "Apple & Native";
  }
  return "Full-Stack Web";
}

export function rankAndFilterRepos(
  repos: ReadonlyArray<GitHubRepoRaw>,
  username = "Alizhan-T",
): PortfolioProject[] {
  const lowerUser = username.toLowerCase();

  const filtered = repos.filter((r) => {
    const lowerName = r.name.toLowerCase();
    if (
      lowerName === lowerUser ||
      lowerName === `${lowerUser}.github.io` ||
      SKIP_REPO_NAMES.has(lowerName)
    ) {
      return false;
    }
    if (r.fork && r.stargazers_count === 0 && !r.description) return false;
    if (r.size === 0 && !r.description) return false;
    if (r.size <= 5 && !r.description && !r.language && r.stargazers_count === 0) return false;
    if (r.archived) return false;
    return true;
  });

  const mapped: PortfolioProject[] = filtered.map((repo) => {
    const matched = FEATURED_PATTERNS.find((p) => p.match.test(repo.name));
    const category = matched ? matched.category : inferCategory(repo);

    const tagSet = new Set<string>();
    if (matched) {
      for (const t of matched.extraTags) tagSet.add(t);
    }
    if (repo.language) tagSet.add(repo.language);
    if (repo.topics) {
      for (const t of repo.topics.slice(0, 4)) tagSet.add(t);
    }

    const updatedRef = repo.pushed_at || repo.updated_at;
    const recencyBonus = Math.max(
      0,
      16 -
        Math.floor(
          (Date.now() - new Date(updatedRef).getTime()) / (1000 * 60 * 60 * 24 * 60),
        ),
    );
    const priorityScore =
      (matched ? matched.boost : 0) +
      repo.stargazers_count * 6 +
      repo.forks_count * 3 +
      (repo.description ? 5 : 0) +
      recencyBonus;

    return {
      id: `${repo.id}-${repo.name}`,
      name: repo.name,
      displayName: matched?.displayName ?? repo.name,
      description:
        repo.description?.trim() ||
        matched?.fallbackDesc ||
        `Engineering project built with ${repo.language ?? "a modern stack"} in ${repo.name}.`,
      category,
      language: repo.language ?? "Multi-Stack",
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      tags: Array.from(tagSet).slice(0, 5),
      repoUrl: repo.html_url,
      demoUrl:
        repo.homepage && repo.homepage.trim().startsWith("http")
          ? repo.homepage.trim()
          : null,
      updatedAt: updatedRef,
      featured: Boolean(matched?.featured),
      priorityScore,
    };
  });

  return mapped.sort((a, b) => b.priorityScore - a.priorityScore);
}

export function computeLanguageStats(
  repos: ReadonlyArray<GitHubRepoRaw>,
  limit = 6,
): LanguageStat[] {
  const counts = new Map<string, number>();
  let total = 0;

  for (const r of repos) {
    if (r.fork || r.archived || !r.language) continue;
    if (SKIP_REPO_NAMES.has(r.name.toLowerCase())) continue;
    counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
    total++;
  }

  if (total === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([language, count]) => ({
      language,
      count,
      percent: Math.round((count / total) * 100),
    }));
}
