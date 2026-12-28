import { Cpu, Layers, Server, Smartphone } from "lucide-react";
import { CV_DATA } from "../../data/cvData";
import { useLang } from "../../i18n/LangContext";
import type { LanguageStat } from "../../services/githubParser";

const PILLAR_ICONS = {
  apple: Smartphone,
  web: Layers,
  backend: Server,
  systems: Cpu,
} as const;

const LANG_COLORS: Record<string, string> = {
  Swift: "#F05138",
  JavaScript: "#EAB308",
  TypeScript: "#3178C6",
  Python: "#3776AB",
  EJS: "#A855F7",
};

interface SkillsSectionProps {
  languages: LanguageStat[];
}

export function SkillsSection({ languages }: SkillsSectionProps) {
  const { lang, t } = useLang();
  const cv = CV_DATA[lang];

  return (
    <section
      id="skills"
      className="scroll-mt-16 border-b py-14 sm:py-20"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl space-y-2.5">
          <p
            className="font-mono text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--accent)" }}
          >
            {t.skills.eyebrow}
          </p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.skills.title}
          </h2>
          <p className="text-[15px] leading-7" style={{ color: "var(--ink-secondary)" }}>
            {t.skills.subtitle}
          </p>
        </div>

        {/* 4-Pillar Architectural Matrix */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {cv.skillPillars.map((pillar) => {
            const Icon =
              PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] ?? Layers;
            return (
              <div key={pillar.id} className="cv-card rounded-2xl p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      borderColor: "var(--accent-border)",
                      color: "var(--accent)",
                    }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight">
                      {pillar.title}
                    </h3>
                    <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {pillar.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {pillar.items.map((skill) => (
                    <span
                      key={skill}
                      className="cv-pill rounded-lg px-2.5 py-1 font-mono text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Verified GitHub Language Share Card */}
        {languages.length > 0 && (
          <div className="cv-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-mono text-xs font-medium uppercase tracking-wider">
                {t.skills.repoLanguages}
              </h3>
              <p className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                {t.skills.repoLanguagesNote}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {languages.slice(0, 4).map((item) => (
                <div key={item.language} className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: LANG_COLORS[item.language] ?? "#64748B",
                        }}
                      />
                      {item.language}
                    </span>
                    <span style={{ color: "var(--ink-muted)" }}>
                      {item.percent}% ({item.count})
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(6, item.percent)}%`,
                        backgroundColor: LANG_COLORS[item.language] ?? "#64748B",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
