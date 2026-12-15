import { test } from "node:test";
import assert from "node:assert/strict";
import { truncateDescription } from "./seo.ts";

test("short text is kept, whitespace collapsed", () => {
  assert.equal(truncateDescription("  a \n b  "), "a b");
  assert.equal(truncateDescription(""), "");
});

test("long text is cut on a word boundary within max", () => {
  const out = truncateDescription("kelime ".repeat(50), 20);
  assert.ok(out.length <= 20);
  assert.ok(out.endsWith("…"));
  assert.ok(!out.includes("kelim…"));
});

test("long text without spaces is hard cut", () => {
  const out = truncateDescription("x".repeat(300), 50);
  assert.equal(out.length, 50);
});
