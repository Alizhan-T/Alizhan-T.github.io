import { Moon, Sun } from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import { useLang } from "../i18n/LangContext";

/** Compact dark / light theme toggle button matching LangSwitch height & surface */
export function ThemeSwitch({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLang();
  const isLight = theme === "light";
  const label = isLight ? t.nav.themeToDark : t.nav.themeToLight;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-testid="theme-switch"
      aria-label={label}
      title={label}
      className={`theme-switch-btn inline-flex h-[34px] w-[34px] items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#38BDF8]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${className}`}
    >
      {isLight ? (
        <Moon className="h-4 w-4 text-[#0052A5]" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
      )}
    </button>
  );
}
