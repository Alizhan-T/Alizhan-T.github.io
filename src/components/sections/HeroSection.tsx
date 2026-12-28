import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  FileText,
  MapPin,
} from "lucide-react";
import { CV_DATA } from "../../data/cvData";
import { useLang } from "../../i18n/LangContext";
import { CONTACT_LINKS, type GitHubPortfolioData } from "../../services/github";

interface HeroSectionProps {
  data: GitHubPortfolioData;
  onScrollToProjects: () => void;
  onOpenResume: () => void;
}

const LANG_COLORS: Record<string, string> = {
  Swift: "#F05138",
  JavaScript: "#EAB308",
  TypeScript: "#3178C6",
  Python: "#3776AB",
  EJS: "#A855F7",
};

function formatAstanaClock(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Almaty",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "UTC+5";
  }
}

export function HeroSection({
  data,
  onScrollToProjects,
  onOpenResume,
}: HeroSectionProps) {
  const { lang, t } = useLang();
  const cv = CV_DATA[lang];
  const { profile, languages } = data;

  const [astanaTime, setAstanaTime] = useState(formatAstanaClock);
  const [copied, setCopied] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setAstanaTime(formatAstanaClock()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_LINKS.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = CONTACT_LINKS.email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  const syncLabel =
    data.source === "live"
      ? t.hero.liveSync
      : data.source === "cache"
        ? t.hero.cachedSync
        : t.hero.snapshotSync;

  return (
    <section
      id="overview"
      className="cv-hero-grid relative scroll-mt-16 border-b py-12 sm:py-16 lg:py-20"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left 7 cols: Identity, Positioning & Actions */}
          <div className="space-y-6 lg:col-span-7">
            {/* Availability + Local Astana Clock */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--ink)",
                }}
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>{cv.availability}</span>
              </span>

              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] tabular-nums"
                style={{
                  backgroundColor: "var(--surface-subtle)",
                  borderColor: "var(--border)",
                  color: "var(--ink-muted)",
                }}
              >
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>
                  {t.hero.astanaTime} {astanaTime}
                </span>
              </span>
            </div>

            {/* Name & Role */}
            <div className="space-y-2.5">
              <h1 className="text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                {profile.name}
              </h1>
              <p
                className="text-lg font-medium sm:text-xl"
                style={{ color: "var(--accent)" }}
              >
                {cv.roleTitle}
              </p>
            </div>

            {/* Engineering Thesis & Summary */}
            <div className="max-w-2xl space-y-3">
              <p className="text-base leading-7 font-medium sm:text-[17px]">
                {cv.headline}
              </p>
              <p
                className="text-[15px] leading-7"
                style={{ color: "var(--ink-secondary)" }}
              >
                {cv.summary}
              </p>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenResume}
                className="cv-btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-medium"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>{t.hero.downloadCv}</span>
              </button>

              <button
                type="button"
                onClick={onScrollToProjects}
                className="cv-btn-secondary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-medium"
              >
                <span>{t.hero.viewProjects}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Direct Channels Strip */}
            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t pt-5 font-mono text-xs"
              style={{ borderColor: "var(--border)", color: "var(--ink-secondary)" }}
            >
              <a
                href={CONTACT_LINKS.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={CONTACT_LINKS.telegram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
              >
                <span>Telegram</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={CONTACT_LINKS.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {t.hero.copied}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{CONTACT_LINKS.email}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right 5 cols: Architectural Spec Card */}
          <aside className="cv-card overflow-hidden rounded-2xl lg:col-span-5">
            {/* Profile Header */}
            <div
              className="flex items-center justify-between gap-3 border-b p-5"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                {profile.avatarUrl && !avatarFailed ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-12 w-12 shrink-0 rounded-xl border object-cover"
                    style={{ borderColor: "var(--border-strong)" }}
                  />
                ) : (
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold"
                    style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
                  >
                    AT
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{t.hero.specTitle}</p>
                  <p
                    className="flex items-center gap-1 truncate font-mono text-xs"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{cv.locationShort}</span>
                  </p>
                </div>
              </div>

              <span
                className="shrink-0 rounded-md border px-2 py-1 font-mono text-[10px]"
                style={{
                  backgroundColor: "var(--surface-subtle)",
                  borderColor: "var(--border)",
                  color: "var(--ink-muted)",
                }}
              >
                {syncLabel}
              </span>
            </div>

            {/* Key-Value Dossier Rows */}
            <dl
              className="divide-y px-5 text-[13px]"
              style={{ borderColor: "var(--border)" }}
            >
              {cv.profileSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-[108px_1fr] gap-3 py-3"
                  style={{ borderColor: "var(--border)" }}
                >
                  <dt
                    className="font-mono text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {spec.label}
                  </dt>
                  <dd className="font-medium leading-snug">{spec.value}</dd>
                </div>
              ))}
            </dl>

            {/* Live GitHub Metrics Strip */}
            <div
              className="grid grid-cols-3 divide-x border-t"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-subtle)",
              }}
            >
              <div className="px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
                <p className="font-mono text-xl font-semibold tabular-nums">
                  {profile.publicRepos}
                </p>
                <p
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {t.hero.repos}
                </p>
              </div>
              <div className="px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
                <p className="font-mono text-xl font-semibold tabular-nums">
                  {profile.totalStars}
                </p>
                <p
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {t.hero.stars}
                </p>
              </div>
              <div className="px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
                <p className="font-mono text-xl font-semibold tabular-nums">
                  {profile.followers}
                </p>
                <p
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {t.hero.followers}
                </p>
              </div>
            </div>

            {/* Segmented Language Distribution Bar */}
            {languages.length > 0 && (
              <div
                className="space-y-2.5 border-t px-5 py-4"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                  {languages.slice(0, 5).map((item) => (
                    <div
                      key={item.language}
                      title={`${item.language}: ${item.percent}%`}
                      style={{
                        width: `${Math.max(4, item.percent)}%`,
                        backgroundColor: LANG_COLORS[item.language] ?? "#64748B",
                      }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-3.5 gap-y-1 font-mono text-[11px]">
                  {languages.slice(0, 4).map((item) => (
                    <span
                      key={item.language}
                      className="inline-flex items-center gap-1.5"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: LANG_COLORS[item.language] ?? "#64748B",
                        }}
                      />
                      <span>{item.language}</span>
                      <span style={{ color: "var(--ink-muted)" }}>{item.percent}%</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
