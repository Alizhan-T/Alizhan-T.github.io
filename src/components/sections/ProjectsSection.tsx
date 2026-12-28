import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowUpRight,
  CloudSun,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  Flame,
  Globe,
  GraduationCap,
  LineChart,
  Orbit,
  Radar,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Sparkles,
  Star,
  Terminal,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useLang } from "../../i18n/LangContext";
import { RU_PROJECT_DESCRIPTIONS } from "../../i18n/translations";
import type { PortfolioProject, ProjectDiscipline } from "../../services/githubParser";
import {
  getFallbackMeta,
  getProjectMedia,
  resolveProjectCover,
  type ProjectGlyph,
} from "../../services/projectMedia";
import { useTheme } from "../../theme/ThemeContext";

function ProjectIconGlyph({
  glyph,
  className,
}: {
  glyph: ProjectGlyph;
  className: string;
}) {
  const props = { className, strokeWidth: 1.9, "aria-hidden": true as const };
  switch (glyph) {
    case "orbit":
      return <Orbit {...props} />;
    case "flame":
      return <Flame {...props} />;
    case "snowflake":
      return <Snowflake {...props} />;
    case "radar":
      return <Radar {...props} />;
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
    case "smartphone":
      return <Smartphone {...props} />;
    default:
      return <Code2 {...props} />;
  }
}

