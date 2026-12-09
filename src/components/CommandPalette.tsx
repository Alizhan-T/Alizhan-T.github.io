import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Compass,
  Copy,
  Globe,
  Moon,
  RotateCcw,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useTheme } from "../theme/ThemeContext";
import { CONTACT_LINKS } from "../services/github";
import type { PortfolioProject } from "../services/githubParser";
import { NAV_ITEMS } from "./Navbar";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: PortfolioProject[];
  onNavigate: (sectionId: string) => void;
  onSelectProject: (project: PortfolioProject) => void;
  onReplayIntro: () => void;
}

interface PaletteItem {
  id: string;
  group: "navigation" | "projects" | "actions";
  label: string;
  hint?: string;
  keywords: string;
  icon: "nav" | "project" | "theme" | "lang" | "copy" | "replay" | "link";
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  onNavigate,
  onSelectProject,
  onReplayIntro,
}: CommandPaletteProps) {
  const { t, lang, setLang } = useLang();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(CONTACT_LINKS.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => {
      setCopied(false);
      onClose();
    }, 550);
  };

  const items = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = NAV_ITEMS.map((item) => {
      const label = t.nav[item.id as "hero" | "about" | "stack" | "projects" | "contact"];
      return {
        id: `nav-${item.id}`,
        group: "navigation",
        label,
        hint: `#${item.id}`,
        keywords: `${item.id} ${item.label} ${label} section navigate`,
        icon: "nav",
        run: () => {
          onClose();
          onNavigate(item.id);
        },
      };
    });

    const projectItems: PaletteItem[] = projects.slice(0, 8).map((p) => ({
      id: `proj-${p.id}`,
      group: "projects",
      label: p.name,
      hint: p.language,
      keywords: `${p.name} ${p.language} ${p.category} ${p.tags.join(" ")} ${p.description}`,
      icon: "project",
      run: () => {
        onClose();
        onSelectProject(p);
      },
    }));

    const actionItems: PaletteItem[] = [
      {
        id: "act-theme",
        group: "actions",
        label: isLight ? t.nav.themeToDark : t.nav.themeToLight,
        hint: isLight ? "Dark" : "Bone",
        keywords: "theme dark light bone ivory mode switch тема светлая темная",
        icon: "theme",
        run: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: "act-lang",
        group: "actions",
        label: lang === "en" ? "Switch language to Русский" : "Переключить язык на English",
        hint: lang === "en" ? "RU" : "EN",
        keywords: "language lang english russian язык русский английский",
        icon: "lang",
        run: () => {
          setLang(lang === "en" ? "ru" : "en");
          onClose();
        },
      },
      {
        id: "act-email",
        group: "actions",
        label: copied ? `${t.contact.copied}: ${CONTACT_LINKS.email}` : `${t.palette.copyEmail} (${CONTACT_LINKS.email})`,
        hint: "Email",
        keywords: "email mail copy contact почта скопировать",
        icon: "copy",
        run: handleCopyEmail,
      },
      {
        id: "act-replay",
        group: "actions",
        label: t.nav.replay,
        hint: "BMW M5",
        keywords: "replay intro bmw m5 animation интро повторить",
        icon: "replay",
        run: () => {
          onClose();
          onReplayIntro();
        },
      },
      {
        id: "act-github",
        group: "actions",
        label: "GitHub · Alizhan-T",
        hint: "External",
        keywords: "github profile repos code гитхаб",
        icon: "link",
        run: () => {
          window.open(CONTACT_LINKS.github, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "act-telegram",
        group: "actions",
        label: "Telegram · @alizhnn",
        hint: "External",
        keywords: "telegram tg chat contact телеграм",
        icon: "link",
        run: () => {
          window.open(CONTACT_LINKS.telegram, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ];

    return [...navItems, ...projectItems, ...actionItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects, t, lang, isLight, copied, onClose, onNavigate, onSelectProject, onReplayIntro, toggleTheme, setLang]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.keywords.toLowerCase().includes(q) ||
        (it.hint && it.hint.toLowerCase().includes(q)),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
      setCopied(false);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        filtered[activeIdx]?.run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIdx, onClose]);

  if (!open) return null;

  const renderIcon = (kind: PaletteItem["icon"]) => {
    const cls = "h-4 w-4 shrink-0";
    switch (kind) {
      case "nav":
        return <Compass className={cls} aria-hidden="true" />;
      case "project":
        return <Code2 className={cls} aria-hidden="true" />;
      case "theme":
        return isLight ? <Moon className={cls} aria-hidden="true" /> : <Sun className={cls} aria-hidden="true" />;
      case "lang":
        return <Globe className={cls} aria-hidden="true" />;
      case "copy":
        return copied ? <Check className={cls} aria-hidden="true" /> : <Copy className={cls} aria-hidden="true" />;
      case "replay":
        return <RotateCcw className={cls} aria-hidden="true" />;
      case "link":
        return <ArrowUpRight className={cls} aria-hidden="true" />;
    }
  };

  const groups: Array<{ key: PaletteItem["group"]; title: string }> = [
    { key: "navigation", title: t.palette.navGroup },
    { key: "projects", title: t.palette.projectsGroup },
    { key: "actions", title: t.palette.actionsGroup },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.palette.placeholder}
      data-testid="command-palette"
      className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 backdrop-blur-sm transition-opacity ${
          isLight ? "bg-stone-900/35" : "bg-black/65"
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl ${
          isLight
            ? "border-stone-900/12 bg-[#FAF8F3] text-stone-900 shadow-[0_24px_70px_rgba(28,25,23,0.22)]"
            : "border-white/15 bg-[#0B0F17] text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
        }`}
      >
        {/* Search Input Header */}
        <div
          className={`flex items-center gap-3 border-b px-4 py-3.5 ${
            isLight ? "border-stone-900/10" : "border-white/10"
          }`}
        >
          <Search
            className={`h-4 w-4 shrink-0 ${isLight ? "text-stone-500" : "text-slate-400"}`}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.palette.placeholder}
            className={`w-full bg-transparent text-sm outline-none ${
              isLight
                ? "text-stone-900 placeholder:text-stone-500"
                : "text-white placeholder:text-slate-400"
            }`}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.palette.close}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              isLight
                ? "text-stone-500 hover:bg-stone-900/10 hover:text-stone-900"
                : "text-slate-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filtered Results */}
        <div className="max-h-[58vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p
              className={`px-4 py-8 text-center font-mono text-xs ${
                isLight ? "text-stone-500" : "text-slate-400"
              }`}
            >
              {t.palette.empty}
            </p>
          ) : (
            groups.map((grp) => {
              const groupItems = filtered.filter((item) => item.group === grp.key);
              if (groupItems.length === 0) return null;
              return (
                <div key={grp.key} className="mb-2 last:mb-0">
                  <p
                    className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider ${
                      isLight ? "text-stone-500" : "text-slate-400"
                    }`}
                  >
                    {grp.title}
                  </p>
                  {groupItems.map((item) => {
                    const idx = filtered.indexOf(item);
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={item.run}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                          isActive
                            ? isLight
                              ? "bg-[#0052A5] text-white"
                              : "bg-[#0052A5] text-white"
                            : isLight
                              ? "text-stone-800 hover:bg-stone-900/5"
                              : "text-slate-200 hover:bg-white/5"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={
                              isActive
                                ? "text-sky-200"
                                : isLight
                                  ? "text-[#0052A5]"
                                  : "text-[#38BDF8]"
                            }
                          >
                            {renderIcon(item.icon)}
                          </span>
                          <span className="truncate font-medium">{item.label}</span>
                        </span>
                        {item.hint && (
                          <span
                            className={`shrink-0 font-mono text-[11px] ${
                              isActive
                                ? "text-sky-100/90"
                                : isLight
                                  ? "text-stone-500"
                                  : "text-slate-400"
                            }`}
                          >
                            {item.hint}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer keyboard hints */}
        <div
          className={`flex items-center justify-between border-t px-4 py-2 font-mono text-[11px] ${
            isLight
              ? "border-stone-900/10 text-stone-500"
              : "border-white/10 text-slate-400"
          }`}
        >
          <span>↑↓ {t.palette.move} · ↵ {t.palette.select}</span>
          <span>ESC {t.palette.close}</span>
        </div>
      </div>
    </div>
  );
}
