import { useState } from "react";
import { useStore } from "../data/store";
import { Badge, Modal, PageHeader } from "../components/ui";

export default function Statuses() {
  const { statuses, leads, save, notify } = useStore();
  const [f, setF] = useState(null);
  const add = (e) => {
    e.preventDefault();
    const n = f.name.trim();
    if (!n || statuses.some((s) => s.id !== f.id && s.name.toLowerCase() === n.toLowerCase())) return notify("Enter a new, unique status name");
    const old = statuses.find((s) => s.id === f.id)?.name;
    save("statuses", { ...f, name: n });
    if (old) leads.filter((l) => l.status === old).forEach((l) => save("leads", { ...l, status: n }));
    setF(null);
    notify("Status saved");
  };
  return (
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      <PageHeader title="Statuses" sub="Deactivated statuses stay on existing leads.">
        <button className="btn btn-glow" onClick={() => setF({ name: "", active: true })}>Add status</button>
      </PageHeader>
      <div className="glass solid p-3">
        {statuses.map((s) => (
          <div className="row-link" key={s.id}>
            <span className="flex-grow-1"><Badge status={s.name} /></span>
            <small className="muted">{leads.filter((l) => l.status === s.name).length} leads</small>
            <button className="btn btn-sm btn-ghost" aria-label={`Edit ${s.name}`} onClick={() => setF(s)}><i className="bi bi-pencil" /></button>
            <div className="form-check form-switch m-0"><input type="checkbox" role="switch" className="form-check-input" aria-label={`Active: ${s.name}`} checked={s.active} onChange={() => save("statuses", { ...s, active: !s.active })} /></div>
          </div>
        ))}
      </div>
      {f && <Modal title={f.id ? "Edit status" : "Add status"} onClose={() => setF(null)}>
        <form className="d-grid gap-3" onSubmit={add}><input required className="form-control" placeholder="Status name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><button className="btn btn-glow">Save status</button></form>
      </Modal>}
    </div>
  );
}
