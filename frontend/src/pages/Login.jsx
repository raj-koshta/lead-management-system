import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useStore } from "../data/storeContext";
import { ModeToggle } from "../data/theme";

export default function Login() {
  const { user, login, loadError, showError } = useStore();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in. Check the API connection and try again.");
      showError(requestError);
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="login">
      <div className="position-fixed top-0 end-0 m-3"><ModeToggle /></div>
      <form className={`glass solid p-4 p-md-5 enter ${error ? "shake" : ""}`} onSubmit={submit}>
        <div className="brand mb-3"><i className="bi bi-stars logo" /><span>LeadFlow</span></div>
        <h1 className="h4 fw-bold">Welcome back</h1>
        <p className="muted">Sign in to manage your leads.</p>
        {loadError && <div className="alert alert-warning py-2">{loadError}</div>}
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <label className="form-label" htmlFor="email">Email</label>
        <input id="email" type="email" required className="form-control mb-3" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label className="form-label" htmlFor="password">Password</label>
        <div className="input-group mb-4">
          <input id="password" type={show ? "text" : "password"} required className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button type="button" className="btn btn-ghost" aria-label="Show or hide password" onClick={() => setShow(!show)}><i className={`bi bi-eye${show ? "-slash" : ""}`} /></button>
        </div>
        <button className="btn btn-glow w-100" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button>
        <p className="muted small mt-3 mb-0">Use the credentials created by the backend seeders.</p>
      </form>
    </div>
  );
}
