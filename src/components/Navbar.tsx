import { useEffect, useState } from "react";
import { FileText, Menu, Moon, Search, Sun, X } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useTheme } from "../theme/ThemeContext";

export const NAV_ITEMS = [
  { id: "overview", key: "overview" },
  { id: "projects", key: "projects" },
  { id: "experience", key: "experience" },
  { id: "skills", key: "skills" },
  { id: "contact", key: "contact" },
] as const;

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenPalette: () => void;
  onOpenResume: () => void;
}

export function Navbar({
  activeSection,
  onNavigate,
  onOpenPalette,
  onOpenResume,
}: NavbarProps) {
  const { lang, setLang, t } = useLang();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className="no-print sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: "var(--nav-bg)",
        borderColor: "var(--border)",
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Monogram */}
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("overview");
          }}
          className="inline-flex items-center gap-2.5 rounded-lg py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-semibold tracking-tight"
            style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
          >
            AT
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Alizhan Toleukhan
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className="relative rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors"
                style={{
                  color: active ? "var(--ink)" : "var(--ink-muted)",
                  backgroundColor: active ? "var(--surface-subtle)" : "transparent",
                }}
              >
                {t.nav[item.key]}
              </a>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Cmd+K Search */}
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label={t.nav.search}
            className="hidden h-8 items-center gap-2 rounded-lg border px-2.5 font-mono text-[11px] transition-colors lg:inline-flex"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--ink-muted)",
            }}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.search}</span>
            <kbd
              className="rounded px-1 py-0.5 text-[10px]"
              style={{
                backgroundColor: "var(--surface-subtle)",
                color: "var(--ink-secondary)",
              }}
            >
              ⌘K
            </kbd>
          </button>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label={t.nav.language}
            className="inline-flex h-8 items-center rounded-lg border p-0.5 font-mono text-[11px]"
            style={{
              backgroundColor: "var(--surface-subtle)",
              borderColor: "var(--border)",
            }}
          >
            {(["en", "ru"] as const).map((code) => {
              const selected = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={selected}
                  className="rounded-md px-2 py-1 font-medium uppercase transition-colors"
                  style={{
                    backgroundColor: selected ? "var(--surface)" : "transparent",
                    color: selected ? "var(--ink)" : "var(--ink-muted)",
                    boxShadow: selected ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                  }}
                >
                  {code}
                </button>
              );
            })}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.nav.themeToLight : t.nav.themeToDark}
            title={theme === "dark" ? t.nav.themeToLight : t.nav.themeToDark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--ink-secondary)",
            }}
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {/* Primary PDF CV Button */}
          <button
            type="button"
            onClick={onOpenResume}
            className="cv-btn-primary hidden h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium sm:inline-flex"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.pdfCv}</span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={menuOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border md:hidden"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--ink)",
            }}
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div
          className="border-t px-4 pb-4 pt-3 md:hidden"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium"
                  style={{
                    backgroundColor: active ? "var(--surface-subtle)" : "transparent",
                    color: active ? "var(--ink)" : "var(--ink-secondary)",
                  }}
                >
                  {t.nav[item.key]}
                </a>
              );
            })}
          </nav>

          <div className="mt-3 flex gap-2 border-t pt-3" style={{ borderColor: "var(--border)" }}>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenResume();
              }}
              className="cv-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 text-xs font-medium"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.pdfCv}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenPalette();
              }}
              className="cv-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 font-mono text-xs"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>⌘K</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
