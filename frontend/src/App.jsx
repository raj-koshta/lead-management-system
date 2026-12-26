import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Users from "./pages/Users";
import Statuses from "./pages/Statuses";
import Settings from "./pages/Settings";
import { useStore } from "./data/storeContext";
import { WorkspaceSkeleton } from "./components/ui";

export default function App() {
  const { user, ready } = useStore();
  const { pathname } = useLocation();
  const admin = (page) => (user?.role === "admin" ? page : <Navigate to="/dashboard" replace />);
  if (!ready) return <WorkspaceSkeleton pathname={pathname} />;
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={user ? <AppLayout /> : <Navigate to="/login" replace />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/users" element={admin(<Users />)} />
        <Route path="/statuses" element={admin(<Statuses />)} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
