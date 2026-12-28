import { useCallback, useEffect, useState } from "react";
import { CommandPalette } from "./components/CommandPalette";
import { NAV_ITEMS, Navbar } from "./components/Navbar";
import { PrintResumeSheet, ResumeModal } from "./components/ResumeModal";
import { ScrollProgress } from "./components/ScrollProgress";
import { ContactSection } from "./components/sections/ContactSection";
import { ExperienceSection } from "./components/sections/ExperienceSection";
import { HeroSection } from "./components/sections/HeroSection";
import { ProjectsSection } from "./components/sections/ProjectsSection";
import { SkillsSection } from "./components/sections/SkillsSection";
import { useLang } from "./i18n/LangContext";
import {
  createFallbackPortfolioData,
  loadGitHubPortfolio,
  type GitHubPortfolioData,
} from "./services/github";
import type { PortfolioProject } from "./services/githubParser";

export default function App() {
  const { t } = useLang();
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [githubData, setGithubData] = useState<GitHubPortfolioData>(() =>
    createFallbackPortfolioData(),
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(
    null,
  );

  // Sync live GitHub profile & repositories in background
  useEffect(() => {
    let active = true;
    loadGitHubPortfolio().then((data) => {
      if (active) setGithubData(data);
    });
    return () => {
      active = false;
    };
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock background scroll while a modal is open
  const modalLocked = Boolean(selectedProject) || paletteOpen || resumeOpen;
  useEffect(() => {
    if (modalLocked) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalLocked]);

  // Active section highlight on scroll
  useEffect(() => {
    let raf = 0;
    const updateActive = () => {
      raf = 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveSection(NAV_ITEMS[NAV_ITEMS.length - 1].id);
        return;
      }
      const midY = window.scrollY + window.innerHeight * 0.32;
      let current: string = NAV_ITEMS[0].id;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= midY) current = item.id;
      }
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateActive);
    };
    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <>
      <div className="no-print relative min-h-screen">
        <a
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("projects");
          }}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
          style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
        >
          {t.skipToContent}
        </a>

        <ScrollProgress />

        <Navbar
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />

        <main id="main">
          <HeroSection
            data={githubData}
            onScrollToProjects={() => scrollToSection("projects")}
            onOpenResume={() => setResumeOpen(true)}
          />

          <ProjectsSection
            projects={githubData.projects}
            activeModalProject={selectedProject}
            onOpenModalProject={setSelectedProject}
          />

          <ExperienceSection />

          <SkillsSection languages={githubData.languages} />

          <ContactSection onOpenResume={() => setResumeOpen(true)} />
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={githubData.projects}
        onNavigate={scrollToSection}
        onSelectProject={(project) => {
          scrollToSection("projects");
          setSelectedProject(project);
        }}
        onOpenResume={() => setResumeOpen(true)}
      />

      <ResumeModal
        open={resumeOpen}
        data={githubData}
        onClose={() => setResumeOpen(false)}
      />

      <PrintResumeSheet data={githubData} />
    </>
  );
}
