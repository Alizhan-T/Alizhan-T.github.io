import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowUpRight,
  CloudSun,
  Code2,
  Cpu,
  Expand,
  FileText,
  Flame,
  GitFork,
  Globe,
  GraduationCap,
  Layers,
  LineChart,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Sparkles,
  Star,
  Terminal,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { PortfolioProject } from "../../services/githubParser";
import {
  getFallbackBadge,
  getProjectMedia,
  type ProjectGlyph,
} from "../../services/projectMedia";
import { Reveal } from "../Reveal";
import { useLang } from "../../i18n/LangContext";
import { useTheme } from "../../theme/ThemeContext";
import { RU_PROJECT_DESCRIPTIONS } from "../../i18n/translations";

function renderGlyph(glyph: ProjectGlyph, className: string) {
  const props = {
    className,
    style: { color: "#FFFFFF" },
    strokeWidth: 1.9,
    "aria-hidden": true as const,
  };
  switch (glyph) {
    case "flame":
      return <Flame {...props} />;
    case "utensils":
      return <UtensilsCrossed {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "graduation":
      return <GraduationCap {...props} />;
    case "cloud":
      return <CloudSun {...props} />;
    case "bag":
      return <ShoppingBag {...props} />;
    case "globe":
      return <Globe {...props} />;
    case "snowflake":
      return <Snowflake {...props} />;
    case "activity":
      return <Activity {...props} />;
    case "file":
      return <FileText {...props} />;
    case "terminal":
      return <Terminal {...props} />;
    case "chart":
      return <LineChart {...props} />;
    case "cpu":
      return <Cpu {...props} />;
    case "layers":
      return <Layers {...props} />;
    case "smartphone":
      return <Smartphone {...props} />;
    default:
      return <Code2 {...props} />;
  }
}

interface ProjectAppIconProps {
  project: PortfolioProject;
  size?: "card" | "modal";
  isLight: boolean;
  failed: boolean;
  onError: () => void;
}

function ProjectAppIcon({
  project,
  size = "card",
  isLight,
  failed,
  onError,
}: ProjectAppIconProps) {
  const media = getProjectMedia(project.name);
  const badge = media?.badge ?? getFallbackBadge(project.category);
  const showImage = Boolean(media?.icon && !failed);

  const boxClass =
    size === "modal"
      ? "h-12 w-12 rounded-[13px]"
      : "h-14 w-14 rounded-[15px]";
  const glyphClass = size === "modal" ? "h-5 w-5" : "h-6 w-6";
  const frameClass = isLight
    ? "border border-black/10 shadow-[0_6px_16px_rgba(28,25,23,0.12)]"
    : "border border-white/15 shadow-[0_8px_20px_rgba(0,0,0,0.48)]";

  if (showImage && media?.icon) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden bg-[#090D16] transition-transform duration-300 group-hover:scale-[1.04] ${boxClass} ${frameClass}`}
      >
        <img
          src={media.icon}
          alt={`${project.name} app icon`}
          loading="lazy"
          decoding="async"
          onError={onError}
          className="h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ${
            isLight ? "ring-black/5" : "ring-white/12"
          }`}
        />
      </div>
    );
  }

  return (
    <div
      style={{ background: badge.background }}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.04] ${boxClass} ${frameClass}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent"
      />
      {renderGlyph(badge.glyph, `relative z-10 ${glyphClass}`)}
    </div>
  );
}

type ProjectFilter = "All" | PortfolioProject["category"];

const FILTERS: ReadonlyArray<ProjectFilter> = [
  "All",
  "AI & Vision",
  "Web3 & Blockchain",
  "Mobile (iOS / Flutter)",
  "Full-Stack Web",
];

interface ProjectsSectionProps {
  projects: PortfolioProject[];
  loading: boolean;
  activeModalProject: PortfolioProject | null;
  onOpenModalProject: (project: PortfolioProject | null) => void;
}

export function ProjectsSection({
  projects,
  loading,
  activeModalProject,
  onOpenModalProject,
}: ProjectsSectionProps) {
  const { t, lang } = useLang();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [filter, setFilter] = useState<ProjectFilter>("All");
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const catLabel = (c: string) =>
    t.projects.categories[c] ?? (c === "Mobile (iOS / Flutter)" ? "Mobile" : c);

  const mobileFilterLabel = (item: ProjectFilter) => {
    if (item === "All") return t.projects.all;
    if (item === "Full-Stack Web") return lang === "ru" ? "Веб" : "Web";
    if (item === "Web3 & Blockchain") return "Web3";
    return catLabel(item);
  };

  const visibleFilters = useMemo(
    () =>
      FILTERS.filter(
        (item) =>
          item === "All" || projects.some((project) => project.category === item),
      ),
    [projects],
  );

  useEffect(() => {
    if (filter !== "All" && !visibleFilters.includes(filter)) {
      setFilter("All");
    }
  }, [filter, visibleFilters]);

  // Close Case Study modal on Escape & lock scroll while open
  useEffect(() => {
    if (!activeModalProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenModalProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeModalProject, onOpenModalProject]);

  const filtered = useMemo(() => {
    const list =
      filter === "All"
        ? projects
        : projects.filter((p) => p.category === filter);
    return list.slice(0, 8);
  }, [projects, filter]);

  const modalMedia = activeModalProject ? getProjectMedia(activeModalProject.name) : null;
  const modalHighlights =
    modalMedia &&
    (lang === "ru"
      ? modalMedia.highlightsRu ?? modalMedia.highlightsEn
      : modalMedia.highlightsEn);

  return (
    <section
      id="projects"
      className="relative flex scroll-mt-20 items-center py-14 sm:min-h-[115vh] sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-5 sm:space-y-8">
          {/* Section Header + Interactive Category Filter */}
          <div className="m5-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
            <div>
              <p className="font-mono text-xs text-[#38BDF8]">
                {t.projects.label}
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                {t.projects.title}
              </h2>
            </div>

            <div className="w-full sm:w-fit">
              <div
                role="tablist"
                aria-label={t.projects.filterLabel}
                className="flex w-full flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 sm:w-fit sm:rounded-lg"
              >
                {visibleFilters.map((item) => {
                  const active = filter === item;
                  const fullLabel = item === "All" ? t.projects.all : catLabel(item);
                  const shortLabel = mobileFilterLabel(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(item)}
                      className={`min-h-[36px] flex-1 rounded-lg px-2.5 py-1.5 text-center font-mono text-[11.5px] whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-[#38BDF8] sm:min-h-0 sm:flex-none sm:rounded-md sm:px-2.5 sm:text-xs ${
                        active
                          ? "bg-[#0052A5] text-white shadow-[0_4px_14px_rgba(0,82,165,0.45)] sm:shadow-none"
                          : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                      }`}
                    >
                      <span className="sm:hidden">{shortLabel}</span>
                      <span className="hidden sm:inline">{fullLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Loading / Empty / Grid */}
          {loading && filtered.length === 0 ? (
            <div className="m5-card rounded-2xl p-6 font-mono text-sm text-slate-400 sm:p-8">
              {t.projects.loading}
            </div>
          ) : filtered.length === 0 ? (
            <div className="m5-card rounded-2xl p-6 text-sm text-slate-400 sm:p-8">
              {t.projects.empty}{" "}
              <button
                type="button"
                onClick={() => setFilter("All")}
                className="text-[#38BDF8] underline underline-offset-4 hover:text-white"
              >
                {t.projects.showAll}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filtered.map((project, i) => {
                const media = getProjectMedia(project.name);
                const desc =
                  (lang === "ru" && RU_PROJECT_DESCRIPTIONS[project.name]) ||
                  project.description;

                return (
                  <Reveal key={project.id} delay={(i % 2) * 90} className="h-full">
                    <article
                      onClick={() => onOpenModalProject(project)}
                      className="m5-card m5-project-card group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-5 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#38BDF8]/45 hover:shadow-[0_18px_44px_rgba(0,82,165,0.22)] sm:p-6"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />

                      <div>
                        {/* Screenshot cover (local files only, so a missing remote image never leaves a hole) */}
                        {media?.cover?.startsWith("/") && !failedCovers[project.id] && (
                          <div className="-mx-5 -mt-5 mb-5 aspect-[960/552] overflow-hidden border-b border-white/10 bg-[#05080F] sm:-mx-6 sm:-mt-6">
                            <img
                              src={media.cover}
                              alt={`${project.name} screenshots`}
                              width={960}
                              height={552}
                              loading="lazy"
                              decoding="async"
                              onError={() =>
                                setFailedCovers((prev) => ({
                                  ...prev,
                                  [project.id]: true,
                                }))
                              }
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </div>
                        )}

                        {/* Compact App-Store-style Header: Squircle Icon + Metadata + Title */}
                        <div className="flex items-start gap-4">
                          <ProjectAppIcon
                            project={project}
                            isLight={isLight}
                            failed={Boolean(failedIcons[project.id])}
                            onError={() =>
                              setFailedIcons((prev) => ({
                                ...prev,
                                [project.id]: true,
                              }))
                            }
                          />

                          <div className="min-w-0 flex-1 pt-0.5">
                            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-400 tabular-nums">
                              <span className="truncate">
                                <span className="text-[#38BDF8]">
                                  {catLabel(project.category)}
                                </span>
                                <span className="mx-1.5 text-slate-600" aria-hidden="true">
                                  ·
                                </span>
                                <span>{project.language}</span>
                              </span>

                              <span className="inline-flex items-center gap-2.5 shrink-0">
                                <span className="inline-flex items-center gap-1">
                                  <Star className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  {project.stars}
                                </span>
                                {project.forks > 0 && (
                                  <span className="inline-flex items-center gap-1">
                                    <GitFork className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    {project.forks}
                                  </span>
                                )}
                              </span>
                            </div>

                            <h3 className="mt-1 truncate font-display text-lg font-bold tracking-tight text-white transition-colors group-hover:text-[#38BDF8] sm:text-xl">
                              {project.name}
                            </h3>
                          </div>
                        </div>

                        <p className="mt-4 line-clamp-3 text-[14.5px] leading-6 text-slate-300 sm:text-[15px] sm:leading-7">
                          {desc}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                        <p className="min-w-0 truncate font-mono text-[12.5px] leading-6 text-slate-400">
                          {project.tags.slice(0, 4).join(" · ")}
                        </p>

                        <div
                          className="flex items-center gap-2 shrink-0 sm:gap-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenModalProject(project)}
                            className="hidden items-center gap-1 font-mono text-xs text-slate-400 transition-colors hover:text-[#38BDF8] sm:inline-flex"
                          >
                            <Expand className="h-3 w-3" aria-hidden="true" />
                            <span>{t.projects.preview}</span>
                          </button>
                          {project.demoUrl && (
                            <a
                              href={project.demoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#38BDF8]/30 bg-[#0052A5]/20 px-3 py-1.5 font-mono text-xs text-[#38BDF8] whitespace-nowrap transition-colors active:scale-95 hover:text-white sm:min-h-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                            >
                              <span>{t.projects.demo}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.name}: ${t.projects.viewCode}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-200 whitespace-nowrap transition-colors active:scale-95 hover:text-[#38BDF8] sm:min-h-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                          >
                            <span>{t.projects.code}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Case Study / Project Preview Modal (portaled to body so viewport centering is never trapped by ancestor transforms) */}
      {activeModalProject &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeModalProject.name}
            data-testid="project-case-modal"
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
          >
            <div
              aria-hidden="true"
              onClick={() => onOpenModalProject(null)}
              className={`fixed inset-0 backdrop-blur-md transition-opacity ${
                isLight ? "bg-stone-900/45" : "bg-black/75"
              }`}
            />

            <div
              className={`relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
                isLight
                  ? "border-stone-900/12 bg-[#FAF8F3] text-stone-900 shadow-[0_28px_80px_rgba(28,25,23,0.28)]"
                  : "border-white/15 bg-[#0B0F17] text-slate-100 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
              }`}
            >
              <button
                type="button"
                onClick={() => onOpenModalProject(null)}
                aria-label={t.projects.close}
                className={`absolute top-3.5 right-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                  isLight
                    ? "border-stone-900/15 bg-[#FAF8F3]/90 text-stone-700 hover:bg-stone-900 hover:text-white"
                    : "border-white/15 bg-black/65 text-slate-200 hover:bg-white/15 hover:text-white"
                }`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div data-lenis-prevent className="overflow-y-auto">
                {modalMedia?.cover && !failedCovers[activeModalProject.id] && (
                  <div className="flex h-[195px] w-full items-center justify-center overflow-hidden border-b border-white/10 bg-[#05080F] sm:h-[248px]">
                    <img
                      src={modalMedia.cover}
                      alt={`${activeModalProject.name} showcase`}
                      onError={() =>
                        setFailedCovers((prev) => ({
                          ...prev,
                          [activeModalProject.id]: true,
                        }))
                      }
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}

                <div className="space-y-4 p-5 sm:p-6">
              <div
                className={`flex items-center gap-4 ${
                  !modalMedia?.cover || failedCovers[activeModalProject.id]
                    ? "pr-11"
                    : ""
                }`}
              >
                <ProjectAppIcon
                  project={activeModalProject}
                  size="modal"
                  isLight={isLight}
                  failed={Boolean(failedIcons[activeModalProject.id])}
                  onError={() =>
                    setFailedIcons((prev) => ({
                      ...prev,
                      [activeModalProject.id]: true,
                    }))
                  }
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums">
                    <span className={isLight ? "text-[#0052A5]" : "text-[#38BDF8]"}>
                      {catLabel(activeModalProject.category)} · {activeModalProject.language}
                    </span>
                    <span
                      className={`inline-flex items-center gap-3 ${
                        isLight ? "text-stone-500" : "text-slate-400"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        {activeModalProject.stars}
                      </span>
                      {activeModalProject.forks > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                          {activeModalProject.forks}
                        </span>
                      )}
                    </span>
                  </div>

                  <h3
                    className={`mt-1 truncate font-display text-2xl font-bold tracking-tight sm:text-3xl ${
                      isLight ? "text-stone-900" : "text-white"
                    }`}
                  >
                    {activeModalProject.name}
                  </h3>
                </div>
              </div>

              <p
                className={`text-[15px] leading-7 sm:text-base ${
                  isLight ? "text-stone-700" : "text-slate-300"
                }`}
              >
                {(lang === "ru" && RU_PROJECT_DESCRIPTIONS[activeModalProject.name]) ||
                  activeModalProject.description}
              </p>

              {modalHighlights && modalHighlights.length > 0 && (
                <div
                  className={`space-y-2.5 border-t pt-4 ${
                    isLight ? "border-stone-900/10" : "border-white/10"
                  }`}
                >
                  <p
                    className={`font-mono text-xs uppercase tracking-wider ${
                      isLight ? "text-stone-500" : "text-slate-400"
                    }`}
                  >
                    {t.projects.keyHighlights}
                  </p>
                  <ul
                    className={`space-y-2 text-sm leading-6 ${
                      isLight ? "text-stone-700" : "text-slate-300"
                    }`}
                  >
                    {modalHighlights.map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${
                            isLight ? "bg-[#0052A5]" : "bg-[#38BDF8]"
                          }`}
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {activeModalProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                      isLight
                        ? "border-stone-900/10 bg-stone-900/[0.04] text-stone-700"
                        : "border-white/10 bg-white/[0.04] text-slate-300"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div
                className={`flex flex-wrap items-center gap-3 border-t pt-5 ${
                  isLight ? "border-stone-900/10" : "border-white/10"
                }`}
              >
                <a
                  href={activeModalProject.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0052A5] px-5 py-2.5 font-mono text-xs font-medium text-white transition-colors hover:bg-[#1E90FF]"
                >
                  <span>{t.projects.viewCode}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                {activeModalProject.demoUrl && (
                  <a
                    href={activeModalProject.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs font-medium transition-colors ${
                      isLight
                        ? "border-stone-900/15 bg-stone-900/[0.04] text-stone-800 hover:border-[#0052A5]"
                        : "border-white/15 bg-white/[0.05] text-slate-100 hover:border-[#38BDF8]"
                    }`}
                  >
                    <span>{t.projects.demo}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
