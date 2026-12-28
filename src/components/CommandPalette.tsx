import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Compass,
  Copy,
  FileText,
  FolderGit2,
  Languages,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { ARCHIVE_LINKS } from "../data/cvData";
import { useLang } from "../i18n/LangContext";
import { CONTACT_LINKS } from "../services/github";
import type { PortfolioProject } from "../services/githubParser";
import { useTheme } from "../theme/ThemeContext";
import { NAV_ITEMS } from "./Navbar";

interface CommandItem {
  id: string;
  group: "nav" | "projects" | "actions";
  label: string;
  meta?: string;
  keywords: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: PortfolioProject[];
  onNavigate: (sectionId: string) => void;
  onSelectProject: (project: PortfolioProject) => void;
  onOpenResume: () => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  onNavigate,
  onSelectProject,
  onOpenResume,
}: CommandPaletteProps) {
  const { lang, setLang, t } = useLang();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<CommandItem[]>(() => {
    const navCmds: CommandItem[] = NAV_ITEMS.map((item) => ({
      id: `nav-${item.id}`,
      group: "nav",
      label: t.nav[item.key],
      meta: `#${item.id}`,
      keywords: `${item.id} ${t.nav[item.key]}`,
      action: () => {
        onClose();
        onNavigate(item.id);
      },
    }));

    const projectCmds: CommandItem[] = projects.slice(0, 10).map((p) => ({
      id: `proj-${p.id}`,
      group: "projects",
      label: p.displayName,
      meta: p.language,
      keywords: `${p.name} ${p.displayName} ${p.language} ${p.tags.join(" ")}`,
      action: () => {
        onClose();
        onSelectProject(p);
      },
    }));

    const actionCmds: CommandItem[] = [
      {
        id: "act-pdf",
        group: "actions",
        label: t.palette.openPdf,
        meta: "A4 PDF",
        keywords: "pdf cv resume print download резюме",
        action: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: "act-email",
        group: "actions",
        label: t.palette.copyEmail,
        meta: CONTACT_LINKS.email,
        keywords: "email mail contact почта",
        action: () => {
          navigator.clipboard?.writeText(CONTACT_LINKS.email).catch(() => {});
          onClose();
        },
      },
      {
        id: "act-theme",
        group: "actions",
        label: t.palette.toggleTheme,
        meta: theme === "dark" ? "Light" : "Dark",
        keywords: "theme dark light тема",
        action: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: "act-lang",
        group: "actions",
        label: t.palette.switchLang,
        meta: lang === "en" ? "RU" : "EN",
        keywords: "language english russian язык",
        action: () => {
          setLang(lang === "en" ? "ru" : "en");
          onClose();
        },
      },
      {
        id: "act-m5",
        group: "actions",
        label: t.palette.openM5Archive,
        meta: "/m5-showroom/",
        keywords: "bmw m5 showroom archive legacy беха",
        action: () => {
          window.open(ARCHIVE_LINKS.m5Showroom, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ];

    return [...actionCmds, ...navCmds, ...projectCmds];
  }, [lang, onClose, onNavigate, onOpenResume, onSelectProject, projects, setLang, t, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) || i.keywords.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, filtered, onClose, open]);

  if (!open) return null;

  const renderIcon = (item: CommandItem) => {
    if (item.id === "act-pdf") return <FileText className="h-4 w-4" />;
    if (item.id === "act-email") return <Copy className="h-4 w-4" />;
    if (item.id === "act-theme")
      return theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />;
    if (item.id === "act-lang") return <Languages className="h-4 w-4" />;
    if (item.id === "act-m5") return <ArrowUpRight className="h-4 w-4" />;
    if (item.group === "projects") return <FolderGit2 className="h-4 w-4" />;
    return <Compass className="h-4 w-4" />;
  };

  return createPortal(
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="cv-card w-full max-w-lg overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <Search
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--ink-muted)" }}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.palette.placeholder}
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--ink-muted)]"
          />
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
            style={{
              backgroundColor: "var(--surface-subtle)",
              borderColor: "var(--border)",
              color: "var(--ink-muted)",
            }}
          >
            ESC
          </kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p
              className="py-8 text-center text-sm"
              style={{ color: "var(--ink-muted)" }}
            >
              {t.palette.empty}
            </p>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.action}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors"
                  style={{
                    backgroundColor: selected
                      ? "var(--surface-subtle)"
                      : "transparent",
                    color: selected ? "var(--ink)" : "var(--ink-secondary)",
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      style={{
                        color: selected ? "var(--accent)" : "var(--ink-muted)",
                      }}
                    >
                      {renderIcon(item)}
                    </span>
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  {item.meta && (
                    <span
                      className="shrink-0 font-mono text-[11px]"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {item.meta}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div
          className="flex items-center justify-between border-t px-4 py-2 font-mono text-[10px]"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface-subtle)",
            color: "var(--ink-muted)",
          }}
        >
          <span>↑↓ {t.palette.move}</span>
          <span>↵ {t.palette.select}</span>
          <span>ESC {t.palette.close}</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
