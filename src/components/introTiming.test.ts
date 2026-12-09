import test from "node:test";
import assert from "node:assert/strict";
import {
  INTRO_END_TIME,
  INTRO_FADE_DURATION_MS,
  INTRO_PLAYBACK_RATE,
  INTRO_START_TIME,
  hasReachedIntroEnd,
} from "./introTiming";

test("intro cut constants match instant-launch specification", () => {
  assert.equal(INTRO_START_TIME, 0);
  assert.equal(INTRO_END_TIME, 2.4);
  assert.equal(INTRO_PLAYBACK_RATE, 1.0);
  assert.equal(INTRO_FADE_DURATION_MS, 900);
});

test("hasReachedIntroEnd triggers cleanly at INTRO_END_TIME = 2.4s", () => {
  assert.equal(hasReachedIntroEnd(0, 5.0), false);
  assert.equal(hasReachedIntroEnd(1.4, 5.0), false);
  assert.equal(hasReachedIntroEnd(2.39, 5.0), false);
  assert.equal(hasReachedIntroEnd(2.4, 5.0), true);
  assert.equal(hasReachedIntroEnd(2.8, 5.0), true);

  // Also ends cleanly if a shorter clip reaches its own end before INTRO_END_TIME
  assert.equal(hasReachedIntroEnd(1.96, 2.0), true);
  assert.equal(hasReachedIntroEnd(NaN, 5.0), false);
});
