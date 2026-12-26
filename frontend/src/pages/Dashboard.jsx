import { Link, useOutletContext } from "react-router-dom";
import { useStore } from "../data/storeContext";
import { Badge, Empty, PageHeader } from "../components/ui";

export default function Dashboard() {
  const openLead = useOutletContext();
  const { statuses, user, dashboard } = useStore();
  const count = (id) => Number(dashboard?.statusCounts.find((item) => item.id === id)?.count || 0);
  const upcoming = dashboard?.upcoming || [];
  const recent = dashboard?.recent || [];
  const total = dashboard?.totalLeads || 0;
  const denominator = total || 1;
  const slices = statuses.reduce((result, status, index) => {
    const color = `color-mix(in srgb, var(--primary) ${100 - index * (100 / Math.max(1, statuses.length - 1))}%, var(--secondary))`;
    const start = result.end;
    const statusCount = count(status.id);
    const end = start + (statusCount / denominator) * 100;
    return {
      end,
      items: [...result.items, { ...status, color, count: statusCount, range: `${color} ${start}% ${end}%` }],
    };
  }, { end: 0, items: [] }).items;
  const converted = slices.find((status) => status.name === "Converted")?.count || 0;
  const stats = [["people", "Total leads", total], ["calendar-check", "Follow-ups", upcoming.length],
  ["trophy", "Converted", converted], ["graph-up-arrow", "Conversion rate", `${Math.round((converted / denominator) * 100)}%`]];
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
            <div className="donut" role="img" aria-label="Leads by status" style={{ background: `conic-gradient(${total ? slices.map((s) => s.range).join() : "var(--line) 0 100%"})` }}>
              <b>{total}</b>
            </div>
            <div className="flex-grow-1 legend">
              {slices.map((s) => <Link key={s.id} to={`/leads?status=${s.id}`} className="row-link">
                <i className="dot" style={{ background: s.color }} />
                <span className="flex-grow-1">{s.name}</span>
                <strong>{s.count}</strong>
              </Link>)}
            </div>
          </section></div>
        {list("Upcoming follow-ups", upcoming, "next")}
        {list("Recently updated", recent, "updatedAt")}
      </div>
    </>
  );
}
