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
