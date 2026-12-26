import { createPortal } from "react-dom";

export const PageHeader = ({ title, sub, children }) => (
  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
    <div><h1 className="h3 fw-bold mb-1">{title}</h1><p className="muted mb-0">{sub}</p></div>
    <div className="d-flex flex-wrap align-items-center gap-2">{children}</div>
  </div>
);
export const Badge = ({ status }) => (
  <span className={`pill s-${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>
);
export const Empty = ({ text }) => (
  <div className="text-center muted py-5"><i className="bi bi-inbox fs-1 d-block mb-2" />{text}</div>
);
export const Skeleton = ({ className = "" }) => (
  <span className={`skeleton ${className}`} aria-hidden="true" />
);
const DashboardSkeleton = () => (
  <>
    <div className="row g-3 mb-3">
      {[1, 2, 3, 4].map((item) => (
        <div className="col-6 col-xl-3" key={item}>
          <div className="glass p-3 p-md-4 skeleton-card">
            <Skeleton className="skeleton-icon mb-3" />
            <Skeleton className="skeleton-stat mb-2" />
            <Skeleton className="skeleton-subtitle" />
          </div>
        </div>
      ))}
    </div>
    <div className="glass p-4 skeleton-chart mb-3"><Skeleton className="skeleton-donut" /><div className="flex-grow-1"><Skeleton className="skeleton-chart-line mb-3" /><Skeleton className="skeleton-chart-line mb-3" /><Skeleton className="skeleton-chart-line" /></div></div>
    <div className="row g-3">
      {[1, 2].map((item) => <div className="col-lg-6" key={item}><div className="glass p-4 skeleton-list">{[1, 2, 3].map((row) => <Skeleton key={row} className="skeleton-list-line mb-3" />)}</div></div>)}
    </div>
  </>
);
const LeadsSkeleton = () => (
  <div className="glass solid p-3">
    <div className="row g-2 mb-3">
      <div className="col-md-7"><Skeleton className="skeleton-filter" /></div>
      <div className="col-8 col-md-3"><Skeleton className="skeleton-filter" /></div>
      <div className="col-4 col-md-2"><Skeleton className="skeleton-filter" /></div>
    </div>
    <div className="table-responsive"><table className="table align-middle cards"><thead><tr><th>Name</th><th>Phone</th><th>Status</th><th className="text-end">Actions</th></tr></thead><tbody>
      {[1, 2, 3, 4, 5].map((item) => <tr key={item} aria-hidden="true"><td><Skeleton className="skeleton-table-cell" /></td><td><Skeleton className="skeleton-table-cell" /></td><td><Skeleton className="skeleton-table-pill" /></td><td className="text-end"><Skeleton className="skeleton-table-actions" /></td></tr>)}
    </tbody></table></div>
  </div>
);
const UsersSkeleton = () => (
  <div className="row g-3">{[1, 2, 3, 4, 5, 6].map((item) => <div className="col-md-6 col-xl-4" key={item}><div className="glass p-4 skeleton-user-card"><div className="d-flex gap-3 align-items-center mb-4"><Skeleton className="skeleton-avatar" /><div className="flex-grow-1"><Skeleton className="skeleton-user-name mb-2" /><Skeleton className="skeleton-user-email" /></div></div><div className="d-flex justify-content-between"><Skeleton className="skeleton-role" /><Skeleton className="skeleton-control" /><Skeleton className="skeleton-control" /></div></div></div>)}</div>
);
const StatusesSkeleton = () => (
  <div className="glass solid p-3 skeleton-status-list">{[1, 2, 3, 4, 5].map((item) => <div className="row-link" key={item}><Skeleton className="skeleton-status-name" /><Skeleton className="skeleton-status-count" /><Skeleton className="skeleton-control" /><Skeleton className="skeleton-control" /></div>)}</div>
);
const SettingsSkeleton = () => (
  <section className="glass p-4 d-grid gap-4 skeleton-settings">
    <div><Skeleton className="skeleton-section-title mb-3" /><div className="d-flex gap-2"><Skeleton className="skeleton-button" /><Skeleton className="skeleton-button" /></div></div>
    <div><Skeleton className="skeleton-section-title mb-3" /><div className="d-flex flex-wrap gap-3">{[1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="skeleton-swatch" />)}</div></div>
    <div className="d-flex gap-4"><Skeleton className="skeleton-color" /><Skeleton className="skeleton-color" /></div>
    <Skeleton className="skeleton-button" />
  </section>
);
const LoginSkeleton = () => (
  <div className="login" role="status" aria-label="Loading sign-in page">
    <span className="visually-hidden">Loading sign-in page</span>
    <div className="glass solid p-4 p-md-5 skeleton-login-card" aria-hidden="true">
      <Skeleton className="skeleton-brand mb-4" /><Skeleton className="skeleton-login-title mb-3" /><Skeleton className="skeleton-login-copy mb-4" />
      <Skeleton className="skeleton-login-label mb-2" /><Skeleton className="skeleton-login-input mb-3" />
      <Skeleton className="skeleton-login-label mb-2" /><Skeleton className="skeleton-login-input mb-4" />
      <Skeleton className="skeleton-login-button" />
    </div>
  </div>
);
export const WorkspaceSkeleton = ({ pathname }) => {
  if (pathname === "/login") return <LoginSkeleton />;
  const pageSkeleton = {
    "/leads": <LeadsSkeleton />,
    "/users": <UsersSkeleton />,
    "/statuses": <StatusesSkeleton />,
    "/settings": <SettingsSkeleton />,
  }[pathname] || <DashboardSkeleton />;
  const pageLabel = {
    "/leads": "leads",
    "/users": "users",
    "/statuses": "statuses",
    "/settings": "settings",
  }[pathname] || "dashboard";
  return (
    <div className="shell" role="status" aria-label={`Loading ${pageLabel} page`}>
      <span className="visually-hidden">Loading {pageLabel} page</span>
      <aside className="glass rail d-none d-lg-flex" aria-hidden="true">
        <div className="skeleton-block mb-4" />
        {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="skeleton-nav mb-2" />)}
      </aside>
      <div className="flex-grow-1 min-w-0">
        <header className="glass topbar" aria-hidden="true">
          <Skeleton className="skeleton-search" />
          <Skeleton className="skeleton-avatar ms-auto" />
          <Skeleton className="skeleton-user d-none d-sm-block" />
        </header>
        <main className="p-3 p-lg-4" aria-hidden="true">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div className="flex-grow-1"><Skeleton className="skeleton-title mb-2" /><Skeleton className="skeleton-subtitle" /></div>
            {pathname !== "/settings" && <Skeleton className="skeleton-button" />}
          </div>
          {pageSkeleton}
        </main>
      </div>
    </div>
  );
};
export const LeadDetailsSkeleton = () => (
  <div role="status" aria-label="Loading lead details">
    <span className="visually-hidden">Loading lead details</span>
    <Skeleton className="skeleton-title mb-2" />
    <Skeleton className="skeleton-subtitle mb-4" />
    <div className="row g-4">
      <div className="col-lg-5"><div className="glass p-4"><Skeleton className="skeleton-title mb-4" />{[1, 2, 3, 4].map((item) => <Skeleton key={item} className="skeleton-form-line mb-3" />)}</div></div>
      <div className="col-lg-7"><div className="glass p-4"><Skeleton className="skeleton-title mb-4" />{[1, 2, 3].map((item) => <Skeleton key={item} className="skeleton-history-line mb-4" />)}</div></div>
    </div>
  </div>
);
export const Modal = ({ title, onClose, wide, children }) => createPortal((
  <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.key === "Escape" && onClose()}>
    <div className={`glass solid modal-box ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="d-flex justify-content-between mb-3"><h2 className="h5">{title}</h2><button autoFocus className="btn-close" aria-label="Close" onClick={onClose} /></div>
      {children}
    </div>
  </div>
), document.body);
