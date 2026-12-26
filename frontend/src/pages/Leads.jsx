import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { useStore } from "../data/storeContext";
import { exportCsv, importCsv } from "../services/leadService";
import { Badge, Empty, Modal, PageHeader, Skeleton } from "../components/ui";

export default function Leads() {
  const {
    visible, users, statuses, user, removeLead, notify, showError,
    refreshLeads, pagination, loadingLeads, loadError,
  } = useStore();
  const [params, setParams] = useSearchParams();
  const openLead = useOutletContext();
  const [del, setDel] = useState(null);
  const [report, setReport] = useState(null);
  const q = params.get("q") || "";
  const [search, setSearch] = useState({ query: q, value: q });
  if (search.query !== q) setSearch({ query: q, value: q });
  const searchInput = search.value;
  const status = params.get("status") || "";
  const isAdmin = user.role === "admin";
  const page = Math.min(Number(params.get("page")) || 1, pagination.total_pages);

  useEffect(() => {
    if (searchInput === q) return undefined;

    const timer = setTimeout(() => {
      setParams({ q: searchInput, status, page: 1 });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, q, status, setParams]);

  useEffect(() => {
    const statusId = statuses.find((item) => item.name === status)?.id || status;
    refreshLeads({
      search: q,
      status_id: statusId || undefined,
      page,
      per_page: 10,
    }).catch(showError);
  }, [q, status, page, refreshLeads, showError, statuses]);

  const update = (changes) => setParams({ q, status, page: 1, ...changes });

  const downloadCsv = async () => {
    try {
      const statusId = statuses.find((item) => item.name === status)?.id || status;
      const csv = await exportCsv({ search: q, status_id: statusId || undefined });
      const href = URL.createObjectURL(csv);
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = "leads.csv";
      anchor.click();
      URL.revokeObjectURL(href);
      notify("Leads exported");
    } catch (error) {
      showError(error);
    }
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const result = await importCsv(file);
      setReport(result);
      await refreshLeads();
      notify(`Import complete: ${result.imported} imported, ${result.failed} failed.`);
    } catch (error) {
      showError(error);
    }
  };

  const confirmDelete = async () => {
    try {
      await removeLead(del.id);
      setDel(null);
      notify("Lead deleted");
    } catch (error) {
      showError(error);
    }
  };

  return (
    <>
      <PageHeader title="Leads" sub={`${pagination.total_records} matching`}>
        {isAdmin && <>
          <label className="btn btn-ghost">
            <i className="bi bi-upload me-1" />Import CSV
            <input type="file" accept=".csv,text/csv" hidden onChange={handleImport} />
          </label>
          <button className="btn btn-ghost" onClick={downloadCsv}><i className="bi bi-download me-1" />Export CSV</button>
        </>}
        <button className="btn btn-glow" onClick={() => openLead("new")}><i className="bi bi-plus-lg me-1" />Add lead</button>
      </PageHeader>

      <div className="glass solid p-3">
        <div className="row g-2 mb-3">
          <div className="col-md-7">
            <input className="form-control" placeholder="Search name or phone" aria-label="Search" value={searchInput} onChange={(e) => setSearch({ query: q, value: e.target.value })} />
          </div>
          <div className="col-8 col-md-3">
            <select className="form-select" aria-label="Status filter" value={statuses.find((item) => item.name === status)?.id || status} onChange={(e) => update({ status: e.target.value })}>
              <option value="">All statuses</option>{statuses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
          <div className="col-4 col-md-2"><button className="btn btn-ghost w-100" onClick={() => setParams({})}>Reset</button></div>
        </div>
        {loadError && <div className="alert alert-danger py-2">{loadError}</div>}
        <div className="table-responsive">
          <table className="table table-hover align-middle cards" aria-busy={loadingLeads}>
            <thead><tr><th>Name</th><th>Phone</th><th>Status</th>{isAdmin && <th>Creator</th>}<th className="text-end">Actions</th></tr></thead>
            <tbody>
              {loadingLeads
                ? Array.from({ length: 5 }, (_, index) => (
                  <tr key={`skeleton-${index}`} aria-hidden="true">
                    <td><Skeleton className="skeleton-table-cell" /></td>
                    <td><Skeleton className="skeleton-table-cell" /></td>
                    <td><Skeleton className="skeleton-table-pill" /></td>
                    {isAdmin && <td><Skeleton className="skeleton-table-cell" /></td>}
                    <td className="text-end"><Skeleton className="skeleton-table-actions" /></td>
                  </tr>
                ))
                : visible.map((lead) => (
                <tr key={lead.id}>
                  <td data-label="Name">{lead.name}</td>
                  <td data-label="Phone">{lead.code} {lead.phone}</td>
                  <td data-label="Status"><Badge status={lead.status} /></td>
                  {isAdmin && <td data-label="Creator">{lead.createdByName || users.find((account) => account.id === lead.createdBy)?.name}</td>}
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-ghost me-1" aria-label="View" onClick={() => openLead("view", lead.id)}><i className="bi bi-eye" /></button>
                    <button className="btn btn-sm btn-ghost me-1" aria-label="Edit" onClick={() => openLead("edit", lead.id)}><i className="bi bi-pencil" /></button>
                    <button className="btn btn-sm btn-ghost text-danger" aria-label="Delete" onClick={() => setDel(lead)}><i className="bi bi-trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loadingLeads && !visible.length && <Empty text="No leads match. Reset the filters or add a lead." />}
        <div className="d-flex justify-content-between align-items-center">
          <button className="btn btn-ghost btn-sm" disabled={loadingLeads || page === 1} onClick={() => update({ page: page - 1 })}>Previous</button>
          <span className="muted small">{loadingLeads ? <Skeleton className="skeleton-subtitle" /> : `Page ${page} of ${pagination.total_pages}`}</span>
          <button className="btn btn-ghost btn-sm" disabled={loadingLeads || page >= pagination.total_pages} onClick={() => update({ page: page + 1 })}>Next</button>
        </div>
      </div>

      {del && <Modal title="Delete lead?" onClose={() => setDel(null)}>
        <p>{del.name} and its history will be removed.</p>
        <button className="btn btn-danger" onClick={confirmDelete}>Delete lead</button>
      </Modal>}
      {report && <Modal title="Import summary" onClose={() => setReport(null)}>
        <p><span className="text-mint">{report.imported} rows imported</span>, <span className="text-danger">{report.failed} failed</span></p>
        {report.errors.length > 0 && <div className="table-responsive"><table className="table table-sm">
          <thead><tr><th>Row</th><th>Errors</th></tr></thead>
          <tbody>{report.errors.map((item) => <tr key={item.row}><td>{item.row}</td><td>{Object.values(item.errors).join(", ")}</td></tr>)}</tbody>
        </table></div>}
      </Modal>}
    </>
  );
}
