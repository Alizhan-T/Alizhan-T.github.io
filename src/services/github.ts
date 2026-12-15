import githubSnapshot from "../data/githubSnapshot.json";
import {
  computeLanguageStats,
  parseProfileReadme,
  rankAndFilterRepos,
  type GitHubRepoRaw,
  type GitHubUserRaw,
  type LanguageStat,
  type ParsedReadme,
  type PortfolioProject,
} from "./githubParser";

export const GITHUB_USERNAME = "Alizhan-T";

export const CONTACT_LINKS = {
  github: `https://github.com/${GITHUB_USERNAME}`,
  telegram: "https://t.me/alizhnn",
  linkedin: "https://www.linkedin.com/in/alizhkamn",
  email: "a.toleuxan06@mail.ru",
} as const;

export interface GitHubPortfolioData {
  source: "live" | "cache" | "fallback";
  fetchedAt: number;
  profile: {
    login: string;
    name: string;
    avatarUrl: string | null;
    bio: string;
    location: string;
    education: string;
    publicRepos: number;
    followers: number;
    following: number;
    totalStars: number;
    profileUrl: string;
  };
  readme: ParsedReadme;
  languages: LanguageStat[];
  projects: PortfolioProject[];
}

const CACHE_KEY = "m5_f90_github_cache_v4";
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

/**
 * Real GitHub data saved at build time by scripts/snapshot-github.mjs.
 * Shown instantly on load and whenever the live API is rate-limited or offline,
 * so visitors never see invented numbers or links to repositories that don't exist.
 */
const SNAPSHOT = githubSnapshot as unknown as {
  fetchedAt: string;
  user: GitHubUserRaw;
  repos: GitHubRepoRaw[];
  readme: string;
};

// Text used only when the profile README doesn't provide a section
const README_DEFAULTS: ParsedReadme = {
  headline: "Alizhan Toleukhan — iOS & Full-Stack Engineer",
  summary:
    "Software Engineering student at Astana IT University. Building native iOS apps in SwiftUI, full-stack web tools, and Python/FastAPI computer vision pipelines.",
  highlights: [
    "Native iOS engineering (SwiftUI, MVVM, Core Data, MapKit, AVPlayer)",
    "Full-stack web (TypeScript, React, Node.js, Express, MongoDB)",
    "Computer vision pipelines (YOLOv8, FastAPI)",
    "Clean architecture, tests, and products that ship",
  ],
  skills: [
    "Swift",
    "SwiftUI",
    "TypeScript",
    "React",
    "Node.js",
    "Python",
    "FastAPI",
    "YOLOv8",
    "MongoDB",
    "Docker",
  ],
  education: "Astana IT University · B.Sc. Software Engineering",
};

function buildPortfolioData(
  user: GitHubUserRaw,
  repos: GitHubRepoRaw[],
  readmeMd: string,
  source: GitHubPortfolioData["source"],
  fetchedAt: number,
): GitHubPortfolioData {
  const parsedReadme = parseProfileReadme(readmeMd);
  const projects = rankAndFilterRepos(repos, GITHUB_USERNAME);
  const languages = computeLanguageStats(repos);
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

  return {
    source,
    fetchedAt,
    profile: {
      login: user.login || GITHUB_USERNAME,
      name: user.name?.trim() || "Alizhan Toleukhan",
      avatarUrl: user.avatar_url || null,
      bio: user.bio?.trim() || parsedReadme.summary || README_DEFAULTS.summary || "",
      location: user.location?.trim() || "Astana, Kazakhstan",
      education:
        parsedReadme.education ||
        user.company?.trim() ||
        README_DEFAULTS.education ||
        "",
      publicRepos: user.public_repos ?? projects.length,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      totalStars,
      profileUrl: user.html_url || CONTACT_LINKS.github,
    },
    readme: {
      headline: parsedReadme.headline || README_DEFAULTS.headline,
      summary: parsedReadme.summary || user.bio?.trim() || README_DEFAULTS.summary,
      highlights:
        parsedReadme.highlights.length > 0
          ? parsedReadme.highlights
          : README_DEFAULTS.highlights,
      skills:
        parsedReadme.skills.length >= 4 ? parsedReadme.skills : README_DEFAULTS.skills,
      education: parsedReadme.education || README_DEFAULTS.education,
    },
    languages,
    projects,
  };
}

export function createFallbackPortfolioData(): GitHubPortfolioData {
  return buildPortfolioData(
    SNAPSHOT.user,
    SNAPSHOT.repos,
    SNAPSHOT.readme,
    "fallback",
    Date.parse(SNAPSHOT.fetchedAt) || Date.now(),
  );
}

function readCache(): GitHubPortfolioData | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GitHubPortfolioData;
    if (!parsed || typeof parsed.fetchedAt !== "number") return null;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return { ...parsed, source: "cache" };
  } catch {
    return null;
  }
}

function writeCache(data: GitHubPortfolioData) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

async function fetchProfileReadme(): Promise<string> {
  const branches = ["main", "master"];
  for (const branch of branches) {
    try {
      const res = await fetch(
        `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${GITHUB_USERNAME}/${branch}/README.md`,
        { signal: AbortSignal.timeout(4500) },
      );
      if (res.ok) {
        return await res.text();
      }
    } catch {
      // Try next branch
    }
  }
  return "";
}

/**
 * Fetches live GitHub profile, README.md, and repositories for Alizhan-T
 * with localStorage caching and seamless fallback on API rate-limit or offline.
 */
export async function loadGitHubPortfolio(): Promise<GitHubPortfolioData> {
  const cached = readCache();
  if (cached) return cached;

  const fallback = createFallbackPortfolioData();

  try {
    const [userRes, reposRes, readmeMd] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(5000),
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
        {
          headers: { Accept: "application/vnd.github+json" },
          signal: AbortSignal.timeout(5000),
        },
      ),
      fetchProfileReadme(),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return fallback;
    }

    const user = (await userRes.json()) as GitHubUserRaw;
    const repos = (await reposRes.json()) as GitHubRepoRaw[];
    const result = buildPortfolioData(user, repos, readmeMd, "live", Date.now());

    writeCache(result);
    return result;
  } catch {
    return fallback;
  }
}
