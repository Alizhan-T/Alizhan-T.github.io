import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, RotateCcw } from "lucide-react";
import { CONTACT_LINKS } from "../../services/github";
import { MODEL_CREDIT } from "../modelIntroConfig";
import { useLang } from "../../i18n/LangContext";

interface ContactSectionProps {
  onReplayIntro: () => void;
}

export function ContactSection({ onReplayIntro }: ContactSectionProps) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_LINKS.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement("textarea");
      input.value = CONTACT_LINKS.email;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      } finally {
        document.body.removeChild(input);
      }
    }
  };

  return (
    <section
      id="contact"
      className="relative flex flex-col justify-end py-14 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="m5-card rounded-2xl p-5 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-3">
              <p className="font-mono text-xs text-[#38BDF8]">{t.contact.label}</p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white text-balance sm:text-4xl">
                {t.contact.title}
              </h2>
              <p className="text-[15px] leading-7 text-slate-300">
                {t.contact.text}
              </p>
            </div>

            {/* Direct Channels + One-Click Email Copy */}
            <div className="flex flex-col gap-3 sm:items-end">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0052A5] px-4 py-2.5 font-mono text-xs font-medium text-white whitespace-nowrap shrink-0 shadow-[0_10px_28px_rgba(0,82,165,0.42)] transition-all active:scale-[0.98] hover:bg-[#1E90FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:min-h-0 sm:w-auto sm:rounded-lg sm:shadow-none sm:active:scale-100"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-sky-200" aria-hidden="true" />
                      <span>{t.contact.copied}: {CONTACT_LINKS.email}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{CONTACT_LINKS.email}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1 font-mono text-xs text-slate-200 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2.5 sm:text-slate-300">
                <a
                  href={CONTACT_LINKS.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-between gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition-colors active:bg-white/10 hover:text-[#38BDF8] sm:min-h-0 sm:justify-start sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8] sm:text-current" aria-hidden="true" />
                </a>
                <a
                  href={CONTACT_LINKS.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-between gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition-colors active:bg-white/10 hover:text-[#38BDF8] sm:min-h-0 sm:justify-start sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <span>Telegram</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8] sm:text-current" aria-hidden="true" />
                </a>
                <a
                  href={CONTACT_LINKS.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-between gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition-colors active:bg-white/10 hover:text-[#38BDF8] sm:min-h-0 sm:justify-start sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8] sm:text-current" aria-hidden="true" />
                </a>
                <a
                  href={`mailto:${CONTACT_LINKS.email}`}
                  className="inline-flex min-h-[44px] items-center justify-between gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition-colors active:bg-white/10 hover:text-[#38BDF8] sm:min-h-0 sm:justify-start sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <span>{t.contact.mail}</span>
                  <Mail className="h-3.5 w-3.5 text-[#38BDF8] sm:order-first sm:text-current" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 font-mono text-xs text-slate-400">
            <span>© {new Date().getFullYear()} Alizhan Toleukhan</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#38BDF8] md:hidden"
              >
                <RotateCcw className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                <span>{t.nav.replay}</span>
              </button>
              <span className="hidden sm:inline">
                {t.contact.footerNote}
              </span>
            </div>
          </footer>
          <p className="mt-3 font-mono text-xs leading-relaxed text-slate-400">
            {t.contact.modelLead} “{MODEL_CREDIT.title}” {t.contact.modelBy}{" "}
            <a href={MODEL_CREDIT.authorUrl} target="_blank" rel="noreferrer" className="underline hover:text-[#38BDF8]">
              {MODEL_CREDIT.author}
            </a>{" "}
            (
            <a href={MODEL_CREDIT.sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-[#38BDF8]">
              Sketchfab
            </a>
            ), {t.contact.modelUnder}{" "}
            <a href={MODEL_CREDIT.licenseUrl} target="_blank" rel="noreferrer" className="underline hover:text-[#38BDF8]">
              {MODEL_CREDIT.license}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
