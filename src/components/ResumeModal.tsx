import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { CV_DATA } from "../data/cvData";
import { useLang } from "../i18n/LangContext";
import { RU_PROJECT_DESCRIPTIONS } from "../i18n/translations";
import { CONTACT_LINKS, type GitHubPortfolioData } from "../services/github";

interface ResumeSheetProps {
  data: GitHubPortfolioData;
}

/**
 * Clean, ATS-friendly A4 engineering resume layout.
 * Used both inside the interactive PDF preview modal AND as the sole rendered DOM
 * when the user hits Cmd+P / Ctrl+P anywhere on the site.
 */
function ResumeDocument({ data }: ResumeSheetProps) {
  const { lang, t } = useLang();
  const cv = CV_DATA[lang];
  const topProjects = data.projects.slice(0, 5);

  return (
    <div className="bg-white text-[#111827] antialiased">
      {/* Header */}
      <header className="border-b border-neutral-300 pb-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
              {data.profile.name}
            </h1>
            <p className="text-sm font-medium text-blue-700">{cv.roleTitle}</p>
          </div>
          <div className="text-right font-mono text-[11px] text-neutral-600">
            <p>{cv.locationShort}</p>
            <p>{CONTACT_LINKS.email}</p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-neutral-700">
          <span>github.com/Alizhan-T</span>
          <span>linkedin.com/in/alizhkamn</span>
          <span>t.me/alizhnn</span>
          <span>alizhan-t.github.io</span>
        </div>
      </header>

      {/* Summary */}
      <section className="mt-4">
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          {t.resume.summaryHeading}
        </h2>
        <p className="mt-1 text-[12.5px] leading-5 text-neutral-800">{cv.summary}</p>
      </section>

      {/* Experience */}
      <section className="mt-4">
        <h2 className="border-b border-neutral-200 pb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          {t.resume.experienceHeading}
        </h2>
        <div className="mt-2.5 space-y-3">
          {cv.experience.map((entry) => (
            <div key={entry.id}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="min-w-0 text-[13px] font-semibold text-neutral-950">
                  {entry.role}{" "}
                  <span className="font-normal text-neutral-600">
                    — {entry.organization}
                  </span>
                </p>
                <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-neutral-500">
                  {entry.period}
                </span>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[12px] leading-[1.45] text-neutral-700">
                {entry.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Selected Projects */}
      <section className="mt-4">
        <h2 className="border-b border-neutral-200 pb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          {t.resume.projectsHeading}
        </h2>
        <div className="mt-2 space-y-2">
          {topProjects.map((proj) => {
            const desc =
              lang === "ru"
                ? (RU_PROJECT_DESCRIPTIONS[proj.name] ?? proj.description)
                : proj.description;
            return (
              <div key={proj.id} className="text-[12px] leading-[1.45]">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="min-w-0 font-semibold text-neutral-950">
                    {proj.displayName}
                    <span className="ml-2 font-mono text-[10.5px] font-normal text-neutral-500">
                      [{proj.tags.slice(0, 4).join(" · ")}]
                    </span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-mono text-[10.5px] text-neutral-500">
                    {proj.demoUrl
                      ? proj.demoUrl.replace(/^https?:\/\//, "")
                      : `github.com/Alizhan-T/${proj.name}`}
                  </span>
                </div>
                <p className="text-neutral-700">{desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Technical Skills */}
      <section className="mt-4">
        <h2 className="border-b border-neutral-200 pb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          {t.resume.skillsHeading}
        </h2>
        <div className="mt-2 grid grid-cols-1 gap-1.5 text-[12px] sm:grid-cols-2">
          {cv.skillPillars.map((pillar) => (
            <p key={pillar.id} className="text-neutral-700">
              <span className="font-semibold text-neutral-950">{pillar.title}: </span>
              {pillar.items.join(", ")}
            </p>
          ))}
        </div>
      </section>

      {/* Education & Spoken Languages */}
      <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <h2 className="border-b border-neutral-200 pb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            {t.resume.educationHeading}
          </h2>
          <div className="mt-1.5 text-[12px]">
            <div className="flex items-baseline justify-between gap-4">
              <p className="min-w-0 font-semibold text-neutral-950">
                {cv.education.institution} — {cv.education.degree}
              </p>
              <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-neutral-500">
                {cv.education.period}
              </span>
            </div>
            <p className="mt-0.5 text-neutral-700">{cv.education.details[0]}</p>
          </div>
        </div>

        <div>
          <h2 className="border-b border-neutral-200 pb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            {t.resume.languagesHeading}
          </h2>
          <ul className="mt-1.5 space-y-0.5 text-[12px] text-neutral-700">
            {cv.languagesSpoken.map((item) => (
              <li key={item.name}>
                <span className="font-semibold text-neutral-950">{item.name}:</span>{" "}
                {item.level}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

/** Always mounted invisibly so Cmd+P anywhere outputs the clean A4 resume */
export function PrintResumeSheet({ data }: ResumeSheetProps) {
  return (
    <div className="print-cv-only">
      <ResumeDocument data={data} />
    </div>
  );
}

interface ResumeModalProps {
  open: boolean;
  data: GitHubPortfolioData;
  onClose: () => void;
}

export function ResumeModal({ open, data, onClose }: ResumeModalProps) {
  const { t } = useLang();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div
        className="cv-card flex max-h-[92vh] w-full max-w-[820px] flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div>
            <h2 id="resume-modal-title" className="text-sm font-semibold">
              {t.resume.modalTitle}
            </h2>
            <p className="font-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {t.resume.modalHint}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="cv-btn-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.resume.printButton}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.resume.close}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink-secondary)",
              }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Crisp Paper Preview */}
        <div
          className="overflow-y-auto p-4 sm:p-7"
          style={{ backgroundColor: "var(--surface-subtle)" }}
        >
          <div className="mx-auto max-w-[740px] rounded-xl border border-neutral-200 bg-white p-6 shadow-md sm:p-9">
            <ResumeDocument data={data} />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
