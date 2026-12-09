import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLang } from "../i18n/LangContext";
import { useTheme } from "../theme/ThemeContext";
import {
  INTRO_END_TIME,
  INTRO_PLAYBACK_RATE,
  INTRO_START_TIME,
  hasReachedIntroEnd,
  pickIntroMedia,
} from "./introTiming";

export { INTRO_START_TIME, INTRO_END_TIME, INTRO_PLAYBACK_RATE };

interface IntroVideoOverlayProps {
  fading: boolean;
  replayKey: number;
  onBeginFade: () => void;
}

export function IntroVideoOverlay({
  fading,
  replayKey,
  onBeginFade,
}: IntroVideoOverlayProps) {
  const { t } = useLang();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fadeRequestedRef = useRef(false);
  const { src: videoSrc, poster: videoPoster } = useMemo(
    () => pickIntroMedia(theme),
    // Lock chosen video variant per mount / replayKey so theme stays synced cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [replayKey, theme],
  );

  const requestFadeOnce = useCallback(() => {
    if (fadeRequestedRef.current) return;
    fadeRequestedRef.current = true;
    onBeginFade();
  }, [onBeginFade]);

  useEffect(() => {
    fadeRequestedRef.current = false;
    const video = videoRef.current;
    if (!video) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rate = reduced ? 1.45 : INTRO_PLAYBACK_RATE;

    video.muted = true;
    video.defaultMuted = true;
    video.loop = false;
    video.playbackRate = rate;
    video.defaultPlaybackRate = rate;

    try {
      video.currentTime = INTRO_START_TIME;
    } catch {
      // Metadata not yet loaded; handled in onLoadedMetadata
    }

    let safetyTimer = 0;
    const tryPlay = () => {
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Only dismiss if browser low-power mode truly blocks muted autoplay
          safetyTimer = window.setTimeout(() => {
            if (video.paused && video.currentTime < 0.05) {
              requestFadeOnce();
            }
          }, 900);
        });
      }
    };
    tryPlay();

    // Hard safety ceiling so a stalled network never traps the visitor
    const maxWaitTimer = window.setTimeout(() => {
      if (video.currentTime < 0.05) {
        requestFadeOnce();
      }
    }, 6000);

    let rafId = 0;
    const watch = () => {
      if (fadeRequestedRef.current) return;
      if (hasReachedIntroEnd(video.currentTime, video.duration, INTRO_END_TIME)) {
        requestFadeOnce();
        return;
      }
      rafId = window.requestAnimationFrame(watch);
    };
    rafId = window.requestAnimationFrame(watch);

    return () => {
      window.clearTimeout(safetyTimer);
      window.clearTimeout(maxWaitTimer);
      window.cancelAnimationFrame(rafId);
      video.pause();
    };
  }, [replayKey, requestFadeOnce]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    video.playbackRate = reduced ? 1.45 : INTRO_PLAYBACK_RATE;
    if (INTRO_START_TIME > 0 && video.currentTime < INTRO_START_TIME) {
      try {
        video.currentTime = INTRO_START_TIME;
      } catch {
        // Ignore seek errors
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.intro.label}
      data-testid="intro-video-overlay"
      data-intro-fading={fading ? "true" : "false"}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-[750ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isLight ? "bg-[#EBE6DC]" : "bg-[#04060A]"
      } ${fading ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <video
        ref={videoRef}
        src={videoSrc}
        poster={videoPoster}
        autoPlay
        muted
        playsInline
        disablePictureInPicture
        loop={false}
        preload="auto"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (hasReachedIntroEnd(el.currentTime, el.duration, INTRO_END_TIME)) {
            requestFadeOnce();
          }
        }}
        onEnded={requestFadeOnce}
        onError={requestFadeOnce}
        className="h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isLight ? "m5-intro-vignette-light" : "m5-intro-vignette"
        }`}
      />
    </div>
  );
}
