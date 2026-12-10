import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type TouchEvent,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TechIcon } from "./TechIcons";
import { useLang } from "../../i18n/LangContext";
import { useTheme } from "../../theme/ThemeContext";
import {
  DEFAULT_ACTIVE_STACK_INDEX,
  DESKTOP_ORBIT_CONFIG,
  MOBILE_ORBIT_CONFIG,
  NEUTRAL_TILT,
  TABLET_ORBIT_CONFIG,
  TECH_STACK_CARDS,
  computeCardTilt,
  computeOrbitPose,
  getFrontCardIndex,
  shortestAngleDelta,
  targetPhaseForIndex,
  type CardTilt,
  type OrbitConfig,
} from "./stackCoverflowMath";

// Calm, luxurious orbital speed (~24s per full 6-card revolution, ~4s per tech card)
const AUTO_ORBIT_SPEED_RAD_PER_SEC = -0.26;
const CARD_COUNT = TECH_STACK_CARDS.length;

function resolveOrbitConfig(width: number): OrbitConfig {
  if (width >= 1024) return DESKTOP_ORBIT_CONFIG;
  if (width >= 640) return TABLET_ORBIT_CONFIG;
  return MOBILE_ORBIT_CONFIG;
}

interface StackSectionProps {
  readmeSkills?: string[];
}

