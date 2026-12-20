import { content } from "../../../lib/db.mjs";
import { notFound } from "next/navigation";
import { cache } from "react";
export const dynamic = "force-dynamic";
const get = cache(async (id) =>
  (await content()).items.find(
    (i) => i.kind === "پروژه" && String(i.id) === id,
  ),
);
export async function generateMetadata({ params }) {
  const i = await get((await params).id);
  if (!i) return {};
  return {
    title: i.title + " | سازنو وب",
    description: i.body.slice(0, 155),
    alternates: { canonical: "/work/" + i.id },
    openGraph: { images: [i.image || "/space.webp"] },
  };
}
export default async function Project({ params }) {
  const i = await get((await params).id);
  if (!i) notFound();
  return (
    <main className="wrap detail">
      <a className="textlink" href="/#works">
        → بازگشت به نمونه‌کارها
      </a>
      <small>
        {i.category} {i.concept && " · طرح مفهومی"}
      </small>
      <h1>{i.title}</h1>
      <p>{i.body}</p>
      <p>
        <bdi>{i.tags}</bdi>
      </p>
      <img src={i.image || "/space.webp"} alt={i.title} />
      <div className="actions">
        {i.url && (
          <a className="secondary" href={i.url}>
            مشاهده سایت
          </a>
        )}
        <a className="primary" href="/#contact">
          درخواست پروژه مشابه
        </a>
      </div>
    </main>
  );
}
