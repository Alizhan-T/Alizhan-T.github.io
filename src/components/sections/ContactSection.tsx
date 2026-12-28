import { useState } from "react";
import { ArrowUpRight, Check, Copy, FileText, Mail } from "lucide-react";
import { ARCHIVE_LINKS } from "../../data/cvData";
import { useLang } from "../../i18n/LangContext";
import { CONTACT_LINKS } from "../../services/github";

interface ContactSectionProps {
  onOpenResume: () => void;
}

export function ContactSection({ onOpenResume }: ContactSectionProps) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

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

  return (
    <section
      id="contact"
      className="scroll-mt-16 py-14 pb-[max(3rem,env(safe-area-inset-bottom))] sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="cv-card rounded-2xl p-6 sm:p-10">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-3 lg:col-span-7">
              <p
                className="font-mono text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--accent)" }}
              >
                {t.contact.eyebrow}
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                {t.contact.title}
              </h2>
              <p
                className="max-w-xl text-[15px] leading-7"
                style={{ color: "var(--ink-secondary)" }}
              >
                {t.contact.text}
              </p>
            </div>

            {/* Right Direct Actions */}
            <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
              <div className="flex flex-wrap gap-2.5 lg:justify-end">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="cv-btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-4 font-mono text-xs font-medium"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>
                        {t.contact.copied}: {CONTACT_LINKS.email}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{CONTACT_LINKS.email}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenResume}
                  className="cv-btn-secondary inline-flex h-11 items-center gap-2 rounded-xl px-4 text-xs font-medium"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.contact.openPdf}</span>
                </button>
              </div>

              <div
                className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-mono text-xs"
                style={{ color: "var(--ink-secondary)" }}
              >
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
                  href={CONTACT_LINKS.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
                >
                  <span>GitHub</span>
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
                <a
                  href={`mailto:${CONTACT_LINKS.email}`}
                  className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>

          {/* Footer Bar with subtle link to the archived BMW M5 showroom */}
          <footer
            className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5 font-mono text-xs"
            style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© {new Date().getFullYear()} Alizhan Toleukhan</span>
              <span aria-hidden="true">·</span>
              <span>{t.contact.locationFooter}</span>
            </div>

            <a
              href={ARCHIVE_LINKS.m5Showroom}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              style={{
                backgroundColor: "var(--surface-subtle)",
                borderColor: "var(--border)",
                color: "var(--ink-secondary)",
              }}
            >
              <span>
                {t.contact.archiveLabel}: {t.contact.archiveTitle}
              </span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </footer>
        </div>
      </div>
    </section>
  );
}
