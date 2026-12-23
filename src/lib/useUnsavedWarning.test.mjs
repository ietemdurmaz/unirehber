import { test } from "node:test";
import assert from "node:assert/strict";
import { guardUnload } from "./useUnsavedWarning.ts";

const leave = (target) => {
  const event = new Event("beforeunload", { cancelable: true });
  target.dispatchEvent(event);
  return event.defaultPrevented;
};

test("blocks unload only while guarded", () => {
  const target = new EventTarget();
  assert.equal(leave(target), false);
  const release = guardUnload(target);
  assert.equal(leave(target), true);
  release();
  assert.equal(leave(target), false);
});
