import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { RotateCcw } from "lucide-react";
import { applyGpuSurfaceClass } from "./three/glCaps";
import { useLang } from "./i18n/LangContext";
import { IntroOverlay } from "./components/IntroOverlay";
import { ScrollProgress } from "./components/ScrollProgress";
import {
  INTRO_FADE_DURATION_MS,
  INTRO_SEEN_STORAGE_KEY,
} from "./components/introTiming";
import {
  createFallbackPortfolioData,
  loadGitHubPortfolio,
  type GitHubPortfolioData,
} from "./services/github";
import type { PortfolioProject } from "./services/githubParser";
import { CommandPalette } from "./components/CommandPalette";
import { Navbar, NAV_ITEMS } from "./components/Navbar";
import { HeroSection } from "./components/sections/HeroSection";
import { AboutSection } from "./components/sections/AboutSection";
import { ProjectsSection } from "./components/sections/ProjectsSection";
import { ContactSection } from "./components/sections/ContactSection";
import AmbientCodeParticles from "./three/AmbientCodeParticles";

// Tech Stack carousel loads on demand once the intro hands over
const StackSection = lazy(() =>
  import("./components/sections/StackSection").then((m) => ({ default: m.StackSection })),
);

type IntroPhase = "playing" | "fading" | "done";

function resolveInitialIntroPhase(): IntroPhase {
  const params = new URLSearchParams(window.location.search);
  if (params.get("intro") === "1") return "playing";
  if (params.get("skipIntro") === "1" || params.get("autostart") === "1") {
    return "done";
  }

  // Play the BMW intro once per browser session so F5 reloads open the portfolio immediately
  try {
    if (window.sessionStorage.getItem(INTRO_SEEN_STORAGE_KEY) === "1") {
      return "done";
    }
  } catch {
    // Ignore restricted sessionStorage contexts
  }

  return "playing";
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, "1");
  } catch {
    // Ignore restricted sessionStorage contexts
  }
}