function ProjectBadge({
  project,
  size = "sm",
  failed,
  onError,
}: {
  project: PortfolioProject;
  size?: "sm" | "md";
  failed: boolean;
  onError: () => void;
}) {
  const media = getProjectMedia(project.name);
  const fallback = getFallbackMeta(project.category);
  const dim = size === "md" ? "h-11 w-11 rounded-xl" : "h-9 w-9 rounded-[10px]";

  if (media?.icon && !failed) {
    return (
      <div
        className={`shrink-0 overflow-hidden border ${dim}`}
        style={{ borderColor: "var(--border-strong)" }}
      >
        <img
          src={media.icon}
          alt={`${project.displayName} icon`}
          loading="lazy"
          decoding="async"
          onError={onError}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      style={{ background: media?.accentBg ?? fallback.accentBg }}
      className={`flex shrink-0 items-center justify-center text-white ${dim}`}
    >
      <ProjectIconGlyph
        glyph={media?.glyph ?? fallback.glyph}
        className={size === "md" ? "h-5 w-5" : "h-4 w-4"}
      />
    </div>
  );
}

type FilterKey = "All" | ProjectDiscipline;

const FILTERS: ReadonlyArray<FilterKey> = [
  "All",
  "Apple & Native",
  "AI & Systems",
  "Full-Stack Web",
];

interface ProjectsSectionProps {
  projects: PortfolioProject[];
  activeModalProject: PortfolioProject | null;
  onOpenModalProject: (project: PortfolioProject | null) => void;
}

export function ProjectsSection({
  projects,
  activeModalProject,
  onOpenModalProject,
}: ProjectsSectionProps) {
  const { lang, t } = useLang();
  const { theme } = useTheme();
  const [filter, setFilter] = useState<FilterKey>("All");
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activeModalProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenModalProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModalProject, onOpenModalProject]);

  const flagship = useMemo(
    () => projects.filter((p) => p.featured).slice(0, 4),
    [projects],
  );

  const archiveAll = useMemo(
    () => projects.filter((p) => !flagship.some((f) => f.id === p.id)),
    [projects, flagship],
  );

  const filteredArchive = useMemo(() => {
    if (filter === "All") return archiveAll;
    return projects.filter((p) => p.category === filter);
  }, [archiveAll, filter, projects]);

  const getDesc = (p: PortfolioProject) =>
    lang === "ru" ? (RU_PROJECT_DESCRIPTIONS[p.name] ?? p.description) : p.description;

  const modalMedia = activeModalProject ? getProjectMedia(activeModalProject.name) : null;
  const modalCover = activeModalProject ? resolveProjectCover(modalMedia, theme) : null;
  const modalHighlights =
    lang === "ru"
      ? (modalMedia?.highlightsRu ?? [])
      : (modalMedia?.highlightsEn ?? []);
  const modalProblem =
    lang === "ru" ? modalMedia?.problemRu : modalMedia?.problemEn;

  return (
    <section
      id="projects"
      className="scroll-mt-16 border-b py-14 sm:py-20"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl space-y-2.5">
          <p
            className="font-mono text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--accent)" }}
          >
            {t.projects.eyebrow}
          </p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.projects.title}
          </h2>
          <p className="text-[15px] leading-7" style={{ color: "var(--ink-secondary)" }}>
            {t.projects.subtitle}
          </p>
        </div>

        {/* Flagship 2x2 Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3
              className="font-mono text-xs uppercase tracking-wider"
              style={{ color: "var(--ink-muted)" }}
            >
              {t.projects.flagshipLabel}
            </h3>
            <span
              className="font-mono text-xs tabular-nums"
              style={{ color: "var(--ink-muted)" }}
            >
              {flagship.length} / {projects.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {flagship.map((project) => {
              const media = getProjectMedia(project.name);
              const cover = resolveProjectCover(media, theme);
              const platform = lang === "ru" ? media?.platformRu : media?.platformEn;
              const coverBroken = Boolean(failedCovers[project.id]);

              return (
                <article
                  key={project.id}
                  onClick={() => onOpenModalProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpenModalProject(project);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${project.displayName} — ${t.projects.caseStudy}`}
                  className="cv-card cv-card-interactive group flex cursor-pointer flex-col overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {/* Real Screenshot Frame */}
                  <div
                    className="relative aspect-[16/10] w-full overflow-hidden border-b"
                    style={{
                      backgroundColor: "var(--surface-subtle)",
                      borderColor: "var(--border)",
                    }}
                  >
                    {cover && !coverBroken ? (
                      <img
                        src={cover}
                        alt={`${project.displayName} preview`}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedCovers((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center text-white"
                        style={{
                          background:
                            media?.accentBg ?? getFallbackMeta(project.category).accentBg,
                        }}
                      >
                        <ProjectIconGlyph
                          glyph={media?.glyph ?? getFallbackMeta(project.category).glyph}
                          className="h-12 w-12 opacity-90"
                        />
                      </div>
                    )}

                    {/* Top-right floating platform & stars pill */}
                    <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      {platform && (
                        <span className="rounded-md bg-black/70 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-sm">
                          {platform}
                        </span>
                      )}
                      {project.stars > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 font-mono text-[11px] font-medium text-amber-300 backdrop-blur-sm">
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span>{project.stars}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <ProjectBadge
                            project={project}
                            size="md"
                            failed={Boolean(failedIcons[project.id])}
                            onError={() =>
                              setFailedIcons((prev) => ({ ...prev, [project.id]: true }))
                            }
                          />
                          <div className="min-w-0">
                            <h4 className="truncate text-lg font-semibold tracking-tight group-hover:text-[var(--accent)]">
                              {project.displayName}
                            </h4>
                            <p
                              className="font-mono text-[11px]"
                              style={{ color: "var(--ink-muted)" }}
                            >
                              {t.projects.categories[project.category] ?? project.category}
                              {media?.year ? ` · ${media.year}` : ""}
                            </p>
                          </div>
                        </div>

                        <ArrowUpRight
                          className="mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          style={{ color: "var(--ink-muted)" }}
                          aria-hidden="true"
                        />
                      </div>

                      <p
                        className="line-clamp-2 text-[14px] leading-6"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {getDesc(project)}
                      </p>
                    </div>

                    {/* Footer: Tech Tags + Quick Links */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="cv-pill rounded-md px-2 py-0.5 font-mono text-[11px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div
                        className="flex items-center gap-3 font-mono text-[11px] font-medium"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 transition-colors hover:underline"
                            style={{ color: "var(--accent)" }}
                          >
                            <span>{t.projects.liveDemo}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          <span>{t.projects.sourceCode}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Complete Repository Index */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3
              className="font-mono text-xs uppercase tracking-wider"
              style={{ color: "var(--ink-muted)" }}
            >
              {filter === "All"
                ? t.projects.archiveLabel
                : `${t.projects.categories[filter] ?? filter}`}
            </h3>

            {/* Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter repositories"
              className="flex flex-wrap gap-1.5"
            >
              {FILTERS.map((key) => {
                const selected = filter === key;
                const label =
                  key === "All"
                    ? t.projects.all
                    : (t.projects.categories[key] ?? key);
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(key)}
                    className="rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: selected ? "var(--ink)" : "var(--surface)",
                      borderColor: selected ? "var(--ink)" : "var(--border)",
                      color: selected ? "var(--bg)" : "var(--ink-secondary)",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredArchive.length === 0 ? (
            <div className="cv-card rounded-2xl p-8 text-center">
              <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                {t.projects.empty}
              </p>
              <button
                type="button"
                onClick={() => setFilter("All")}
                className="cv-btn-secondary mt-3 rounded-lg px-3.5 py-2 text-xs font-medium"
              >
                {t.projects.showAll}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {filteredArchive.map((project) => (
                <div
                  key={project.id}
                  onClick={() => onOpenModalProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpenModalProject(project);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  className="cv-card cv-card-interactive group flex cursor-pointer items-start gap-3.5 rounded-xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <ProjectBadge
                    project={project}
                    size="sm"
                    failed={Boolean(failedIcons[project.id])}
                    onError={() =>
                      setFailedIcons((prev) => ({ ...prev, [project.id]: true }))
                    }
                  />

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="truncate text-sm font-semibold group-hover:text-[var(--accent)]">
                        {project.displayName}
                      </h4>
                      <div
                        className="flex shrink-0 items-center gap-2 font-mono text-[11px]"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {project.stars > 0 && (
                          <span className="inline-flex items-center gap-0.5">
                            <Star className="h-3 w-3 text-amber-500" aria-hidden="true" />
                            {project.stars}
                          </span>
                        )}
                        <span>{project.language}</span>
                      </div>
                    </div>

                    <p
                      className="line-clamp-2 text-[13px] leading-5"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {getDesc(project)}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded px-1.5 py-0.5 font-mono text-[10px]"
                          style={{
                            backgroundColor: "var(--surface-subtle)",
                            color: "var(--ink-muted)",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Case-Study Detail Modal */}
      {activeModalProject &&
        createPortal(
          <div
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => onOpenModalProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div
              className="cv-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div
                className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b px-5 py-4 backdrop-blur-md"
                style={{
                  backgroundColor: "var(--nav-bg)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ProjectBadge
                    project={activeModalProject}
                    size="sm"
                    failed={Boolean(failedIcons[activeModalProject.id])}
                    onError={() =>
                      setFailedIcons((prev) => ({
                        ...prev,
                        [activeModalProject.id]: true,
                      }))
                    }
                  />
                  <div className="min-w-0">
                    <h3
                      id="project-modal-title"
                      className="truncate text-base font-bold tracking-tight"
                    >
                      {activeModalProject.displayName}
                    </h3>
                    <p
                      className="font-mono text-[11px]"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {(lang === "ru"
                        ? modalMedia?.platformRu
                        : modalMedia?.platformEn) ?? activeModalProject.language}
                      {activeModalProject.stars > 0
                        ? ` · ★ ${activeModalProject.stars}`
                        : ""}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenModalProject(null)}
                  aria-label={t.projects.close}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    color: "var(--ink-secondary)",
                  }}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Cover Preview */}
              {modalCover && !failedCovers[activeModalProject.id] && (
                <div
                  className="aspect-[16/10] w-full overflow-hidden border-b"
                  style={{
                    backgroundColor: "var(--surface-subtle)",
                    borderColor: "var(--border)",
                  }}
                >
                  <img
                    src={modalCover}
                    alt={`${activeModalProject.displayName} screenshot`}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Content */}
              <div className="space-y-5 p-5 sm:p-6">
                <p
                  className="text-[15px] leading-7"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {getDesc(activeModalProject)}
                </p>

                {modalProblem && (
                  <div
                    className="rounded-xl border p-4"
                    style={{
                      backgroundColor: "var(--surface-subtle)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <p
                      className="font-mono text-[11px] uppercase tracking-wider"
                      style={{ color: "var(--accent)" }}
                    >
                      {t.projects.problemLabel}
                    </p>
                    <p
                      className="mt-1.5 text-sm leading-6"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {modalProblem}
                    </p>
                  </div>
                )}

                {modalHighlights.length > 0 && (
                  <div className="space-y-2.5">
                    <h4
                      className="font-mono text-[11px] uppercase tracking-wider"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {t.projects.architectureLabel}
                    </h4>
                    <ul className="space-y-2 text-sm leading-6">
                      {modalHighlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: "var(--accent)" }}
                          />
                          <span style={{ color: "var(--ink-secondary)" }}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2">
                  <h4
                    className="font-mono text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {t.projects.stackLabel}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeModalProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="cv-pill rounded-md px-2.5 py-1 font-mono text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center gap-3 border-t pt-4"
                  style={{ borderColor: "var(--border)" }}
                >
                  {activeModalProject.demoUrl && (
                    <a
                      href={activeModalProject.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cv-btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-medium"
                    >
                      <span>{t.projects.liveDemo}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  <a
                    href={activeModalProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cv-btn-secondary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-medium"
                  >
                    <span>{t.projects.sourceCode}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
