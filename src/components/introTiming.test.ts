import test from "node:test";
import assert from "node:assert/strict";
import {
  INTRO_END_TIME,
  INTRO_FADE_DURATION_MS,
  INTRO_PLAYBACK_RATE,
  INTRO_START_TIME,
  hasReachedIntroEnd,
  introSourceForTier,
  tierFromHints,
} from "./introTiming";

test("intro cut constants match hardware-decoded 60 FPS M5 intro", () => {
  assert.equal(INTRO_START_TIME, 0);
  assert.equal(INTRO_END_TIME, 2.85);
  assert.equal(INTRO_PLAYBACK_RATE, 1.0);
  assert.equal(INTRO_FADE_DURATION_MS, 750);
});

test("hasReachedIntroEnd triggers cleanly at INTRO_END_TIME = 2.85s", () => {
  assert.equal(hasReachedIntroEnd(0, 3.4), false);
  assert.equal(hasReachedIntroEnd(1.8, 3.4), false);
  assert.equal(hasReachedIntroEnd(2.84, 3.4), false);
  assert.equal(hasReachedIntroEnd(2.85, 3.4), true);
  assert.equal(hasReachedIntroEnd(3.2, 3.4), true);

  // Also ends cleanly if a shorter clip reaches its own end before INTRO_END_TIME
  assert.equal(hasReachedIntroEnd(1.96, 2.0), true);
  assert.equal(hasReachedIntroEnd(NaN, 3.4), false);
});

test("tierFromHints keeps weak devices and slow links on the light intro", () => {
  assert.equal(tierFromHints({ effectiveType: "2g" }), "skip");
  assert.equal(tierFromHints({ effectiveType: "slow-2g", saveData: true }), "skip");
  assert.equal(tierFromHints({ saveData: true, effectiveType: "4g" }), "lite");
  assert.equal(tierFromHints({ effectiveType: "3g" }), "lite");
  assert.equal(tierFromHints({ deviceMemory: 2, effectiveType: "4g" }), "lite");
  assert.equal(tierFromHints({ cores: 2 }), "lite");
  assert.equal(tierFromHints({ deviceMemory: 8, cores: 8, effectiveType: "4g" }), null);
  assert.equal(tierFromHints({}), null);
});

test("introSourceForTier maps tiers to files", () => {
  const media = { src: "/videos/m5-mobile.mp4", webm: "/videos/m5-mobile.webm" };
  assert.deepEqual(introSourceForTier("lite", media), {
    url: "/videos/m5-mobile-lite.mp4",
    type: "video/mp4",
  });
  assert.deepEqual(introSourceForTier("h264", media), { url: media.src, type: "video/mp4" });
  assert.deepEqual(introSourceForTier("vp9", media), { url: media.webm, type: "video/webm" });
  assert.equal(introSourceForTier("skip", media), null);
});
