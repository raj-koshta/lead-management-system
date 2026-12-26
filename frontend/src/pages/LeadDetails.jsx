import { useEffect, useState } from "react";
import { useStore } from "../data/storeContext";
import { get, listUpdates } from "../services/leadService";
import { Badge, Empty, LeadDetailsSkeleton, PageHeader } from "../components/ui";

export default function LeadDetails({ id, onEdit }) {
  const { users, statuses, addUpdate, notify, showError } = useStore();
  const [lead, setLead] = useState(null);
  const [history, setHistory] = useState([]);
  const [f, setF] = useState({ status: "", message: "", next: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [leadRow, updates] = await Promise.all([get(id), listUpdates(id)]);
    setLead(leadRow);
    setHistory(updates);
    setF((form) => ({ ...form, status: leadRow.status }));
  };

  useEffect(() => {
    let active = true;
    Promise.all([get(id), listUpdates(id)])
      .then(([leadRow, updates]) => {
        if (!active) return;
        setLead(leadRow);
        setHistory(updates);
        setF((form) => ({ ...form, status: leadRow.status }));
      })
      .catch(showError)
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, showError]);

  if (loading) return <LeadDetailsSkeleton />;
  if (!lead) return <Empty text="Lead not found" />;

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    try {
      await addUpdate(id, f);
      await load();
      setF((form) => ({ ...form, message: "", next: "" }));
      notify("Update added");
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
        showError(error);
      }
      else showError(error);
    }
  };

  return (
    <>
      <PageHeader title={lead.name} sub={`${lead.code} ${lead.phone}`}>
        <Badge status={lead.status} />
        <button className="btn btn-ghost" onClick={onEdit}><i className="bi bi-pencil me-1" />Edit</button>
      </PageHeader>
      <p className="muted small">
        Created by {lead.creator_name || users.find((account) => account.id === lead.createdBy)?.name || "Unknown"}
        {" "}on {lead.createdAt}. Updated {lead.updatedAt}.
      </p>
      <div className="row g-4">
        <div className="col-lg-5"><form onSubmit={submit}>
          <h2 className="h5">Add update</h2>
          <label className="form-label" htmlFor="lead-status">Status</label>
          <select id="lead-status" className={`form-select mb-3 ${errors.status_id ? "is-invalid" : ""}`} value={f.status} onChange={(event) => setF({ ...f, status: event.target.value })}>
            {statuses.filter((status) => status.active || status.name === f.status).map((status) => <option key={status.id}>{status.name}</option>)}
          </select>
          {errors.status_id && <div className="invalid-feedback d-block">{errors.status_id}</div>}
          <label className="form-label" htmlFor="lead-message">Message</label>
          <textarea id="lead-message" required rows="4" className={`form-control mb-3 ${errors.message ? "is-invalid" : ""}`} value={f.message} onChange={(event) => setF({ ...f, message: event.target.value })} />
          {errors.message && <div className="invalid-feedback d-block">{errors.message}</div>}
          <label className="form-label" htmlFor="next-interaction">Next interaction date (optional)</label>
          <input id="next-interaction" type="date" className={`form-control mb-3 ${errors.next_interaction_date ? "is-invalid" : ""}`} value={f.next} onChange={(event) => setF({ ...f, next: event.target.value })} />
          {errors.next_interaction_date && <div className="invalid-feedback d-block">{errors.next_interaction_date}</div>}
          <button className="btn btn-glow w-100">Add update</button>
        </form></div>
        <div className="col-lg-7"><section>
          <h2 className="h5 mb-3">History</h2>
          {!history.length && <Empty text="No updates yet." />}
          <ol className="timeline">
            {history.map((entry) => (
              <li key={entry.id} className="enter">
                <Badge status={entry.status} /><p className="my-2">{entry.message}</p>
                <small className="muted">{entry.createdByName}, {entry.at}{entry.next && `. Next: ${entry.next}`}</small>
              </li>
            ))}
          </ol>
        </section></div>
      </div>
    </>
  );
}
