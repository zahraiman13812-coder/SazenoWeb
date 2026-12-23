import { articlePath, blocks, dateFa, minutes } from "../../lib/articles.mjs";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
export function Cards({ posts }) {
  return (
    <div className="journalCards">
      {posts.map((a) => (
        <a className="journalCard" key={a.id} href={articlePath(a)}>
          {a.image ? (
            <img alt={a.alt} src={a.image} loading="lazy" />
          ) : (
            <div className="ink" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <i key={i} style={{ "--i": i }} />
              ))}
            </div>
          )}
          <div className="caption">
            <div className="stamp">
              <span>{a.category || "سازینو وب"}</span>
              <span>
                <Clock3 size={15} />{" "}
                {Number(a.minutes || minutes(a.body)).toLocaleString("fa-IR")}{" "}
                دقیقه
              </span>
            </div>
            <h3>{a.title}</h3>
            <p>{a.summary}</p>
            <div className="row">
              <time dateTime={a.publishedAt}>{dateFa(a.publishedAt)}</time>
              <ArrowLeft size={19} />
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
export function Top() {
  return (
    <div className="row blogTop">
      <a href="/">
        <img src="/logo.webp" width="70" height="70" alt="سازینو وب" />
      </a>
      <a href="/#works">نمونه‌کارها</a>
      <a href="/#contact">تماس با ما</a>
    </div>
  );
}
export function Archive({ posts }) {
  return (
    <main className="wrap magazine">
      <Top />
      <small>دفتر طراحی و توسعهٔ سازینو</small>
      <h1>
        مقاله‌های <span>سازینو وب</span>
      </h1>
      <p>
        راهنمای طراحی سایت، تجربهٔ کاربری و تولید محتوا برای صاحبان کسب‌وکار.
      </p>
      {posts.length ? (
        <Cards posts={posts} />
      ) : (
        <p className="emptyNews">هنوز مقاله‌ای منتشر نشده است.</p>
      )}
    </main>
  );
}
export function Story({ a }) {
  const parts = blocks(a.body),
    headings = parts.filter((v) => v.type === "heading");
  return (
    <article className="story">
      <small>{a.category || "سازینو وب"}</small>
      <h1>{a.title}</h1>
      <div className="stamp">
        تیم سازینو{" "}
        {a.publishedAt && (
          <time dateTime={a.publishedAt}>{dateFa(a.publishedAt)}</time>
        )}
        <span>{minutes(a.body).toLocaleString("fa-IR")} دقیقه مطالعه</span>
      </div>
      <p className="leadText">{a.summary}</p>
      {a.image && <img className="articleImage" src={a.image} alt={a.alt} />}
      {headings.length > 1 && (
        <div className="contents">
          <b>در این مقاله</b>
          {headings.map((h) => (
            <a key={h.id} href={"#" + h.id}>
              {h.text}
            </a>
          ))}
        </div>
      )}
      {parts.map((v, i) =>
        v.type === "heading" ? (
          <h2 id={v.id} key={i}>
            {v.text}
          </h2>
        ) : v.type === "list" ? (
          <ul key={i}>
            {v.items.map((x, j) => (
              <li key={j}>{x}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{v.text}</p>
        ),
      )}
    </article>
  );
}
export function ArticlePage({ a, posts }) {
  const others = posts.filter((x) => x.id !== a.id).slice(0, 3);
  return (
    <main className="wrap magazine">
      <Top />
      <a className="textlink" href="/blog">
        <ArrowRight /> همهٔ مقاله‌ها
      </a>
      <Story a={a} />
      <div className="journalEnd">
        <a href="/#services">خدمات تیم سازینو</a>
        <a href="/#contact">
          گفت‌وگو با تیم <ArrowLeft size={18} />
        </a>
      </div>
      {others.length > 0 && (
        <>
          <h2>برای مطالعهٔ بیشتر</h2>
          <Cards posts={others} />
        </>
      )}
    </main>
  );
}
