// Run with: node --test src/data/site.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveSiteUrl } from "./site.ts";

test("uses NEXT_PUBLIC_SITE_URL origin and drops the path", () => {
  assert.equal(
    resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: " https://ornek.com/alt/yol " }).href,
    "https://ornek.com/"
  );
});

test("falls back to the Vercel production host", () => {
  assert.equal(
    resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "unirehber.vercel.app" }).href,
    "https://unirehber.vercel.app/"
  );
});

test("ignores invalid or non-http values", () => {
  assert.equal(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "not a url" }).href, "https://unirehber.app/");
  assert.equal(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "javascript:alert(1)" }).href, "https://unirehber.app/");
  assert.equal(resolveSiteUrl({}).href, "https://unirehber.app/");
});
