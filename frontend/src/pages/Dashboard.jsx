import { Link, useOutletContext } from "react-router-dom";
import { useStore } from "../data/store";
import { Badge, Empty, PageHeader } from "../components/ui";

export default function Dashboard() {
  const openLead = useOutletContext();
  const { visible, statuses, user } = useStore();
  const count = (name) => visible.filter((l) => l.status === name).length;
  const upcoming = visible.filter((l) => l.next).sort((a, b) => a.next.localeCompare(b.next));
  const recent = [...visible].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  const total = visible.length || 1;
  let end = 0;
  const slices = statuses.map((s, i) => {
    const color = `color-mix(in srgb, var(--primary) ${100 - i * (100 / Math.max(1, statuses.length - 1))}%, var(--secondary))`;
    const start = end;
    end += (count(s.name) / total) * 100;
    return { ...s, color, range: `${color} ${start}% ${end}%` };
  });
  const stats = [["people", "Total leads", visible.length], ["calendar-check", "Follow-ups", upcoming.length],
  ["trophy", "Converted", count("Converted")], ["graph-up-arrow", "Conversion rate", `${Math.round((count("Converted") / total) * 100)}%`]];
  const list = (title, rows, date) => (
    <div className="col-lg-6">
      <section className="glass p-4 h-100">
        <h2 className="h5 mb-3">{title}</h2>
        {!rows.length && <Empty text="Nothing here yet" />}
        {rows.map((l) => (
          <button key={l.id} className="row-link" onClick={() => openLead("view", l.id)}>
            <span className="avatar">{l.name[0]}</span>
            <span className="flex-grow-1">{l.name}<small className="d-block muted">{l[date]}</small></span>
            <Badge status={l.status} />
          </button>
        ))}
      </section>
    </div>
  );
  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(" ")[0]}`} sub="Here is your pipeline today.">
        <button className="btn btn-glow" onClick={() => openLead("new")}><i className="bi bi-plus-lg me-1" />Add lead</button>
      </PageHeader>
      <div className="row g-3">
        {stats.map(([icon, label, value], i) => (
          <div className="col-6 col-xl-3" key={label}><div className={`glass lift stat p-3 p-md-4 ${i ? "" : "hero"}`}>
            <i className={`bi bi-${icon} chip`} /><div className="stat-value">{value}</div><span className="stat-label">{label}</span>
          </div></div>
        ))}
        <div className="col-12">
          <section className="glass p-4 d-flex flex-wrap align-items-center gap-4">
            <div className="donut" role="img" aria-label="Leads by status" style={{ background: `conic-gradient(${visible.length ? slices.map((s) => s.range).join() : "var(--line) 0 100%"})` }}>
              <b>{visible.length}</b>
            </div>
            <div className="flex-grow-1 legend">
              {slices.map((s) => <Link key={s.id} to={`/leads?status=${s.name}`} className="row-link">
                <i className="dot" style={{ background: s.color }} />
                <span className="flex-grow-1">{s.name}</span>
                <strong>{count(s.name)}</strong>
              </Link>)}
            </div>
          </section></div>
        {list("Upcoming follow-ups", upcoming, "next")}
        {list("Recently updated", recent, "updatedAt")}
      </div>
    </>
  );
}
