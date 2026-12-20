"use client";
const day = (d) =>
  new Date(d).toLocaleDateString("fa-IR", {
    timeZone: "Asia/Tehran",
    month: "numeric",
    day: "numeric",
    year: "numeric",
  });
export default function Chart({ rows }) {
  const week = Array.from({ length: 7 }, (_, i) =>
    day(Date.now() - (6 - i) * 86400000),
  );
  const values = week.map(
    (d) => rows.filter((r) => day(r.created) === d).length,
  );
  return (
    <section className="panel">
      <div className="row">
        <strong>درخواست‌های ۷ روز اخیر</strong>
        <span>به وقت تهران</span>
      </div>
      <div className="week">
        {week.map((d, i) => (
          <div key={d}>
            {values[i].toLocaleString("fa")}
            <div
              style={{
                height: 4 + (values[i] * 84) / Math.max(1, ...values) + "px",
              }}
            />
            {d.split("/").slice(-2).join("/")}
          </div>
        ))}
      </div>
    </section>
  );
}
