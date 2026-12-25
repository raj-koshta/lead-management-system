import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext();
export const useStore = () => useContext(Ctx);

const users = [
  { id: 1, name: "Aarav Admin", email: "admin@example.com", role: "admin", active: true },
  { id: 2, name: "Priya User", email: "user@example.com", role: "user", active: true },
];
const statuses = ["New", "Contacted", "Interested", "Follow-up", "Converted", "Not Interested"]
  .map((name, i) => ({ id: i + 1, name, active: true }));
const names = ["Rohan Sharma", "Neha Verma", "Kabir Khan", "Isha Patel", "Vikram Singh", "Ananya Rao", "Dev Mehta", "Sara Thomas", "Arjun Nair", "Meera Joshi", "Kunal Jain", "Tara Das"];
const leads = names.map((name, i) => ({
  id: i + 1, name, code: "+91", phone: String(9876500010 + i),
  status: statuses[i % 6].name, createdBy: (i % 2) + 1,
  createdAt: `2026-12-${10 + i}`, updatedAt: `2026-12-${12 + i}`,
  next: i % 3 === 0 ? `2026-12-${28 + (i % 4)}` : "",
  history: [{ status: "New", message: "Lead added to the pipeline.", by: users[i % 2].name, at: `2026-12-${10 + i} 10:00`, next: "" }],
}));

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem("demo_user")));
  const [data, setData] = useState({ leads, users, statuses });
  const [toast, setToast] = useState("");

  useEffect(() => { sessionStorage.setItem("demo_user", JSON.stringify(user)); }, [user]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const save = (key, item) => setData((d) => ({
    ...d,
    [key]: item.id ? d[key].map((x) => (x.id === item.id ? item : x))
      : [...d[key], { ...item, id: Math.max(0, ...d[key].map((x) => x.id)) + 1 }],
  }));
  const removeLead = (id) => setData((d) => ({ ...d, leads: d.leads.filter((l) => l.id !== id) }));
  const visible = user?.role === "admin" ? data.leads : data.leads.filter((l) => l.createdBy === user?.id);

  return (
    <Ctx.Provider value={{ ...data, user, setUser, visible, save, removeLead, notify: setToast }}>
      {children}
      {toast && <div className="glass toast-pop" role="status"><i className="bi bi-check-circle-fill text-mint me-2" />{toast}</div>}
    </Ctx.Provider>
  );
}
