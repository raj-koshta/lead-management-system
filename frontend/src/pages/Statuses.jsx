import { useState } from "react";
import { useStore } from "../data/storeContext";
import { Badge, Modal, PageHeader } from "../components/ui";

export default function Statuses() {
  const { statuses, dashboard, saveStatus, setStatusActive, notify, showError } = useStore();
  const [f, setF] = useState(null);
  const add = async (e) => {
    e.preventDefault();
    const n = f.name.trim();
    if (!n || statuses.some((s) => s.id !== f.id && s.name.toLowerCase() === n.toLowerCase())) return notify("Enter a new, unique status name", true);
    try {
      await saveStatus({ ...f, name: n });
      setF(null);
      notify("Status saved");
    } catch (error) {
      showError(error);
    }
  };
  const toggleActive = async (status) => {
    try {
      await setStatusActive(status, !status.active);
      notify(`Status ${status.active ? "deactivated" : "activated"}`);
    } catch (error) {
      showError(error);
    }
  };
  return (
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      <PageHeader title="Lead Status" sub="Deactivated status stay on existing leads.">
        <button className="btn btn-glow" onClick={() => setF({ name: "", active: true })}>Add status</button>
      </PageHeader>
      <div className="glass solid p-3">
        {statuses.map((s) => (
          <div className="row-link" key={s.id}>
            <span className="flex-grow-1"><Badge status={s.name} /></span>
            <small className="muted">{dashboard?.statusCounts.find((item) => item.id === s.id)?.count || 0} leads</small>
            <button className="btn btn-sm btn-ghost" aria-label={`Edit ${s.name}`} onClick={() => setF(s)}><i className="bi bi-pencil" /></button>
            <div className="form-check form-switch m-0"><input type="checkbox" role="switch" className="form-check-input" aria-label={`Active: ${s.name}`} checked={s.active} onChange={() => toggleActive(s)} /></div>
          </div>
        ))}
      </div>
      {f && <Modal title={f.id ? "Edit status" : "Add status"} onClose={() => setF(null)}>
        <form className="d-grid gap-3" onSubmit={add}><input required className="form-control" placeholder="Status name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><button className="btn btn-glow">Save status</button></form>
      </Modal>}
    </div>
  );
}