export default function App() {
  const { t } = useLang();
  const lenisRef = useRef<Lenis | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const githubRequestedRef = useRef(false);

  const [introPhase, setIntroPhase] = useState<IntroPhase>(() =>
    resolveInitialIntroPhase(),
  );
  const [replayKey, setReplayKey] = useState(0);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [githubData, setGithubData] = useState<GitHubPortfolioData>(() =>
    createFallbackPortfolioData(),
  );
  const [githubLoading, setGithubLoading] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (introPhase === "playing") return;
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [introPhase]);

  // Mount our ultra-light (~4 KB) native WebGL2 code background the instant the intro starts dissolving so it reveals seamlessly underneath with zero pop-in
  const [ambientOn, setAmbientOn] = useState(
    () => resolveInitialIntroPhase() !== "playing",
  );
  useEffect(() => {
    if (introPhase !== "playing") setAmbientOn(true);
  }, [introPhase]);

  // Detect GPU vs software WebGL once for surface styling
  useEffect(() => {
    applyGpuSurfaceClass();
  }, []);

  // Load live GitHub profile + README.md + repositories once the intro hands over so GitHub API never steals bandwidth from the intro video
  useEffect(() => {
    if (introPhase === "playing" || githubRequestedRef.current) return;
    githubRequestedRef.current = true;
    let active = true;
    loadGitHubPortfolio()
      .then((data) => {
        if (active) setGithubData(data);
      })
      .finally(() => {
        if (active) setGithubLoading(false);
      });
    return () => {
      active = false;
    };
  }, [introPhase]);

  // Lock page scroll while intro is playing or an overlay modal/palette is open
  const scrollLocked =
    introPhase === "playing" || Boolean(selectedProject) || paletteOpen;
  useEffect(() => {
    if (scrollLocked) {
      document.body.style.overflow = "hidden";
      lenisRef.current?.stop();
    } else {
      document.body.style.overflow = "";
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [scrollLocked]);

  // Smooth 700ms dissolve out of the intro overlay into Hero
  const beginIntroFade = useCallback(() => {
    setIntroPhase((prev) => {
      if (prev !== "playing") return prev;
      markIntroSeen();
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
      fadeTimerRef.current = window.setTimeout(() => {
        setIntroPhase("done");
        fadeTimerRef.current = null;
      }, INTRO_FADE_DURATION_MS);
      return "fading";
    });
  }, []);

  // Replay Intro cleanly from anywhere in the portfolio
  const handleReplayIntro = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    setReplayKey((k) => k + 1);
    setIntroPhase("playing");
  }, []);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  // Escape key skips active intro immediately
  useEffect(() => {
    if (introPhase !== "playing") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        beginIntroFade();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [introPhase, beginIntroFade]);

  // Lenis smooth scroll + active section tracking
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    const useLenis = !reducedMotion && !isTouchDevice;

    const lenis = useLenis
      ? new Lenis({
          duration: 1.0,
          smoothWheel: true,
          wheelMultiplier: 0.95,
        })
      : null;
    lenisRef.current = lenis;

    if (scrollLocked && lenis) {
      lenis.stop();
    }

    // Cache section top offsets on resize instead of querying offsetTop on every scroll frame
    let sectionOffsets: Array<{ id: string; top: number }> = [];
    const measureSections = () => {
      sectionOffsets = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        return { id: item.id, top: el ? el.offsetTop : Number.POSITIVE_INFINITY };
      });
    };

    let activeNavId = NAV_ITEMS[0].id;
    const updateActiveNav = () => {
      const midY = window.scrollY + window.innerHeight * 0.42;
      let currentId = NAV_ITEMS[0].id;
      for (let i = 0; i < sectionOffsets.length; i++) {
        if (sectionOffsets[i].top <= midY) {
          currentId = sectionOffsets[i].id;
        }
      }
      if (currentId !== activeNavId) {
        activeNavId = currentId;
        setActiveSection(currentId);
      }
    };

    let navRaf = 0;
    const scheduleNavUpdate = () => {
      if (!navRaf) {
        navRaf = requestAnimationFrame(() => {
          navRaf = 0;
          updateActiveNav();
        });
      }
    };

    let lenisRaf = 0;
    const tick = (time: number) => {
      lenis?.raf(time);
      lenisRaf = window.requestAnimationFrame(tick);
    };

    if (lenis) {
      lenis.on("scroll", () => {
        scheduleNavUpdate();
      });
      lenisRaf = window.requestAnimationFrame(tick);
    } else {
      window.addEventListener("scroll", scheduleNavUpdate, { passive: true });
    }

    const onResize = () => {
      measureSections();
      scheduleNavUpdate();
    };
    window.addEventListener("resize", onResize, { passive: true });

    const ro = new ResizeObserver(() => {
      lenis?.resize();
      measureSections();
      scheduleNavUpdate();
    });
    const mainEl = document.querySelector("main");
    if (mainEl) ro.observe(mainEl);

    measureSections();
    updateActiveNav();

    return () => {
      ro.disconnect();
      if (navRaf) cancelAnimationFrame(navRaf);
      if (lenisRaf) cancelAnimationFrame(lenisRaf);
      window.removeEventListener("resize", onResize);
      if (lenis) {
        lenis.destroy();
      } else {
        window.removeEventListener("scroll", scheduleNavUpdate);
      }
      lenisRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(el, {
        immediate: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const introPlaying = introPhase === "playing";
  const introMounted = introPhase !== "done";

  return (
    <div
      className="relative min-h-screen bg-[#04060A] text-slate-100"
      data-intro-phase={introPhase}
    >
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection("about");
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-[#0052A5] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {t.skipToContent}
      </a>
      {/* Persistent Crisp Code-Line Background Layer (always beneath z-10 content cards) */}
      {ambientOn && <AmbientCodeParticles />}

      {/* Fullscreen Short Video Intro Overlay (pure quality on #000000, unmounts completely after 500ms fade) */}
      {introMounted && (
        <IntroOverlay
          fading={introPhase === "fading"}
          replayKey={replayKey}
          onBeginFade={beginIntroFade}
        />
      )}

      {/* Minimalist 3-Zone Top Navigation Bar */}
      <div
        className={`transition-opacity duration-[750ms] delay-100 ${
          introPlaying ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <Navbar
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onReplayIntro={handleReplayIntro}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      </div>

      {/* Portfolio Content Sections (smooth entrance as intro dissolves) */}
      <main
        id="main"
        className={`relative z-10 transition-[opacity,transform] duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          introPlaying
            ? "pointer-events-none translate-y-4 opacity-0"
            : "opacity-100"
        }`}
      >
        <HeroSection
          name={githubData.profile.name}
          bio={githubData.profile.bio}
          onScrollToAbout={() => scrollToSection("about")}
          onScrollToProjects={() => scrollToSection("projects")}
        />

        <AboutSection data={githubData} loading={githubLoading} />

        {introPhase !== "playing" ? (
          <Suspense fallback={<section id="stack" aria-hidden="true" className="min-h-[600px] sm:min-h-[720px]" />}>
            <StackSection readmeSkills={githubData.readme.skills} />
          </Suspense>
        ) : (
          <section id="stack" aria-hidden="true" className="min-h-[600px] sm:min-h-[720px]" />
        )}

        <ProjectsSection
          projects={githubData.projects}
          loading={githubLoading}
          activeModalProject={selectedProject}
          onOpenModalProject={setSelectedProject}
        />

        <ContactSection onReplayIntro={handleReplayIntro} />
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={githubData.projects}
        onNavigate={scrollToSection}
        onSelectProject={(project) => {
          scrollToSection("projects");
          setSelectedProject(project);
        }}
        onReplayIntro={handleReplayIntro}
      />

      {introPhase === "done" && <ScrollProgress />}

      {/* Desktop Discreet "Replay Intro" Mini-Button (on mobile, lives cleanly inside Navbar menu & Contact footer) */}
      {introPhase === "done" && (
        <button
          type="button"
          onClick={handleReplayIntro}
          data-testid="replay-intro-btn"
          className="fixed bottom-5 right-5 z-30 hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#04060A]/80 px-3 py-1.5 font-mono text-[11px] text-slate-400 transition-colors hover:border-[#38BDF8]/50 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] md:inline-flex"
          title={t.nav.replay}
        >
          <RotateCcw className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
          <span>{t.nav.replay}</span>
        </button>
      )}
    </div>
  );
}
