import { useCallback, useEffect, useRef, useState } from "react";
import * as authService from "../services/authService";
import * as dashboardService from "../services/dashboardService";
import * as leadService from "../services/leadService";
import * as statusService from "../services/statusService";
import * as userService from "../services/userService";
import { StoreContext } from "./storeContext";

const errorMessage = (error) => error.response?.data?.message || error.message || "The request could not be completed.";

const loadWorkspace = async (account) => {
  const [statusRows, summary, page] = await Promise.all([
    statusService.list(),
    dashboardService.summary(),
    dashboardService.initialLeads(),
  ]);
  const userRows = account.role === "admin" ? await userService.list() : [];
  return { statusRows, summary, page, userRows };
};

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [pagination, setPagination] = useState({ current_page: 1, per_page: 10, total_records: 0, total_pages: 1 });
  const [ready, setReady] = useState(false);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);
  const leadQuery = useRef({ page: 1, per_page: 10 });
  const applyWorkspace = useCallback(({ statusRows, summary, page, userRows }) => {
    setStatuses(statusRows);
    setDashboard(summary);
    setLeads(page.rows);
    setPagination(page.pagination);
    setUsers(userRows);
  }, []);
  const notify = useCallback((message, isError = false) => {
    setToast({ id: ++toastSequence.current, message, isError });
  }, []);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const hasSession = sessionStorage.getItem("access_token") || localStorage.getItem("has_auth_session");
      if (!hasSession) {
        setReady(true);
        return;
      }
      try {
        const account = sessionStorage.getItem("access_token")
          ? await authService.currentUser()
          : await authService.refresh();
        if (!active) return;
        setUser(account);
        applyWorkspace(await loadWorkspace(account));
      } catch (error) {
        if (!active) return;
        sessionStorage.removeItem("access_token");
        setUser(null);
        if (error.response?.status !== 401) {
          setLoadError(errorMessage(error));
          notify(errorMessage(error), true);
        }
      } finally {
        if (active) setReady(true);
      }
    };
    bootstrap();
    return () => { active = false; };
  }, [applyWorkspace, notify]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshLeads = useCallback(async (query = leadQuery.current) => {
    setLoadingLeads(true);
    setLoadError("");
    leadQuery.current = query;
    try {
      const result = await leadService.list(query);
      setLeads(result.rows);
      setPagination(result.pagination);
      return result;
    } catch (error) {
      setLoadError(errorMessage(error));
      throw error;
    } finally {
      setLoadingLeads(false);
    }
  }, []);

  const refreshDashboard = useCallback(async () => {
    const summary = await dashboardService.summary();
    setDashboard(summary);
    return summary;
  }, []);

  const login = async (credentials) => {
    setLoadError("");
    const account = await authService.login(credentials);
    applyWorkspace(await loadWorkspace(account));
    setUser(account);
    notify("Signed in successfully");
    return account;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setLeads([]);
      setDashboard(null);
      setUsers([]);
      setStatuses([]);
      setPagination({ current_page: 1, per_page: 10, total_records: 0, total_pages: 1 });
      notify("Signed out");
    }
  };

  const saveLead = async (input) => {
    const status = statuses.find((item) => item.name === input.status);
    const payload = {
      name: input.name,
      country_code: input.code || input.country_code,
      phone: input.phone,
      status_id: status?.id || input.statusId,
    };
    const saved = input.id
      ? await leadService.update(input.id, payload)
      : await leadService.create(payload);
    await refreshLeads();
    await refreshDashboard();
    return saved;
  };

  const removeLead = async (id) => {
    await leadService.remove(id);
    await refreshLeads();
    await refreshDashboard();
  };

  const saveUser = async (input) => {
    const saved = input.id
      ? await userService.update(input.id, input)
      : await userService.create(input);
    setUsers(await userService.list());
    return saved;
  };

  const setUserActive = async (account, active) => {
    await userService.setActive(account.id, active);
    setUsers(await userService.list());
  };

  const saveStatus = async (input) => {
    const saved = input.id
      ? await statusService.update(input.id, { name: input.name })
      : await statusService.create({ name: input.name });
    setStatuses(await statusService.list());
    await refreshLeads();
    await refreshDashboard();
    return saved;
  };

  const setStatusActive = async (status, active) => {
    await statusService.setActive(status.id, active);
    setStatuses(await statusService.list());
    await refreshDashboard();
  };

  const addUpdate = async (id, input) => {
    const status = statuses.find((item) => item.name === input.status);
    await leadService.addUpdate(id, {
      status_id: input.statusId || status?.id,
      message: input.message,
      next_interaction_date: input.next || null,
    });
    await refreshLeads();
    await refreshDashboard();
  };

  const showError = useCallback((error) => notify(errorMessage(error), true), [notify]);

  return (
    <StoreContext.Provider value={{
      user,
      users,
      statuses,
      leads,
      visible: leads,
      dashboard,
      pagination,
      ready,
      loadingLeads,
      loadError,
      login,
      logout,
      refreshLeads,
      refreshDashboard,
      saveLead,
      removeLead,
      saveUser,
      setUserActive,
      saveStatus,
      setStatusActive,
      addUpdate,
      notify,
      showError,
    }}>
      {children}
      {toast && (
        <div className={`glass toast-pop ${toast.isError ? "toast-error" : "toast-success"}`} role={toast.isError ? "alert" : "status"} aria-live={toast.isError ? "assertive" : "polite"}>
          <i className={`bi ${toast.isError ? "bi-exclamation-circle-fill" : "bi-check-circle-fill"} me-2`} />
          <span>{toast.message}</span>
          <button type="button" className="toast-close" aria-label="Dismiss notification" onClick={() => setToast(null)}><i className="bi bi-x-lg" /></button>
        </div>
      )}
    </StoreContext.Provider>
  );
}