export function StackSection(_props: StackSectionProps) {
  const { t } = useLang();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const isLightRef = useRef(isLight);
  isLightRef.current = isLight;
  const roleOf = (card: { id: string; role: string }) => t.stack.roles[card.id] ?? card.role;
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const glareRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Continuous orbit state kept in refs so 60 FPS motion never triggers per-frame React re-renders
  const phaseRef = useRef<number>(
    targetPhaseForIndex(DEFAULT_ACTIVE_STACK_INDEX, CARD_COUNT),
  );
  const velocityRef = useRef<number>(AUTO_ORBIT_SPEED_RAD_PER_SEC);
  const targetPhaseRef = useRef<number | null>(null);
  const pausedRef = useRef<boolean>(false);
  const [paused, setPaused] = useState(false);
  const hoveredCardRef = useRef<number | null>(null);
  const tiltRef = useRef<CardTilt>(NEUTRAL_TILT);
  const smoothTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const orbitConfigRef = useRef<OrbitConfig>(
    typeof window !== "undefined"
      ? resolveOrbitConfig(window.innerWidth)
      : DESKTOP_ORBIT_CONFIG,
  );
  const touchStartXRef = useRef<number | null>(null);
  const touchLastXRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  const [frontIndex, setFrontIndex] = useState<number>(
    DEFAULT_ACTIVE_STACK_INDEX,
  );
  const frontIndexRef = useRef<number>(DEFAULT_ACTIVE_STACK_INDEX);

  // Sync DOM 3D transforms for all 6 cards from the current orbit phase
  const renderOrbitFrame = useCallback(() => {
    const phase = phaseRef.current;
    const config = orbitConfigRef.current;

    // Smoothly interpolate pointer tilt so cursor enter/leave feels silky
    const targetTiltX = hoveredCardRef.current !== null ? tiltRef.current.rotateX : 0;
    const targetTiltY = hoveredCardRef.current !== null ? tiltRef.current.rotateY : 0;
    smoothTiltRef.current.x += (targetTiltX - smoothTiltRef.current.x) * 0.14;
    smoothTiltRef.current.y += (targetTiltY - smoothTiltRef.current.y) * 0.14;

    const currentFront = getFrontCardIndex(phase, CARD_COUNT);
    if (currentFront !== frontIndexRef.current) {
      frontIndexRef.current = currentFront;
      setFrontIndex(currentFront);
    }

    for (let i = 0; i < CARD_COUNT; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      const isHoveredFront = hoveredCardRef.current === i && currentFront === i;
      const cardTilt: CardTilt = isHoveredFront
        ? {
            rotateX: smoothTiltRef.current.x,
            rotateY: smoothTiltRef.current.y,
            glareX: tiltRef.current.glareX,
            glareY: tiltRef.current.glareY,
          }
        : NEUTRAL_TILT;

      const pose = computeOrbitPose(i, CARD_COUNT, phase, config, cardTilt);

      el.style.transform = `translate3d(${pose.x}px, ${pose.y}px, ${pose.z}px) rotateY(${pose.rotateY}deg) rotateX(${pose.rotateX}deg) scale(${pose.scale})`;
      el.style.filter = isLightRef.current
        ? `brightness(${0.94 + pose.brightness * 0.06})`
        : `brightness(${pose.brightness})`;
      el.style.opacity = String(pose.opacity);
      el.style.pointerEvents = pose.opacity < 0.15 ? "none" : "auto";
      el.style.zIndex = String(pose.zIndex);
    }
  }, []);

  // Main 60 FPS GSAP ticker loop — automatically pauses whenever #stack is off-screen or settled
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let inView = true;
    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const sectionEl = sectionRef.current;
    let io: IntersectionObserver | null = null;

    const startLoop = () => {
      if (disposed || rafId || !inView || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    if (sectionEl && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((e) => e.isIntersecting);
          if (inView) {
            renderOrbitFrame();
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: "160px 0px" },
      );
      io.observe(sectionEl);
    }

    const handleResize = () => {
      orbitConfigRef.current = resolveOrbitConfig(window.innerWidth);
      renderOrbitFrame();
    };
    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    // Paint initial pose immediately
    renderOrbitFrame();

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || document.hidden || !inView) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (isDraggingRef.current) {
        renderOrbitFrame();
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      let moved = false;
      if (targetPhaseRef.current !== null) {
        // Smooth shortest-arc ease toward clicked / selected card
        const delta = shortestAngleDelta(phaseRef.current, targetPhaseRef.current);
        if (Math.abs(delta) < 0.003 || reducedMotion) {
          phaseRef.current = targetPhaseRef.current;
          targetPhaseRef.current = null;
          velocityRef.current = 0;
        } else {
          phaseRef.current += delta * Math.min(1, dt * 6.5);
        }
        moved = true;
      } else if (!reducedMotion) {
        // Brake to 0 while paused by a click, otherwise keep the calm orbit (hover never stops it)
        const desiredVelocity = pausedRef.current ? 0 : AUTO_ORBIT_SPEED_RAD_PER_SEC;
        velocityRef.current +=
          (desiredVelocity - velocityRef.current) * Math.min(1, dt * 4.2);

        if (Math.abs(velocityRef.current) > 0.0005) {
          phaseRef.current += velocityRef.current * dt;
          moved = true;
        }
      }

      const tiltActive =
        hoveredCardRef.current !== null ||
        Math.abs(smoothTiltRef.current.x) > 0.02 ||
        Math.abs(smoothTiltRef.current.y) > 0.02;

      if (moved || tiltActive) {
        renderOrbitFrame();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    startLoop();
    return () => {
      disposed = true;
      stopLoop();
      io?.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [renderOrbitFrame]);

  // Repaint card filters immediately on theme switch even if orbit is paused
  useEffect(() => {
    renderOrbitFrame();
  }, [isLight, renderOrbitFrame]);

  // Keep header always visible (avoids invisible section headers when jumping directly via anchor scroll)

  const setPausedBoth = useCallback((value: boolean) => {
    pausedRef.current = value;
    setPaused(value);
  }, []);

  const focusCardByIndex = useCallback((index: number) => {
    const wrapped = ((index % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;
    targetPhaseRef.current = targetPhaseForIndex(wrapped, CARD_COUNT);
    velocityRef.current = 0;
  }, []);

  // Click a card: bring it to the front and stop the orbit. Click the pinned front card again to resume.
  const handleCardClick = useCallback(
    (index: number) => {
      const isFrontNow = getFrontCardIndex(targetPhaseRef.current ?? phaseRef.current, CARD_COUNT) === index;
      if (pausedRef.current && isFrontNow) {
        setPausedBoth(false);
        return;
      }
      focusCardByIndex(index);
      setPausedBoth(true);
    },
    [focusCardByIndex, setPausedBoth],
  );

  // Clicking anywhere outside the stage, or pressing Escape, resumes the orbit
  useEffect(() => {
    const onDocClick = (e: globalThis.MouseEvent) => {
      const stage = sectionRef.current?.querySelector('[data-testid="stack-coverflow-stage"]');
      if (stage && e.target instanceof Node && !stage.contains(e.target)) setPausedBoth(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPausedBoth(false);
    };
    document.addEventListener("click", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [setPausedBoth]);

  const handleStageMouseLeave = useCallback(() => {
    hoveredCardRef.current = null;
    tiltRef.current = NEUTRAL_TILT;
  }, []);

  const handleCardMouseEnter = useCallback((index: number) => {
    hoveredCardRef.current = index;
    tiltRef.current = NEUTRAL_TILT;
  }, []);

  const handleCardMouseMove = useCallback(
    (index: number, event: MouseEvent<HTMLButtonElement>) => {
      const el = cardRefs.current[index];
      if (!el) return;
      if (frontIndexRef.current !== index) return;

      const rect = el.getBoundingClientRect();
      const tilt = computeCardTilt(event.clientX, event.clientY, rect, 9);
      tiltRef.current = tilt;

      const glare = glareRefs.current[index];
      if (glare) {
        glare.style.background = `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.16), transparent 62%)`;
      }
    },
    [],
  );

  const handleCardMouseLeave = useCallback(() => {
    hoveredCardRef.current = null;
    tiltRef.current = NEUTRAL_TILT;
  }, []);

  const handleTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    isDraggingRef.current = true;
    targetPhaseRef.current = null;
    velocityRef.current = 0;
    touchStartXRef.current = e.touches[0].clientX;
    touchLastXRef.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || e.touches.length !== 1) return;
    const x = e.touches[0].clientX;
    const lastX = touchLastXRef.current ?? x;
    const dx = x - lastX;
    touchLastXRef.current = x;
    // Map horizontal thumb swipe directly to orbital angle
    phaseRef.current += dx * 0.0085;
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const startX = touchStartXRef.current;
    const endX = touchLastXRef.current;
    touchStartXRef.current = null;
    touchLastXRef.current = null;

    // If the user swiped meaningfully, snap gently to the nearest card before resuming calm orbit
    if (startX !== null && endX !== null && Math.abs(endX - startX) > 16) {
      const nearest = getFrontCardIndex(phaseRef.current, CARD_COUNT);
      targetPhaseRef.current = targetPhaseForIndex(nearest, CARD_COUNT);
    }
  }, []);

  const handleStageKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const current = getFrontCardIndex(targetPhaseRef.current ?? phaseRef.current, CARD_COUNT);
      focusCardByIndex(current + (e.key === "ArrowRight" ? 1 : -1));
      setPausedBoth(true);
    },
    [focusCardByIndex, setPausedBoth],
  );

  const activeCard = TECH_STACK_CARDS[frontIndex];

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="relative flex min-h-[78vh] flex-col items-center justify-center py-20 sm:min-h-[88vh] sm:py-28"
    >
      <div className="mx-auto flex w-full max-w-[1320px] flex-col items-center px-3 sm:px-6 lg:px-8">
        {/* Showcase backdrop isolating the 3D orbital carousel cleanly from background code */}
        <div
          data-testid="stack-glass-backdrop"
          className={`flex w-full flex-col items-center overflow-hidden rounded-3xl border px-4 py-10 transition-colors duration-300 sm:px-8 sm:py-12 ${
            isLight
              ? "border-stone-900/10 bg-[#FAF8F3]/92 shadow-[0_24px_64px_rgba(28,25,23,0.08)]"
              : "border-white/10 bg-[#05080F]/90 shadow-2xl"
          }`}
        >
          {/* Centered Header: T E C H   S T A C K with thin flanking hairlines */}
          <div className="stack-header-reveal mb-4 flex w-full max-w-2xl items-center justify-center gap-4 sm:mb-6 sm:gap-6">
            <span
              aria-hidden="true"
              className={`h-px flex-1 bg-gradient-to-r from-transparent ${
                isLight ? "via-slate-900/15 to-slate-900/30" : "via-white/25 to-white/40"
              }`}
            />
            <h2
              className={`font-mono text-xs font-medium uppercase tracking-[0.28em] whitespace-nowrap sm:text-sm sm:tracking-[0.42em] ${
                isLight ? "text-slate-900" : "text-slate-100"
              }`}
            >
              {t.stack.label}
            </h2>
            <span
              aria-hidden="true"
              className={`h-px flex-1 bg-gradient-to-l from-transparent ${
                isLight ? "via-slate-900/15 to-slate-900/30" : "via-white/25 to-white/40"
              }`}
            />
          </div>

          {/* 3D Continuous Circular Orbit Stage */}
          <div
            onMouseLeave={handleStageMouseLeave}
            onKeyDown={handleStageKeyDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            data-testid="stack-coverflow-stage"
            data-active-tech={activeCard.id}
            style={{ perspective: "1200px" }}
            className="relative flex h-[320px] w-full items-center justify-center touch-pan-y select-none sm:h-[380px] md:h-[400px]"
          >
            {/* Subtle ambient floor halo synced to the currently centered card's neon color */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 h-24 w-[280px] rounded-full blur-3xl transition-colors duration-700 sm:w-[420px]"
              style={{
                background: `radial-gradient(ellipse at center, rgba(${activeCard.glowRgb}, 0.16), transparent 72%)`,
              }}
            />

            {TECH_STACK_CARDS.map((card, index) => {
              const isFront = index === frontIndex;

              return (
                <button
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  type="button"
                  aria-pressed={isFront}
                  data-testid={`stack-card-${card.id}`}
                  data-active={isFront ? "true" : "false"}
                  onMouseEnter={() => handleCardMouseEnter(index)}
                  onMouseMove={(e) => handleCardMouseMove(index, e)}
                  onMouseLeave={handleCardMouseLeave}
                  onClick={() => handleCardClick(index)}
                  style={{
                    borderColor: isFront
                      ? `rgba(${card.glowRgb}, ${isLight ? 0.75 : 0.85})`
                      : isLight
                        ? "rgba(28, 25, 23, 0.1)"
                        : "rgba(255, 255, 255, 0.16)",
                    boxShadow: isFront
                      ? isLight
                        ? `0 18px 42px rgba(${card.glowRgb}, 0.22), 0 6px 18px rgba(28, 25, 23, 0.08)`
                        : `0 0 28px rgba(${card.glowRgb}, 0.44), 0 0 64px rgba(${card.glowRgb}, 0.22), inset 0 1px 0 rgba(255,255,255,0.24)`
                      : isLight
                        ? "0 12px 28px rgba(28, 25, 23, 0.07)"
                        : "0 18px 38px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255,255,255,0.06)",
                  }}
                  className={`preserve-3d group absolute flex h-[240px] w-[148px] cursor-pointer select-none flex-col items-center justify-between overflow-hidden rounded-2xl border p-5 text-center transition-[border-color,box-shadow,background-color] duration-500 ease-out pointer-events-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8] md:h-[300px] md:w-[180px] md:p-6 ${
                    isLight ? "bg-[#FFFDF9]" : "border-white/15 bg-[#0B101B]"
                  }`}
                >
                  {/* Dynamic specular cursor sheen on front card */}
                  <div
                    ref={(el) => {
                      glareRefs.current[index] = el;
                    }}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300 ${
                      isFront ? "opacity-100" : "opacity-0"
                    }`}
                    style={{
                      background: `radial-gradient(circle at 50% 24%, rgba(${card.glowRgb}, 0.18), transparent 65%)`,
                    }}
                  />

                  {/* Subtle top neon edge bloom */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px transition-opacity duration-500"
                    style={{
                      opacity: isFront ? 1 : 0.35,
                      background: `linear-gradient(90deg, transparent, ${card.borderHex}, transparent)`,
                    }}
                  />

                  {/* Top: Square framed technology icon with soft color bloom */}
                  <div className="relative z-10 mt-1 flex flex-col items-center">
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-xl border transition-all duration-500 md:h-20 md:w-20"
                      style={{
                        borderColor: isFront
                          ? `rgba(${card.glowRgb}, 0.62)`
                          : `rgba(${card.glowRgb}, 0.34)`,
                        backgroundColor: isFront
                          ? `rgba(${card.glowRgb}, 0.16)`
                          : `rgba(${card.glowRgb}, 0.09)`,
                        boxShadow: isFront
                          ? `0 0 26px rgba(${card.glowRgb}, 0.48), inset 0 0 14px rgba(${card.glowRgb}, 0.18)`
                          : `0 0 14px rgba(${card.glowRgb}, 0.18)`,
                        filter: isFront
                          ? `drop-shadow(0 0 10px rgba(${card.glowRgb}, 0.55))`
                          : "none",
                      }}
                    >
                      <TechIcon id={card.id} />
                    </div>
                  </div>

                  {/* Subtle center accent hairline */}
                  <span
                    aria-hidden="true"
                    className="relative z-10 h-px transition-all duration-500"
                    style={{
                      width: isFront ? "2.75rem" : "1.75rem",
                      backgroundColor: isFront
                        ? card.borderHex
                        : "rgba(255, 255, 255, 0.22)",
                      boxShadow: isFront
                        ? `0 0 12px rgba(${card.glowRgb}, 0.85)`
                        : "none",
                    }}
                  />

                  {/* Bottom: Bold high-contrast technology title + crisp monospace subtitle */}
                  <div className="relative z-10 mb-1 flex flex-col items-center gap-1.5">
                    <span
                      className={`font-display text-base font-bold tracking-wide transition-colors duration-300 md:text-xl ${
                        isLight
                          ? isFront
                            ? "text-slate-900"
                            : "text-slate-700"
                          : isFront
                            ? "text-white"
                            : "text-white/85"
                      }`}
                    >
                      {card.name}
                    </span>
                    <span
                      className="font-mono text-[11px] font-medium uppercase tracking-widest transition-colors duration-300 md:text-xs"
                      style={{
                        color: isLight
                          ? isFront
                            ? "#0052A5"
                            : "#475569"
                          : isFront
                            ? card.borderHex
                            : "#CBD5E1",
                      }}
                    >
                      {roleOf(card)}
                    </span>
                  </div>
                </button>
              );
            })}
            {/* Soft edge fade masks on mobile so flanking cards dissolve smoothly instead of hard-clipping */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 z-[110] w-8 bg-gradient-to-r to-transparent sm:hidden ${
                isLight ? "from-[#FAF8F3]" : "from-[#05080F]"
              }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 z-[110] w-8 bg-gradient-to-l to-transparent sm:hidden ${
                isLight ? "from-[#FAF8F3]" : "from-[#05080F]"
              }`}
            />
          </div>

          {/* Minimalist Orbit Controls (Mobile tap arrows + Active Tech Dash Indicators) */}
          <div className="mt-2 flex items-center justify-center gap-3 sm:mt-4 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                const current = getFrontCardIndex(targetPhaseRef.current ?? phaseRef.current, CARD_COUNT);
                focusCardByIndex(current - 1);
                setPausedBoth(true);
              }}
              aria-label="Previous technology"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 active:scale-95 active:border-[#38BDF8]/50 active:text-white md:hidden"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div
              className="flex items-center gap-0.5"
              role="group"
              aria-label="Select technology card"
            >
              {TECH_STACK_CARDS.map((card, idx) => {
                const isFront = idx === frontIndex;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      focusCardByIndex(idx);
                      setPausedBoth(true);
                    }}
                    aria-label={`${t.stack.focus} ${card.name}`}
                    aria-current={isFront ? "true" : undefined}
                    className="flex h-9 min-w-7 items-center justify-center focus-visible:outline-2 focus-visible:outline-[#38BDF8] sm:h-6 sm:min-w-6"
                  >
                    <span
                      aria-hidden="true"
                      className="block h-1 rounded-full transition-all duration-300"
                      style={{
                        width: isFront ? "24px" : "8px",
                        backgroundColor: isFront
                          ? isLight
                            ? "#0052A5"
                            : card.borderHex
                          : isLight
                            ? "rgba(15, 23, 42, 0.18)"
                            : "rgba(255, 255, 255, 0.22)",
                        boxShadow: isFront
                          ? isLight
                            ? "0 0 8px rgba(0, 82, 165, 0.35)"
                            : `0 0 10px rgba(${card.glowRgb}, 0.85)`
                          : "none",
                      }}
                    />
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                const current = getFrontCardIndex(targetPhaseRef.current ?? phaseRef.current, CARD_COUNT);
                focusCardByIndex(current + 1);
                setPausedBoth(true);
              }}
              aria-label="Next technology"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 active:scale-95 active:border-[#38BDF8]/50 active:text-white md:hidden"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p
            data-testid="stack-hint"
            aria-live="polite"
            className="mt-2.5 text-center font-mono text-[11px] tracking-wide text-slate-400 sm:mt-3 sm:text-xs"
          >
            {paused ? t.stack.hintPaused : t.stack.hintIdle}
          </p>
        </div>
      </div>
    </section>
  );
}
