import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { GitHubPortfolioData } from "../../services/github";
import { useLang } from "../../i18n/LangContext";

interface AboutSectionProps {
  data: GitHubPortfolioData;
  loading: boolean;
}

export function AboutSection({ data, loading }: AboutSectionProps) {
  const { t } = useLang();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const { profile, readme, languages } = data;

  const initials = profile.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section
      id="about"
      className="relative flex scroll-mt-20 items-center py-14 sm:min-h-[110vh] sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="m5-card grid grid-cols-1 overflow-hidden rounded-2xl lg:grid-cols-[1.25fr_0.85fr]">
          {/* Left Column: Identity, Summary & What I work on */}
          <div className="space-y-5 p-5 sm:space-y-6 sm:p-8 lg:p-10">
            <div className="flex flex-nowrap items-center justify-between gap-2.5 sm:flex-wrap sm:items-start sm:gap-4">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                {profile.avatarUrl && !avatarFailed ? (
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.name} avatar`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-12 w-12 rounded-xl border border-white/15 object-cover shrink-0 sm:h-14 sm:w-14"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#38BDF8]/30 bg-[#004282]/40 font-display text-base font-bold text-[#38BDF8] shrink-0 sm:h-14 sm:w-14 sm:text-lg"
                  >
                    {initials}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="font-mono text-xs text-[#38BDF8] truncate sm:text-[13px]">
                    {t.about.label} · github.com/{profile.login}
                  </p>
                  <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-3xl">
                    {t.about.title}
                  </h2>
                </div>
              </div>

              <a
                href={profile.profileUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${t.about.openProfile} ${profile.login}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 font-mono text-xs text-slate-300 whitespace-nowrap shrink-0 transition-colors hover:border-[#38BDF8]/60 hover:text-white"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* Profile Bio & Education */}
            <div className="space-y-3 text-[15px] leading-7 text-slate-300 sm:text-base">
              <p>{t.about.summary || readme.summary || profile.bio}</p>
              <p className="font-mono text-xs text-slate-400">
                {profile.education} · {profile.location}
              </p>
            </div>

            {/* Core Engineering Work */}
            <div className="space-y-2.5 border-t border-white/10 pt-5">
              <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                {t.about.focus}
              </h3>
              <ul className="space-y-2.5 text-[15px] leading-7 text-slate-300">
                {(t.about.highlights.length ? t.about.highlights : readme.highlights).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#38BDF8] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: GitHub Activity, Languages & P2P Markets */}
          <div className="flex flex-col justify-between gap-6 border-t border-white/10 p-5 sm:p-8 lg:border-t-0 lg:border-l lg:p-10">
            <div className="space-y-6">
              {/* Live GitHub Stats Strip */}
              <div className="grid grid-cols-3 gap-2.5 border-b border-white/10 pb-5 font-mono tabular-nums sm:gap-4">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2.5 text-center sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-left">
                  <p className="text-lg font-semibold text-white sm:text-2xl">
                    {loading ? "—" : profile.publicRepos}
                  </p>
                  <p className="text-[11px] text-slate-400 sm:text-xs">{t.about.repos}</p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2.5 text-center sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-left">
                  <p className="text-lg font-semibold text-white sm:text-2xl">
                    {loading ? "—" : profile.totalStars}
                  </p>
                  <p className="text-[11px] text-slate-400 sm:text-xs">{t.about.stars}</p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2.5 text-center sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-left">
                  <p className="text-lg font-semibold text-white sm:text-2xl">
                    {loading ? "—" : profile.followers}
                  </p>
                  <p className="text-[11px] text-slate-400 sm:text-xs">{t.about.followers}</p>
                </div>
              </div>

              {/* Language Distribution computed from GitHub repos */}
              {languages.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-xs text-slate-400">
                    <span>{t.about.languages}</span>
                    <span>
                      {data.source === "live"
                        ? t.about.live
                        : data.source === "cache"
                          ? t.about.cache
                          : t.about.snapshot}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {languages.slice(0, 5).map((lang) => (
                      <div key={lang.language} className="space-y-1">
                        <div className="flex justify-between font-mono text-xs tabular-nums">
                          <span className="text-slate-200">{lang.language}</span>
                          <span className="text-slate-400">{lang.percent}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full bg-gradient-to-r from-[#0052A5] to-[#38BDF8]"
                            style={{ width: `${Math.max(6, lang.percent)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* P2P Trading & Crypto Markets */}
            <div className="space-y-1.5 border-t border-white/10 pt-5">
              <h3 className="font-mono text-xs text-[#38BDF8]">
                {t.about.p2pTitle}
              </h3>
              <p className="text-[14.5px] leading-6 text-slate-300">
                {t.about.p2pText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
