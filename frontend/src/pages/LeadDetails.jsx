import { useState } from "react";
import { useStore } from "../data/store";
import { Badge, Empty, PageHeader } from "../components/ui";

export default function LeadDetails({ id, onEdit }) {
  const { visible, users, statuses, user, save, notify } = useStore();
  const lead = visible.find((l) => l.id === Number(id));
  const [f, setF] = useState({ status: lead?.status, message: "", next: "" });
  if (!lead) return <Empty text="Lead not found" />;

  const submit = (e) => {
    e.preventDefault();
    if (!f.message.trim()) return;
    const at = new Date().toLocaleString("en-IN");
    save("leads", {
      ...lead, status: f.status, next: f.next, updatedAt: new Date().toISOString().slice(0, 10),
      history: [{ ...f, by: user.name, at }, ...lead.history]
    });
    setF({ ...f, message: "", next: "" });
    notify("Update added");
  };
  return (
    <>
      <PageHeader title={lead.name} sub={`${lead.code} ${lead.phone}`}>
        <Badge status={lead.status} />
        <button className="btn btn-ghost" onClick={onEdit}><i className="bi bi-pencil me-1" />Edit</button>
      </PageHeader>
      <p className="muted small">Created by {users.find((u) => u.id === lead.createdBy)?.name} on {lead.createdAt}. Updated {lead.updatedAt}.</p>
      <div className="row g-4">
        <div className="col-lg-5"><form onSubmit={submit}>
          <h2 className="h5">Add update</h2>
          <label className="form-label">Status</label>
          <select className="form-select mb-3" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{statuses.filter((s) => s.active || s.name === f.status).map((s) => <option key={s.id}>{s.name}</option>)}</select>
          <label className="form-label">Message</label>
          <textarea required rows="4" className="form-control mb-3" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <label className="form-label">Next interaction date (optional)</label>
          <input type="date" className="form-control mb-3" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
          <button className="btn btn-glow w-100">Add update</button>
        </form></div>
        <div className="col-lg-7"><section>
          <h2 className="h5 mb-3">History</h2>
          <ol className="timeline">
            {lead.history.map((h, i) => (
              <li key={lead.history.length - i} className="enter">
                <Badge status={h.status} /><p className="my-2">{h.message}</p>
                <small className="muted">{h.by}, {h.at}{h.next && `. Next: ${h.next}`}</small>
              </li>
            ))}
          </ol>
        </section></div>
      </div>
    </>
  );
}
