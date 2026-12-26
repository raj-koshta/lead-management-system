import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

let refreshRequest;

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const authRequest = /\/auth\/(login|refresh|logout)$/.test(original?.url || "");
    if (error.response?.status !== 401 || !original || original._retry || authRequest) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      refreshRequest ||= api.post("/auth/refresh")
        .then(({ data }) => {
          const token = data.data.access_token;
          sessionStorage.setItem("access_token", token);
          return token;
        })
        .finally(() => { refreshRequest = undefined; });
      const token = await refreshRequest;
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (refreshError) {
      sessionStorage.removeItem("access_token");
      sessionStorage.removeItem("auth_user");
      localStorage.removeItem("has_auth_session");
      return Promise.reject(refreshError);
    }
  },
);

export default api;
