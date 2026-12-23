import { listArticles } from "../../lib/journal.mjs";
import { Archive } from "./journal";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const articles = await listArticles(1);
  return {
    title: "مقالات طراحی سایت و تجربهٔ کاربری | سازینو وب",
    description:
      "راهنمای تیم سازینو برای طراحی سایت، توسعهٔ فروشگاه اینترنتی و بهبود تجربهٔ کاربری.",
    alternates: { canonical: "/blog" },
    robots: {
      index: !!process.env.DATABASE_URL && articles.length > 0,
      follow: true,
    },
  };
}
export default async function Blog() {
  return <Archive posts={await listArticles()} />;
}
