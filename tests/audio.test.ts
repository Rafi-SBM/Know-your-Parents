import { test } from "node:test";
import assert from "node:assert/strict";
import { mixToMono, speechTime } from "../src/lib/audio";
test("audio downmix averages stereo without changing sample count", () => {
  assert.deepEqual(
    Array.from(
      mixToMono([new Float32Array([1, 0, -1]), new Float32Array([-1, 1, 0])]),
    ),
    [0, 0.5, -0.5],
  );
  assert.throws(
    () => mixToMono([new Float32Array(2), new Float32Array(3)]),
    /lengths/,
  );
  assert.equal(mixToMono([]).length, 0);
});
test("speech timestamps keep minutes instead of wrapping at an hour", () => {
  assert.equal(speechTime(65.8), "1:05");
  assert.equal(speechTime(3661), "61:01");
  assert.equal(speechTime(-4), "0:00");
});
