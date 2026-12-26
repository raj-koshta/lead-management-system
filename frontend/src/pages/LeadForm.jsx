import { useEffect, useState } from "react";
import { useStore } from "../data/storeContext";
import { get } from "../services/leadService";
import { Skeleton } from "../components/ui";

export default function LeadForm({ id, onClose }) {
  const { visible, statuses, saveLead, notify, showError } = useStore();
  const lead = visible.find((l) => l.id === Number(id));
  const [f, setF] = useState(lead || { name: "", code: "+91", phone: "", status: statuses.find((status) => status.active)?.name || "" });
  const [err, setErr] = useState({});
  const [loading, setLoading] = useState(Boolean(id));
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });

  useEffect(() => {
    if (!id) return undefined;

    let active = true;
    get(id)
      .then((item) => {
        if (active) setF(item);
      })
      .catch(showError)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id, showError]);

  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = "Enter the lead's name.";
    if (!/^\d{7,15}$/.test(f.phone)) x.phone = "Enter 7 to 15 digits.";
    setErr(x);
    if (Object.keys(x).length) {
      notify("Please correct the highlighted fields", true);
      return;
    }
    try {
      await saveLead({ ...f, id: id ? Number(id) : undefined });
      notify(id ? "Lead saved" : "Lead added");
      onClose();
    } catch (error) {
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        setErr({
          ...serverErrors,
          code: serverErrors.country_code,
        });
        showError(error);
      } else {
        showError(error);
      }
    }
  };
  const cls = (k, base = "form-control") => `${base} ${err[k] ? "is-invalid" : ""}`;

  return (
    <>
      {loading ? <div role="status" aria-label="Loading lead form"><span className="visually-hidden">Loading lead</span>{[1, 2, 3, 4].map((item) => <Skeleton key={item} className="skeleton-form-line mb-3" />)}</div> : (
      <form className="row g-3" onSubmit={submit} noValidate>
        <div className="col-12"><label className="form-label">Name</label><input name="name" className={cls("name")} value={f.name} onChange={set} /><div className="invalid-feedback">{err.name}</div></div>
        <div className="col-sm-4"><label className="form-label">Country code</label>
          <select name="code" className="form-select" value={f.code} onChange={set}>{["+91", "+1", "+44", "+61", "+971"].map((c) => <option key={c}>{c}</option>)}</select><div className="invalid-feedback d-block">{err.code}</div></div>
        <div className="col-sm-8"><label className="form-label">Phone</label><input name="phone" inputMode="numeric" className={cls("phone")} value={f.phone} onChange={set} /><div className="invalid-feedback">{err.phone}</div></div>
        <div className="col-12"><label className="form-label">Status</label>
          <select name="status" className={`form-select ${err.status_id ? "is-invalid" : ""}`} value={f.status} onChange={set}>{statuses.filter((s) => s.active || s.name === f.status).map((s) => <option key={s.id}>{s.name}</option>)}</select><div className="invalid-feedback">{err.status_id}</div></div>
        <div className="col-12 d-flex gap-2"><button className="btn btn-glow">{id ? "Save changes" : "Add lead"}</button><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
      </form>
      )}
    </>
  );
}
