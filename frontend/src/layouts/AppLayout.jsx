import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../data/storeContext";
import { ModeToggle } from "../data/theme";
import { Modal } from "../components/ui";
import LeadForm from "../pages/LeadForm";
import LeadDetails from "../pages/LeadDetails";

export default function AppLayout() {
  const { user, logout, showError } = useStore();
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(() => localStorage.getItem("rail_mini") === "1");
  const [lead, setLead] = useState(null);
  const { pathname } = useLocation();
  const go = useNavigate();
  const openLead = (type, id) => setLead({ type, id });
  const close = () => setLead(null);
  const links = [["/dashboard", "grid-1x2", "Dashboard"], ["/leads", "people", "Leads"],
  ...(user.role === "admin" ? [["/users", "person-gear", "Users"], ["/statuses", "tags", "Lead Status"]] : []),
  ["/settings", "palette", "Theme settings"]];
  const toggle = () => { localStorage.setItem("rail_mini", mini ? "0" : "1"); setMini(!mini); };
  return (
    <div className="shell">
      <aside className={`glass rail ${mini ? "mini" : ""} ${open ? "open" : ""}`}>
        <div className="brand"><i className="bi bi-stars logo" /><span className="label">LeadFlow</span></div>
        {links.map(([to, icon, label]) => (
          <NavLink key={to} to={to} title={label} className="rail-link" onClick={() => setOpen(false)}>
            <i className={`bi bi-${icon}`} /><span className="label">{label}</span>
          </NavLink>
        ))}
        <button className="rail-link mt-auto d-none d-lg-flex" title="Collapse or expand" onClick={toggle}>
          <i className={`bi bi-chevron-double-${mini ? "right" : "left"}`} /><span className="label">Collapse</span>
        </button>
        <button className="rail-link" title="Sign out" onClick={async () => {
          try {
            await logout();
            go("/login");
          } catch (error) {
            showError(error);
            go("/login");
          }
        }}>
          <i className="bi bi-box-arrow-left" /><span className="label">Sign out</span>
        </button>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="flex-grow-1 min-w-0">
        <header className="glass topbar">
          <button className="btn btn-ghost d-lg-none" aria-label="Open menu" onClick={() => setOpen(true)}><i className="bi bi-list" /></button>
          <form className="search" onSubmit={(e) => { e.preventDefault(); go(`/leads?q=${encodeURIComponent(e.target.q.value)}`); }}>
            <i className="bi bi-search" /><input name="q" className="form-control" placeholder="Search name or phone" aria-label="Search leads" />
          </form>
          <div className="ms-auto"><ModeToggle /></div>
          <div className="text-end small d-none d-sm-block"><strong>{user.name}</strong><div className="muted text-capitalize">{user.role}</div></div>
          <div className="avatar">{user.name[0]}</div>
        </header>
        <main key={pathname} className="p-3 p-lg-4 enter"><Outlet context={openLead} /></main>
      </div>
      {lead && (
        <Modal wide={lead.type === "view"} title={{ new: "Add lead", edit: "Edit lead", view: "Lead details" }[lead.type]} onClose={close}>
          {lead.type === "view"
            ? <LeadDetails key={lead.id} id={lead.id} onEdit={() => openLead("edit", lead.id)} />
            : <LeadForm key={lead.id || "new"} id={lead.id} onClose={close} />}
        </Modal>
      )}
    </div>
  );
}
