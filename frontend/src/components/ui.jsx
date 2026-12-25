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
export const Modal = ({ title, onClose, wide, children }) => createPortal((
  <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.key === "Escape" && onClose()}>
    <div className={`glass solid modal-box ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="d-flex justify-content-between mb-3"><h2 className="h5">{title}</h2><button autoFocus className="btn-close" aria-label="Close" onClick={onClose} /></div>
      {children}
    </div>
  </div>
), document.body);
