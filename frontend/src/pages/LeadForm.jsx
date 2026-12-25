import { useState } from "react";
import { useStore } from "../data/store";

export default function LeadForm({ id, onClose }) {
  const { visible, leads, statuses, user, save, notify } = useStore();
  const lead = visible.find((l) => l.id === Number(id));
  const [f, setF] = useState(lead || { name: "", code: "+91", phone: "", status: "New" });
  const [err, setErr] = useState({});
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = "Enter the lead's name.";
    if (!/^\d{7,15}$/.test(f.phone)) x.phone = "Enter 7 to 15 digits.";
    else if (leads.some((l) => l.id !== f.id && l.code === f.code && l.phone === f.phone)) x.phone = "This number already belongs to a lead.";
    setErr(x);
    if (Object.keys(x).length) return;
    const today = new Date().toISOString().slice(0, 10);
    save("leads", { createdBy: user.id, createdAt: today, history: [], next: "", ...f, updatedAt: today });
    notify(id ? "Lead saved" : "Lead added");
    onClose();
  };
  const cls = (k, base = "form-control") => `${base} ${err[k] ? "is-invalid" : ""}`;

  return (
    <>
      <form className="row g-3" onSubmit={submit} noValidate>
        <div className="col-12"><label className="form-label">Name</label><input name="name" className={cls("name")} value={f.name} onChange={set} /><div className="invalid-feedback">{err.name}</div></div>
        <div className="col-sm-4"><label className="form-label">Country code</label>
          <select name="code" className="form-select" value={f.code} onChange={set}>{["+91", "+1", "+44", "+61", "+971"].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="col-sm-8"><label className="form-label">Phone</label><input name="phone" inputMode="numeric" className={cls("phone")} value={f.phone} onChange={set} /><div className="invalid-feedback">{err.phone}</div></div>
        <div className="col-12"><label className="form-label">Status</label>
          <select name="status" className="form-select" value={f.status} onChange={set}>{statuses.filter((s) => s.active || s.name === f.status).map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
        <div className="col-12 d-flex gap-2"><button className="btn btn-glow">{id ? "Save changes" : "Add lead"}</button><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
      </form>
    </>
  );
}
