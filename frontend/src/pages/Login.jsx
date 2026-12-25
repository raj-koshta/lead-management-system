import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useStore } from "../data/store";
import { ModeToggle } from "../data/theme";

export default function Login() {
  const { user, setUser, users } = useStore();
  const [form, setForm] = useState({ email: "admin@example.com", password: "password123" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = (e) => {
    e.preventDefault();
    const found = users.find((u) => u.email === form.email.trim() && u.active);
    if (!found || form.password !== "password123") return setError("Email or password is incorrect.");
    setUser(found);
  };
  return (
    <div className="login">
      <div className="position-fixed top-0 end-0 m-3"><ModeToggle /></div>
      <form className={`glass solid p-4 p-md-5 enter ${error ? "shake" : ""}`} onSubmit={submit}>
        <div className="brand mb-3"><i className="bi bi-stars logo" /><span>LeadFlow</span></div>
        <h1 className="h4 fw-bold">Welcome back</h1>
        <p className="muted">Sign in to manage your leads.</p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <label className="form-label" htmlFor="email">Email</label>
        <input id="email" type="email" required className="form-control mb-3" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label className="form-label" htmlFor="password">Password</label>
        <div className="input-group mb-4">
          <input id="password" type={show ? "text" : "password"} required className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button type="button" className="btn btn-ghost" aria-label="Show or hide password" onClick={() => setShow(!show)}><i className={`bi bi-eye${show ? "-slash" : ""}`} /></button>
        </div>
        <button className="btn btn-glow w-100">Sign in</button>
        <p className="muted small mt-3 mb-0">Demo: admin@example.com or user@example.com, password123</p>
      </form>
    </div>
  );
}
