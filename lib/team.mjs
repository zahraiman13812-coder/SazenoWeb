import { settings } from "./defaults.mjs";

// Adapt first-edition seed text at read time. Never overwrite edited records.
export function teamCopy(site, items) {
  const copy = { ...site, title: site.title?.replace("سازنو وب", "سازینو وب") };
  for (const field of ["intro", "about"]) {
    if (/زهرا|سجاد/.test(copy[field])) copy[field] = settings[field];
  }
  return {
    settings: copy,
    items: items.map((x) =>
      x.kind === "پرسش"
        ? { ...x, body: x.body.replaceAll("شروع پروژه", "تماس") }
        : x,
    ),
  };
}
