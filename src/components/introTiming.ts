import type { Theme } from "../theme/ThemeContext";

/** Start timestamp in seconds for the intro clip */
export const INTRO_START_TIME = 0;

/** End timestamp in seconds at which the intro smoothly dissolves into the Hero */
export const INTRO_END_TIME = 2.85;

/** Native 1.0x playback speed without frame jitter */
export const INTRO_PLAYBACK_RATE = 1.0;

/** Snappy cross-dissolve from the intro into the page (ms) */
export const INTRO_FADE_DURATION_MS = 750;

export const INTRO_DESKTOP_VIDEO_SRC = "/videos/m5-desktop.mp4";
export const INTRO_DESKTOP_WEBM_SRC = "/videos/m5-desktop.webm";
export const INTRO_MOBILE_VIDEO_SRC = "/videos/m5-mobile.mp4";
export const INTRO_MOBILE_WEBM_SRC = "/videos/m5-mobile.webm";
export const INTRO_DESKTOP_POSTER_SRC = "/videos/m5-desktop-poster.jpg";
export const INTRO_MOBILE_POSTER_SRC = "/videos/m5-mobile-poster.jpg";

export const INTRO_DESKTOP_LIGHT_VIDEO_SRC = "/videos/m5-desktop-light.mp4";
export const INTRO_DESKTOP_LIGHT_WEBM_SRC = "/videos/m5-desktop-light.webm";
export const INTRO_MOBILE_LIGHT_VIDEO_SRC = "/videos/m5-mobile-light.mp4";
export const INTRO_MOBILE_LIGHT_WEBM_SRC = "/videos/m5-mobile-light.webm";
export const INTRO_DESKTOP_LIGHT_POSTER_SRC = "/videos/m5-desktop-light-poster.jpg";
export const INTRO_MOBILE_LIGHT_POSTER_SRC = "/videos/m5-mobile-light-poster.jpg";

export const INTRO_VIDEO_SRC = INTRO_DESKTOP_VIDEO_SRC;
export const INTRO_SEEN_STORAGE_KEY = "m5_f90_intro_seen";

export function pickIntroMedia(theme: Theme = "dark"): {
  src: string;
  webm: string;
  poster: string;
} {
  const isPortrait = typeof window !== "undefined" && window.innerHeight > window.innerWidth;
  if (theme === "light") {
    return isPortrait
      ? {
          src: INTRO_MOBILE_LIGHT_VIDEO_SRC,
          webm: INTRO_MOBILE_LIGHT_WEBM_SRC,
          poster: INTRO_MOBILE_LIGHT_POSTER_SRC,
        }
      : {
          src: INTRO_DESKTOP_LIGHT_VIDEO_SRC,
          webm: INTRO_DESKTOP_LIGHT_WEBM_SRC,
          poster: INTRO_DESKTOP_LIGHT_POSTER_SRC,
        };
  }
  return isPortrait
    ? {
        src: INTRO_MOBILE_VIDEO_SRC,
        webm: INTRO_MOBILE_WEBM_SRC,
        poster: INTRO_MOBILE_POSTER_SRC,
      }
    : {
        src: INTRO_DESKTOP_VIDEO_SRC,
        webm: INTRO_DESKTOP_WEBM_SRC,
        poster: INTRO_DESKTOP_POSTER_SRC,
      };
}

/**
 * Pure check determining whether the intro video has reached its configured cut point
 * (INTRO_END_TIME) or the end of the media file.
 */
export function hasReachedIntroEnd(
  currentTime: number,
  duration: number,
  endTime = INTRO_END_TIME,
): boolean {
  if (!Number.isFinite(currentTime) || currentTime < 0) return false;
  if (currentTime >= endTime) return true;
  if (Number.isFinite(duration) && duration > 0 && currentTime >= duration - 0.05) {
    return true;
  }
  return false;
}

/**
 * Quality tiers for the intro:
 * - "vp9"  — 1080p60 VP9 (smallest file) when the device decodes VP9 smoothly in hardware
 * - "h264" — 1080p60 H.264 High when it decodes that smoothly
 * - "lite" — 720p30 H.264 Main 3.1 (~1.3 MB): plays on virtually any phone from the last decade
 * - "skip" — no video (2G / data saver + slow link); the page opens immediately
 */
export type IntroTier = "vp9" | "h264" | "lite" | "skip";

export interface IntroDeviceHints {
  saveData?: boolean;
  effectiveType?: string;
  deviceMemory?: number;
  cores?: number;
}

/** Pure rule for the cases that are decided before asking the decoder. */
export function tierFromHints(h: IntroDeviceHints): IntroTier | null {
  const slowLink = h.effectiveType === "slow-2g" || h.effectiveType === "2g";
  if (slowLink) return "skip";
  if (h.saveData || h.effectiveType === "3g") return "lite";
  if (h.deviceMemory !== undefined && h.deviceMemory <= 2) return "lite";
  if (h.cores !== undefined && h.cores <= 2) return "lite";
  return null;
}

function readDeviceHints(): IntroDeviceHints {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  return {
    saveData: nav.connection?.saveData,
    effectiveType: nav.connection?.effectiveType,
    deviceMemory: nav.deviceMemory,
    cores: navigator.hardwareConcurrency || undefined,
  };
}

async function decodesSmoothly(
  contentType: string,
  portrait: boolean,
  bitrate: number,
): Promise<boolean> {
  const mc = (navigator as Navigator & { mediaCapabilities?: MediaCapabilities })
    .mediaCapabilities;
  if (!mc?.decodingInfo) return false;
  try {
    const info = await mc.decodingInfo({
      type: "file",
      video: {
        contentType,
        width: portrait ? 1080 : 1920,
        height: portrait ? 1920 : 1080,
        bitrate,
        framerate: 60,
      },
    });
    return info.supported && info.smooth && info.powerEfficient;
  } catch {
    return false;
  }
}

/**
 * Picks the best intro the device can play without dropping frames.
 * Never takes longer than ~350 ms; if the browser can't tell, it falls back to "lite".
 */
export async function pickIntroTier(): Promise<IntroTier> {
  try {
    const decided = tierFromHints(readDeviceHints());
    if (decided) return decided;
    const portrait = window.innerHeight > window.innerWidth;
    const probe = (async (): Promise<IntroTier> => {
      const [vp9, h264] = await Promise.all([
        decodesSmoothly('video/webm; codecs="vp09.00.41.08"', portrait, 4_000_000),
        decodesSmoothly('video/mp4; codecs="avc1.64002A"', portrait, 7_500_000),
      ]);
      if (vp9) return "vp9";
      if (h264) return "h264";
      return "lite";
    })();
    const timeout = new Promise<IntroTier>((resolve) =>
      window.setTimeout(() => resolve("lite"), 350),
    );
    return await Promise.race([probe, timeout]);
  } catch {
    return "lite";
  }
}

/** Video URL for a tier (null for "skip"). */
export function introSourceForTier(
  tier: IntroTier,
  media: { src: string; webm: string },
): { url: string; type: string } | null {
  switch (tier) {
    case "vp9":
      return { url: media.webm, type: "video/webm" };
    case "h264":
      return { url: media.src, type: "video/mp4" };
    case "lite":
      return { url: media.src.replace(/\.mp4$/, "-lite.mp4"), type: "video/mp4" };
    default:
      return null;
  }
}

/** If playback makes no progress for this long, the intro gives way to the page. */
export const INTRO_STALL_TIMEOUT_MS = 1200;
