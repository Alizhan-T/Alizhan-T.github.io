import test from "node:test";
import assert from "node:assert/strict";
import {
  INTRO_END_TIME,
  INTRO_FADE_DURATION_MS,
  INTRO_PLAYBACK_RATE,
  INTRO_START_TIME,
  hasReachedIntroEnd,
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
