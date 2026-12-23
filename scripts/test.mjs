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

import { teamCopy } from "../lib/team.mjs";
test("Legacy public team copy and FAQs are updated without modifying stored values", () => {
  const db = { intro: "ما زهرا و سجادیم", about: "زهرا ایمانی و سجاد سیفی" };
  const old = { kind: "پرسش", body: "فرم شروع پروژه" };
  const out = teamCopy(db, [old]);
  assert.match(out.settings.intro, /تیم سازینو/);
  assert.doesNotMatch(JSON.stringify(out), /زهرا|سجاد|شروع پروژه/);
  assert.equal(old.body, "فرم شروع پروژه");
  assert.equal(db.intro, "ما زهرا و سجادیم");
  const custom = { ...settings, about: "معرفی جدید تیم" };
  assert.equal(teamCopy(custom, []).settings.about, custom.about);
});

import { readFileSync } from "node:fs";
test("Local 3D corridor has complete geometry and a matching probe atlas", () => {
  const file = readFileSync(new URL("../public/atrium.glb", import.meta.url));
  assert.equal(file.subarray(0, 4).toString(), "glTF");
  assert.equal(file.readUInt32LE(8), file.length);
  const doc = JSON.parse(
    file.subarray(20, 20 + file.readUInt32LE(12)).toString(),
  );
  assert.ok(doc.accessors[0].min[0] < -10.25 && doc.accessors[0].max[0] > 7.85);
  assert.ok(doc.accessors[2].count > 3000);
  const probes = JSON.parse(
    readFileSync(new URL("../app/probes.json", import.meta.url)),
  );
  assert.equal(probes.length, 5 * 3 * 35 * 4);
  assert.ok(probes.every(Number.isFinite) && probes.some((x) => x > 0));
});
import { article } from "../lib/validation.mjs";
import { examples, articlePath, blocks } from "../lib/articles.mjs";
test("Draft and publication rules", () => {
  for (const a of examples) article.parse(a);
  const a = examples[0];
  for (const change of [
    { slug: "../x" },
    { body: "" },
    { summary: " " },
    { image: "javascript:bad" },
    { image: "https://example.org/image.jpg", alt: "" },
  ])
    assert.equal(article.safeParse({ ...a, ...change }).success, false);
  article.parse({ ...a, published: false, body: "", summary: "" });
  assert.equal(articlePath(a), "/blog/101-website-brief");
  assert.deepEqual(
    blocks("## الف\n- ب\n- پ\nت").map((x) => x.type),
    ["heading", "list", "text"],
  );
});
