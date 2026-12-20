import test from "node:test";
import assert from "node:assert/strict";
import { item, site, message, note } from "../lib/validation.mjs";
import { items, settings } from "../lib/defaults.mjs";
test("Seed content validates", () => {
  site.parse(settings);
  items.forEach((i) => item.parse(i));
});
test("Safe links", () => {
  for (const url of [
    "javascript:alert(1)",
    "http://example.org",
    "data:text/html,test",
  ])
    assert.equal(item.safeParse({ ...items[0], url }).success, false);
});
test("Contact details and body", () => {
  const m = {
    type: "توسعه",
    name: "تست",
    contact: "۰۹۱۲۳۴۵۶۷۸۹",
    body: "طراحی سایت برای یک استارتاپ",
  };
  message.parse(m);
  message.parse({ ...m, contact: "sample@example.org" });
  for (const change of [
    { body: " " },
    { contact: "invalid" },
    { name: "" },
    { body: "a".repeat(3001) },
  ])
    assert.equal(message.safeParse({ ...m, ...change }).success, false);
});
test("Request status", () => {
  assert.equal(note.safeParse({ status: "other", note: "" }).success, false);
});
