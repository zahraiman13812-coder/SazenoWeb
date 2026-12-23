import { getArticle, listArticles } from "../../../lib/journal.mjs";
import { articlePath } from "../../../lib/articles.mjs";
import { ArticlePage } from "../journal";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
export const dynamic = "force-dynamic";
const read = cache(async (slug) => {
  const match = /^([1-9]\d{0,9})-[a-z0-9-]+$/.exec(slug);
  if (!match) notFound();
  const a = await getArticle(Number(match[1]));
  if (!a) notFound();
  if (articlePath(a) !== "/blog/" + slug) redirect(articlePath(a));
  return a;
});
export async function generateMetadata({ params }) {
  const a = await read((await params).slug),
    title = a.seoTitle || a.title + " | سازینو وب",
    url = articlePath(a);
  return {
    title,
    description: a.summary,
    alternates: { canonical: url },
    robots: { index: !!process.env.DATABASE_URL, follow: true },
    openGraph: {
      type: "article",
      title,
      description: a.summary,
      locale: "fa_IR",
      url,
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt,
      images: [{ url: a.image || "/glass.webp", alt: a.alt || "سازینو وب" }],
    },
  };
}
export default async function Post({ params }) {
  const a = await read((await params).slug);
  const org = {
    "@type": "Organization",
    name: "تیم سازینو",
    url: "https://sazenoweb.ir/",
  };
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.summary,
    author: org,
    publisher: org,
    inLanguage: "fa-IR",
    mainEntityOfPage: org.url.slice(0, -1) + articlePath(a),
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    image: new URL(a.image || "/glass.webp", org.url).href,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <ArticlePage a={a} posts={await listArticles(4)} />
    </>
  );
}
