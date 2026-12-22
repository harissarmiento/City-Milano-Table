import assert from "node:assert/strict";
import test from "node:test";
import { PAGES_ORIGIN, pagesCors } from "../src/lib/cors";

test("pages origin is the only caller allowed", () => {
  const headers = pagesCors(PAGES_ORIGIN);
  assert.equal(headers?.["Access-Control-Allow-Origin"], PAGES_ORIGIN);
  assert.equal(pagesCors("https://city-milano-tables.apps.grok.bot"), null);
  assert.equal(pagesCors("https://harissarmiento.github.io.evil.example"), null);
  assert.equal(pagesCors("http://harissarmiento.github.io"), null);
  assert.equal(pagesCors("https://github.com"), null);
  assert.equal(pagesCors(null), null);
});
