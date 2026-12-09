import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { useLang } from "../../i18n/LangContext";
import { CONTACT_LINKS } from "../../services/github";

interface HeroSectionProps {
  name: string;
  bio: string;
  publicRepos: number;
  totalStars: number;
  loading: boolean;
  onScrollToProjects: () => void;
  onScrollToAbout: () => void;
}

function formatAstanaTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Almaty",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
}

export function HeroSection({
  name,
  bio,
  publicRepos,
  totalStars,
  loading,
  onScrollToProjects,
  onScrollToAbout,
}: HeroSectionProps) {
  const { t } = useLang();
  const [astanaTime, setAstanaTime] = useState<string>(() => formatAstanaTime());

  useEffect(() => {
    const id = window.setInterval(() => setAstanaTime(formatAstanaTime()), 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-x-clip pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-12">
          <div className="m5-hero-scrim relative max-w-2xl space-y-5 overflow-hidden rounded-3xl p-6 sm:space-y-6 sm:overflow-visible sm:rounded-none sm:bg-transparent sm:p-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/70 to-transparent sm:hidden"
            />

            {/* Quiet unboxed kicker metadata */}
            <p className="inline-flex items-center gap-2 font-mono text-xs leading-relaxed tracking-wide text-[#38BDF8] sm:block sm:text-[13px]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8] sm:hidden"
              />
              <span>{t.hero.kicker}</span>
            </p>

            {/* Primary Display Headline */}
            <h1 className="font-display text-[2.35rem] font-bold leading-[1.04] tracking-tight text-white text-balance sm:text-6xl lg:text-7xl">
              {name}
            </h1>

            {/* Lead Copy */}
            <p className="max-w-xl text-[15px] leading-7 text-slate-300 sm:text-lg sm:leading-8">
              {t.hero.lead || bio}
            </p>

            {/* Specification Note */}
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-slate-300 tabular-nums sm:gap-x-4 sm:gap-y-1.5 sm:text-[13px] sm:text-slate-400">
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                SwiftUI · Flutter · Python
              </span>
              <span aria-hidden="true" className="hidden text-slate-600 sm:inline">
                ·
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                Node.js &amp; FastAPI
              </span>
              <span aria-hidden="true" className="hidden text-slate-600 sm:inline">
                ·
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                Web3 &amp; AI/CV
              </span>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={onScrollToProjects}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0052A5] px-5 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 shadow-[0_10px_28px_rgba(0,82,165,0.45)] transition-all active:scale-[0.98] hover:bg-[#1E90FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:min-h-[46px] sm:w-auto sm:rounded-lg sm:shadow-none sm:active:scale-100"
              >
                <span>{t.hero.viewProjects}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onScrollToAbout}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-slate-200 whitespace-nowrap shrink-0 transition-all active:scale-[0.98] hover:border-[#38BDF8]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:min-h-[46px] sm:w-auto sm:rounded-lg sm:active:scale-100"
              >
                <span>{t.hero.aboutStack}</span>
                <ArrowDown className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Desktop Right-Side Compact Status & Telemetry Card (balances wide viewports) */}
          <aside className="m5-card hidden flex-col gap-5 rounded-2xl p-6 lg:flex">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-slate-200">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>{t.hero.statusOpen}</span>
              </span>
              {astanaTime && (
                <span
                  className="font-mono text-xs text-slate-400 tabular-nums"
                  title={t.hero.localTime}
                >
                  {astanaTime}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
              <span>{t.hero.basedIn}</span>
            </div>

            <div className="space-y-2 border-y border-white/10 py-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                {t.hero.focusLabel}
              </p>
              <ul className="space-y-1.5 text-sm text-slate-200">
                {t.hero.focusItems.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-[#38BDF8] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
              <div className="flex items-center gap-5">
                <div>
                  <p className="text-lg font-semibold text-white">
                    {loading ? "—" : publicRepos}
                  </p>
                  <p className="text-[11px] text-slate-400">{t.hero.repos}</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-white">
                    {loading ? "—" : totalStars}
                  </p>
                  <p className="text-[11px] text-slate-400">{t.hero.stars}</p>
                </div>
              </div>
              <a
                href={CONTACT_LINKS.telegram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-[#38BDF8]/60 hover:text-white"
              >
                <span>Telegram</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
