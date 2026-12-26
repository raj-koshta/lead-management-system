import api from "./api";

const storeToken = (token) => {
  sessionStorage.setItem("access_token", token);
};

export async function login(credentials) {
  const { data } = await api.post("/auth/login", credentials);
  storeToken(data.data.access_token);
  localStorage.setItem("has_auth_session", "1");
  return data.data.user;
}

export async function refresh() {
  const { data } = await api.post("/auth/refresh");
  storeToken(data.data.access_token);
  localStorage.setItem("has_auth_session", "1");
  return data.data.user;
}

export async function currentUser() {
  const { data } = await api.get("/auth/me");
  return data.data;
}

export async function logout() {
  try {
    await api.post("/auth/logout");
  } finally {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("auth_user");
    localStorage.removeItem("has_auth_session");
  }
}
