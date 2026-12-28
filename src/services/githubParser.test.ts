import test from "node:test";
import assert from "node:assert/strict";
import {
  computeLanguageStats,
  parseProfileReadme,
  rankAndFilterRepos,
  type GitHubRepoRaw,
} from "./githubParser.ts";

test("parseProfileReadme extracts headline, summary, education, highlights, and skills", () => {
  const md = `
# Hi, I'm Alizhan Toleukhan
[![Badge](https://img.shields.io/badge/swift-blue)]()

Building native Apple apps with SwiftUI, Metal, FastAPI, and TypeScript.

- Studying Software Engineering at Astana IT University (AITU)
- Shipping real-time Computer Vision systems with YOLOv8 and Python
- Crafting local-first desktop tools in Electron and React
`;

  const parsed = parseProfileReadme(md);
  assert.equal(parsed.headline, "Hi, I'm Alizhan Toleukhan");
  assert.ok(parsed.summary?.includes("native Apple apps"));
  assert.ok(parsed.education?.includes("Astana IT University"));
  assert.equal(parsed.highlights.length, 3);
  assert.ok(parsed.skills.includes("SwiftUI"));
  assert.ok(parsed.skills.includes("Metal"));
  assert.ok(parsed.skills.includes("TypeScript"));
});

test("rankAndFilterRepos excludes profile/archive repos & prioritizes flagship projects", () => {
  const repos: GitHubRepoRaw[] = [
    {
      id: 1,
      name: "Alizhan-T",
      description: "Profile README",
      html_url: "https://github.com/Alizhan-T/Alizhan-T",
      homepage: null,
      language: null,
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      size: 12,
      updated_at: "2026-12-01T00:00:00Z",
    },
    {
      id: 2,
      name: "m5-showroom",
      description: "Archived BMW showroom",
      html_url: "https://github.com/Alizhan-T/m5-showroom",
      homepage: "https://alizhan-t.github.io/m5-showroom/",
      language: "TypeScript",
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      size: 50000,
      updated_at: "2026-12-28T00:00:00Z",
    },
    {
      id: 3,
      name: "small-tool",
      description: "CLI helper",
      html_url: "https://github.com/Alizhan-T/small-tool",
      homepage: null,
      language: "Python",
      stargazers_count: 1,
      forks_count: 0,
      fork: false,
      size: 120,
      updated_at: "2026-12-01T00:00:00Z",
    },
    {
      id: 4,
      name: "FireWatch-AI",
      description: "Fire detection with YOLOv8",
      html_url: "https://github.com/Alizhan-T/FireWatch-AI",
      homepage: null,
      language: "Swift",
      stargazers_count: 5,
      forks_count: 0,
      fork: false,
      size: 900,
      updated_at: "2026-11-22T00:00:00Z",
    },
    {
      id: 5,
      name: "mind-os",
      description: "Local-first Markdown workspace",
      html_url: "https://github.com/Alizhan-T/mind-os",
      homepage: "https://alizhan-t.github.io/mind-os/",
      language: "JavaScript",
      stargazers_count: 2,
      forks_count: 0,
      fork: false,
      size: 1200,
      updated_at: "2026-12-28T00:00:00Z",
    },
  ];

  const ranked = rankAndFilterRepos(repos, "Alizhan-T");
  assert.equal(ranked.length, 3);
  assert.equal(ranked[0].name, "mind-os");
  assert.equal(ranked[0].demoUrl, "https://alizhan-t.github.io/mind-os/");
  assert.equal(ranked[0].featured, true);
  assert.equal(ranked[1].name, "FireWatch-AI");
  assert.equal(ranked[1].featured, true);
  assert.equal(ranked[2].name, "small-tool");

  const langStats = computeLanguageStats(repos);
  assert.equal(langStats.length, 3);
  assert.ok(langStats.every((l) => l.percent > 0));
});

test("disciplines classify Apple, AI/Systems, and Full-Stack repositories cleanly", () => {
  const repos: GitHubRepoRaw[] = [
    {
      id: 10,
      name: "numerical-methods-python",
      description: "Curve fitting and RK4 ODE modeling",
      html_url: "https://github.com/Alizhan-T/numerical-methods-python",
      homepage: null,
      language: "Python",
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      size: 200,
      updated_at: "2026-12-01T00:00:00Z",
    },
    {
      id: 11,
      name: "SmartCampus",
      description: "RBAC domain model and native iOS SwiftUI app",
      html_url: "https://github.com/Alizhan-T/SmartCampus",
      homepage: null,
      language: "Swift",
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      size: 300,
      updated_at: "2026-12-01T00:00:00Z",
    },
  ];
  const ranked = rankAndFilterRepos(repos, "Alizhan-T");
  assert.equal(
    ranked.find((r) => r.name === "numerical-methods-python")?.category,
    "AI & Systems",
  );
  assert.equal(
    ranked.find((r) => r.name === "SmartCampus")?.category,
    "Apple & Native",
  );
});
