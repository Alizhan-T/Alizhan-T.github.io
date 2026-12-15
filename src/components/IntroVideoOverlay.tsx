import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../i18n/LangContext";
import { useTheme } from "../theme/ThemeContext";
import {
  INTRO_END_TIME,
  INTRO_PLAYBACK_RATE,
  INTRO_START_TIME,
  INTRO_STALL_TIMEOUT_MS,
  hasReachedIntroEnd,
  introSourceForTier,
  pickIntroMedia,
  pickIntroTier,
  type IntroTier,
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
  const playingRef = useRef(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  // Chosen per device so weak phones get a light 720p30 file and strong ones the 1080p60 master
  const [tier, setTier] = useState<IntroTier | null>(null);

  const markPlaying = useCallback(() => {
    if (playingRef.current) return;
    playingRef.current = true;
    setVideoPlaying(true);
  }, []);
  const {
    src: videoSrc,
    webm: webmSrc,
    poster: videoPoster,
  } = useMemo(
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

  const source = tier ? introSourceForTier(tier, { src: videoSrc, webm: webmSrc }) : null;

  // Decide the quality tier once per (re)play
  useEffect(() => {
    let active = true;
    setTier(null);
    pickIntroTier().then((picked) => {
      if (active) setTier(picked);
    });
    return () => {
      active = false;
    };
  }, [replayKey]);

  // Slow link / data saver: open the page right away instead of a half-loaded video
  useEffect(() => {
    if (tier === "skip") requestFadeOnce();
  }, [tier, requestFadeOnce]);

  // Never let a decode error, blocked autoplay or slow network trap the visitor
  useEffect(() => {
    const id = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.currentTime < 0.05) requestFadeOnce();
    }, 3200);
    return () => window.clearTimeout(id);
  }, [replayKey, requestFadeOnce]);

  useEffect(() => {
    fadeRequestedRef.current = false;
    playingRef.current = false;
    setVideoPlaying(false);
    const video = videoRef.current;
    if (!video || !source) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rate = reduced ? 1.45 : INTRO_PLAYBACK_RATE;

    // Ensure WebKit/iOS Safari sees explicit muted + inline attributes synchronously
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");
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
        p.catch((err: unknown) => {
          const errName =
            err && typeof err === "object" && "name" in err
              ? String((err as { name?: unknown }).name)
              : "";
          // iOS Low Power Mode / strict autoplay block: dismiss immediately without ever showing a native Play button
          if (errName === "NotAllowedError") {
            requestFadeOnce();
            return;
          }
          safetyTimer = window.setTimeout(() => {
            if (video.paused && video.currentTime < 0.05) {
              requestFadeOnce();
            }
          }, 450);
        });
      }
    };
    tryPlay();

    // Tight safety ceiling so a stalled network or blocked autoplay never traps the visitor
    const maxWaitTimer = window.setTimeout(() => {
      if (video.currentTime < 0.05) {
        requestFadeOnce();
      }
    }, 2600);

    // Mid-play stall watchdog: if frames stop advancing (buffering on a weak link,
    // decoder hiccup on an old phone), dissolve into the page instead of freezing
    let lastTime = -1;
    let lastProgressAt = performance.now();

    let rafId = 0;
    const watch = () => {
      if (fadeRequestedRef.current) return;
      if (video.currentTime > 0.02 && !video.paused) {
        markPlaying();
      }
      const now = performance.now();
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        lastProgressAt = now;
      } else if (playingRef.current && now - lastProgressAt > INTRO_STALL_TIMEOUT_MS) {
        requestFadeOnce();
        return;
      }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayKey, source?.url, requestFadeOnce, markPlaying]);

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
      onClick={() => {
        if (!videoPlaying) requestFadeOnce();
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-[750ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isLight ? "bg-[#EBE6DC]" : "bg-[#04060A]"
      } ${fading ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      {/* Clean static first-frame poster rendered underneath so Safari's native Play button on <video> is never visible */}
      <img
        src={videoPoster}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      {source && (
        <video
          key={`${replayKey}-${theme}-${source.url}`}
          ref={videoRef}
          autoPlay
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          loop={false}
          preload="auto"
          onLoadedMetadata={handleLoadedMetadata}
          onPlaying={markPlaying}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (el.currentTime > 0.02 && !el.paused) {
              markPlaying();
            }
            if (hasReachedIntroEnd(el.currentTime, el.duration, INTRO_END_TIME)) {
              requestFadeOnce();
            }
          }}
          onEnded={requestFadeOnce}
          onError={requestFadeOnce}
          className={`m5-intro-video pointer-events-none relative h-full w-full object-cover ${
            videoPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={source.url} type={source.type} onError={requestFadeOnce} />
        </video>
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isLight ? "m5-intro-vignette-light" : "m5-intro-vignette"
        }`}
      />
    </div>
  );
}
