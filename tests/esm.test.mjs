import { test } from "node:test";
import assert from "node:assert/strict";
import OrbDefault, { LicyAgentOrb, ORB_STATES, isValidState } from "../src/index.mjs";

test("ESM entry is SSR-safe and exposes 54 states", () => {
  assert.equal(ORB_STATES.length, 54);
  assert.equal(LicyAgentOrb, OrbDefault);
  assert.equal(isValidState("ready"), true);
  assert.equal(isValidState("nonexistent"), false);
});
