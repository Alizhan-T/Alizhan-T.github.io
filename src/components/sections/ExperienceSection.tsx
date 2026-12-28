import { Briefcase, GraduationCap, Languages } from "lucide-react";
import { CV_DATA } from "../../data/cvData";
import { useLang } from "../../i18n/LangContext";

export function ExperienceSection() {
  const { lang, t } = useLang();
  const cv = CV_DATA[lang];

  return (
    <section
      id="experience"
      className="scroll-mt-16 border-b py-14 sm:py-20"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Sticky Summary Column */}
          <div className="space-y-6 lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-2.5">
              <p
                className="font-mono text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--accent)" }}
              >
                {t.experience.eyebrow}
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t.experience.title}
              </h2>
              <p
                className="text-[15px] leading-7"
                style={{ color: "var(--ink-secondary)" }}
              >
                {t.experience.subtitle}
              </p>
            </div>

            {/* Spoken Languages Compact Card */}
            <div className="cv-card rounded-2xl p-5">
              <div className="flex items-center gap-2">
                <Languages
                  className="h-4 w-4"
                  style={{ color: "var(--accent)" }}
                  aria-hidden="true"
                />
                <h3 className="font-mono text-xs font-medium uppercase tracking-wider">
                  {t.experience.languagesHeading}
                </h3>
              </div>

              <dl className="mt-3.5 space-y-2.5 text-sm">
                {cv.languagesSpoken.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2"
                  >
                    <dt className="font-medium">{item.name}</dt>
                    <dd
                      className="font-mono text-xs"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {item.level}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Timeline Column */}
          <div className="space-y-6 lg:col-span-8">
            <div className="flex items-center gap-2">
              <Briefcase
                className="h-4 w-4"
                style={{ color: "var(--accent)" }}
                aria-hidden="true"
              />
              <h3
                className="font-mono text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--ink-muted)" }}
              >
                {t.experience.workHeading}
              </h3>
            </div>

            <div className="space-y-4">
              {cv.experience.map((entry) => (
                <article key={entry.id} className="cv-card rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <h4 className="text-base font-semibold tracking-tight sm:text-lg">
                        {entry.role}
                      </h4>
                      <p
                        className="text-sm font-medium"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {entry.organization} · {entry.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="cv-accent-pill rounded-md px-2 py-0.5 font-mono text-[11px] font-medium">
                        {entry.badge}
                      </span>
                      <span
                        className="font-mono text-xs tabular-nums"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {entry.period}
                      </span>
                    </div>
                  </div>

                  <p
                    className="mt-3 text-[14px] leading-6"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {entry.summary}
                  </p>

                  <ul className="mt-3.5 space-y-2 text-[14px] leading-6">
                    {entry.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: "var(--accent)" }}
                        />
                        <span style={{ color: "var(--ink-secondary)" }}>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div
                    className="mt-4 flex flex-wrap gap-1.5 border-t pt-3.5"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {entry.stack.map((tech) => (
                      <span
                        key={tech}
                        className="cv-pill rounded-md px-2 py-0.5 font-mono text-[11px]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            {/* Education Block */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2">
                <GraduationCap
                  className="h-4 w-4"
                  style={{ color: "var(--accent)" }}
                  aria-hidden="true"
                />
                <h3
                  className="font-mono text-xs font-medium uppercase tracking-wider"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {t.experience.educationHeading}
                </h3>
              </div>

              <article className="cv-card rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-semibold tracking-tight sm:text-lg">
                      {cv.education.institution}
                    </h4>
                    <p
                      className="text-sm font-medium"
                      style={{ color: "var(--accent)" }}
                    >
                      {cv.education.degree}
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <p>{cv.education.period}</p>
                    <p style={{ color: "var(--ink-muted)" }}>{cv.education.location}</p>
                  </div>
                </div>

                <ul className="mt-3.5 space-y-2 text-[14px] leading-6">
                  {cv.education.details.map((line, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: "var(--accent)" }}
                      />
                      <span style={{ color: "var(--ink-secondary)" }}>{line}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
