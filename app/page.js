import { listArticles } from "../lib/journal.mjs";
import { content } from "../lib/db.mjs";
import Home from "./home";
import { cache } from "react";
export const dynamic = "force-dynamic";
const read = cache(() => content());
export async function generateMetadata() {
  const { settings: s } = await read();
  return {
    title: s.title,
    description: s.intro,
    alternates: { canonical: "/" },
    openGraph: { images: ["/glass.webp"], locale: "fa_IR" },
  };
}
export default async function Page() {
  const data = await read();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "SazenoWeb",
            url: "https://sazenoweb.ir",
            logo: "https://sazenoweb.ir/zs.png",
          }),
        }}
      />
      <Home {...data} posts={await listArticles(3)} />
    </>
  );
}
