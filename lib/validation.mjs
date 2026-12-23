import { z } from "zod";
import { sections } from "./defaults.mjs";
const text = (max, min = 0) => z.string().trim().min(min).max(max);
const url = z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(500)]);
export const site = z.object({
  title: text(120, 3),
  heading: text(42, 1),
  accent: text(42, 1),
  intro: text(350, 5),
  about: text(2000, 5),
  email: z.union([z.literal(""), z.email()]),
  social: url,
});
export const item = z.object({
  kind: z.enum(sections),
  title: text(110, 1),
  category: text(50),
  body: text(8000, 2),
  image: z.union([
    z
      .string()
      .regex(
        /^\/(forma[.]webp|sonic[.]webp|orbit[.]webp|media\/[a-f0-9-]{36})$/,
      ),
    url,
  ]),
  tags: text(150),
  url,
  concept: z.boolean(),
  published: z.boolean(),
  position: z.coerce.number().int().min(0).max(9999),
});
export const states = ["جدید", "در حال بررسی", "در حال اجرا", "بسته"];
export const message = z.object({
  name: text(90, 2),
  contact: text(160, 6).refine(
    (x) =>
      z.email().safeParse(x).success ||
      (/^[+۰-۹٠-٩0-9 ()-]{7,25}$/.test(x) &&
        x.replace(/[^0-9۰-۹٠-٩]/g, "").length >= 7),
  ),
  type: text(100, 2),
  body: text(3000, 10),
});
export const note = z.object({ status: z.enum(states), note: text(3000) });
export const article = z
  .object({
    kind: z.literal("مقاله"),
    title: text(120, 1),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(85)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    summary: text(300),
    category: text(55),
    seoTitle: text(120),
    image: item.shape.image,
    alt: text(150),
    body: text(60000),
    published: z.boolean(),
    position: z.literal(0),
  })
  .refine(
    (v) => !v.published || !!(v.body && v.summary && (!v.image || v.alt)),
  );
