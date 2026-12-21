import { content } from "../../../lib/db.mjs";
import { notFound } from "next/navigation";
import { cache } from "react";
import Gallery from "../gallery";
export const dynamic = "force-dynamic";
const works = cache(async () =>
  (await content()).items.filter((i) => i.kind === "پروژه"),
);
export async function generateMetadata({ params }) {
  const { id } = await params;
  const i = (await works()).find((item) => String(item.id) === id);
  if (!i) return {};
  return {
    title: i.title + " | سازینو وب",
    description: i.body.slice(0, 155),
    alternates: { canonical: "/work/" + id },
    openGraph: { images: [i.image || "/space.webp"] },
  };
}
export default async function Project({ params }) {
  const { id } = await params,
    all = await works();
  const index = all.findIndex((i) => String(i.id) === id);
  if (index < 0) notFound();
  return (
    <Gallery
      item={all[index]}
      next={all.length > 1 ? all[(index + 1) % all.length] : null}
    />
  );
}
