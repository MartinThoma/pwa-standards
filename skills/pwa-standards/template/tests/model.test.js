// Tests of the app's own logic. Replace with your app's tests.
import assert from "node:assert/strict";
import { test } from "node:test";
import { addToTally, createTally, parseTally } from "../src/model.js";

test("a tally counts up and down and never goes below zero", () => {
  let tally = createTally();
  tally = addToTally(tally, 1);
  tally = addToTally(tally, 1);
  tally = addToTally(tally, -1);
  assert.equal(tally.count, 1);
  assert.equal(addToTally(createTally(), -1).count, 0);
});

for (const [id, text, count] of [
  ["saved-count", '{"count":7}', 7],
  ["nothing-saved", null, 0],
  ["broken-json", "{count", 0],
  ["negative-count", '{"count":-3}', 0],
  ["fractional-count", '{"count":1.5}', 0],
]) {
  test(`a tally is read back from storage: ${id}`, () => {
    assert.equal(parseTally(text).count, count);
  });
}
