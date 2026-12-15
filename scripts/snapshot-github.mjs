// Saves a real snapshot of the GitHub profile, repositories and profile README
// to src/data/githubSnapshot.json. The site shows this snapshot when the
// GitHub API is unreachable or rate-limited, so visitors always see real numbers.
//
// Run: npm run snapshot  (also runs automatically before `npm run build`).
// Set GITHUB_TOKEN to avoid the 60 requests/hour anonymous limit.
// If the network is unavailable, the existing snapshot is kept and the build continues.
import { readFile, writeFile } from "node:fs/promises";

const USER = "Alizhan-T";
const OUT = new URL("../src/data/githubSnapshot.json", import.meta.url);

const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-snapshot" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function getJson(url) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}

async function getReadme() {
  for (const branch of ["main", "master"]) {
    try {
      const res = await fetch(
        `https://raw.githubusercontent.com/${USER}/${USER}/${branch}/README.md`,
        { signal: AbortSignal.timeout(10000) },
      );
      if (res.ok) return await res.text();
    } catch {
      // try next branch
    }
  }
  return "";
}

const pick = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k] ?? null]));

try {
  const [user, repos, readme] = await Promise.all([
    getJson(`https://api.github.com/users/${USER}`),
    getJson(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`),
    getReadme(),
  ]);

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    user: pick(user, [
      "login", "name", "avatar_url", "bio", "company", "location", "blog",
      "public_repos", "followers", "following", "html_url", "created_at",
    ]),
    repos: repos.map((r) =>
      pick(r, [
        "id", "name", "description", "html_url", "homepage", "language",
        "stargazers_count", "forks_count", "fork", "archived", "size", "topics",
        "updated_at", "pushed_at",
      ]),
    ),
    readme,
  };

  await writeFile(OUT, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`GitHub snapshot saved: ${repos.length} repos, ${user.followers} followers`);
} catch (err) {
  try {
    await readFile(OUT);
    console.warn(`GitHub snapshot not refreshed (${err.message}); keeping the existing one.`);
  } catch {
    console.error(`GitHub snapshot missing and could not be fetched: ${err.message}`);
    process.exit(1);
  }
}
