import { useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { useStore } from "../data/store";
import { Badge, Empty, Modal, PageHeader } from "../components/ui";

export default function Leads() {
  const { visible, users, statuses, user, removeLead, notify } = useStore();
  const [params, setParams] = useSearchParams();
  const openLead = useOutletContext();
  const [del, setDel] = useState(null);
  const [report, setReport] = useState(null);
  const q = params.get("q") || "", status = params.get("status") || "";
  const isAdmin = user.role === "admin";

  const filtered = visible.filter((l) =>
    (l.name.toLowerCase().includes(q.toLowerCase()) || l.phone.includes(q)) && (!status || l.status === status));
  const pages = Math.max(1, Math.ceil(filtered.length / 5));
  const page = Math.min(Number(params.get("page")) || 1, pages);
  const update = (changes) => setParams({ q, status, page: 1, ...changes });

  const exportCsv = () => {
    const rows = [["name", "country_code", "phone", "status"], ...filtered.map((l) => [l.name, l.code, l.phone, l.status])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "leads.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <PageHeader title="Leads" sub={`${filtered.length} matching`}>
        {isAdmin && <>
          <label className="btn btn-ghost"><i className="bi bi-upload me-1" />Import CSV
            <input type="file" accept=".csv" hidden onChange={(e) => { setReport(e.target.files[0]?.name); e.target.value = ""; }} />
          </label>
          <button className="btn btn-ghost" onClick={exportCsv}><i className="bi bi-download me-1" />Export CSV</button>
        </>}
        <button className="btn btn-glow" onClick={() => openLead("new")}><i className="bi bi-plus-lg me-1" />Add lead</button>
      </PageHeader>

      <div className="glass solid p-3">
        <div className="row g-2 mb-3">
          <div className="col-md-7"><input className="form-control" placeholder="Search name or phone" aria-label="Search" value={q} onChange={(e) => update({ q: e.target.value })} /></div>
          <div className="col-8 col-md-3"><select className="form-select" aria-label="Status filter" value={status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">All statuses</option>{statuses.map((s) => <option key={s.id}>{s.name}</option>)}
          </select></div>
          <div className="col-4 col-md-2"><button className="btn btn-ghost w-100" onClick={() => setParams({})}>Reset</button></div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle cards">
            <thead><tr><th>Name</th><th>Phone</th><th>Status</th>{isAdmin && <th>Creator</th>}<th className="text-end">Actions</th></tr></thead>
            <tbody>
              {filtered.slice((page - 1) * 5, page * 5).map((l) => (
                <tr key={l.id}>
                  <td data-label="Name">{l.name}</td>
                  <td data-label="Phone">{l.code} {l.phone}</td>
                  <td data-label="Status"><Badge status={l.status} /></td>
                  {isAdmin && <td data-label="Creator">{users.find((u) => u.id === l.createdBy)?.name}</td>}
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-ghost me-1" aria-label="View" onClick={() => openLead("view", l.id)}><i className="bi bi-eye" /></button>
                    <button className="btn btn-sm btn-ghost me-1" aria-label="Edit" onClick={() => openLead("edit", l.id)}><i className="bi bi-pencil" /></button>
                    <button className="btn btn-sm btn-ghost text-danger" aria-label="Delete" onClick={() => setDel(l)}><i className="bi bi-trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && <Empty text="No leads match. Reset the filters or add a lead." />}
        <div className="d-flex justify-content-between align-items-center">
          <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => update({ page: page - 1 })}>Previous</button>
          <span className="muted small">Page {page} of {pages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page === pages} onClick={() => update({ page: page + 1 })}>Next</button>
        </div>
      </div>

      {del && <Modal title="Delete lead?" onClose={() => setDel(null)}>
        <p>{del.name} and its history will be removed.</p>
        <button className="btn btn-danger" onClick={() => { removeLead(del.id); setDel(null); notify("Lead deleted"); }}>Delete lead</button>
      </Modal>}
      {report && <Modal title="Import summary (sample)" onClose={() => setReport(null)}>
        <p className="muted">{report} is not read yet. This shows how results will look.</p>
        <p><span className="text-mint">8 rows imported</span>, <span className="text-danger">2 failed</span></p>
        <ul className="mb-0"><li>Row 4: phone already exists</li><li>Row 7: name is required</li></ul>
      </Modal>}
    </>
  );
}
