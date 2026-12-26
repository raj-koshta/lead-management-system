import { useState } from "react";
import { useStore } from "../data/storeContext";
import { Modal, PageHeader } from "../components/ui";

export default function Users() {
  const { users, user, saveUser, setUserActive, notify, showError } = useStore();
  const [f, setF] = useState(null);
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    if (users.some((u) => u.id !== f.id && u.email === f.email)) return notify("That email is already in use", true);
    try {
      await saveUser(f);
      setF(null);
      notify("User saved");
    } catch (error) {
      showError(error);
    }
  };
  const toggleActive = async (account) => {
    try {
      await setUserActive(account, !account.active);
      notify(`User ${account.active ? "deactivated" : "activated"}`);
    } catch (error) {
      showError(error);
    }
  };
  return (
    <>
      <PageHeader title="Users" sub="Manage who can sign in.">
        <button className="btn btn-glow" onClick={() => setF({ name: "", email: "", password: "", role: "user", active: true })}><i className="bi bi-person-plus me-1" />Add user</button>
      </PageHeader>
      <div className="row g-3">
        {users.map((u) => (
          <div className="col-md-6 col-xl-4" key={u.id}><div className="glass lift p-4">
            <div className="d-flex gap-3 align-items-center mb-3"><span className="avatar">{u.name[0]}</span><div className="min-w-0"><strong>{u.name}</strong><div className="muted small text-truncate">{u.email}</div></div></div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="pill text-capitalize">{u.role}</span>
              <div className="form-check form-switch"><input type="checkbox" role="switch" className="form-check-input" aria-label={`Active: ${u.name}`} checked={u.active} disabled={u.id === user.id} onChange={() => toggleActive(u)} /></div>
              <button className="btn btn-sm btn-ghost" onClick={() => setF(u)}><i className="bi bi-pencil me-1" />Edit</button>
            </div>
          </div></div>
        ))}
      </div>
      {f && <Modal title={f.id ? "Edit user" : "Add user"} onClose={() => setF(null)}>
        <form onSubmit={submit} className="d-grid gap-3">
          <input name="name" required className="form-control" placeholder="Name" value={f.name} onChange={set} />
          <input name="email" type="email" required className="form-control" placeholder="Email" value={f.email} onChange={set} />
          {!f.id && <input name="password" type="password" required minLength="8" className="form-control" placeholder="Password (8+ characters)" value={f.password} onChange={set} />}
          <select name="role" className="form-select" disabled={f.id === user.id} value={f.role} onChange={set}><option value="user">User</option><option value="admin">Admin</option></select>
          <button className="btn btn-glow">Save user</button>
        </form>
      </Modal>}
    </>
  );
}
