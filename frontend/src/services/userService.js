import api from "./api";

export async function list() {
  const { data } = await api.get("/users");
  return data.data.map((user) => ({ ...user, id: Number(user.id) }));
}

export async function create(input) {
  const { data } = await api.post("/users", input);
  return data.data;
}

export async function update(id, input) {
  const { data } = await api.put(`/users/${id}`, input);
  return data.data;
}

export async function setActive(id, active) {
  const { data } = await api.patch(`/users/${id}/activation`, { is_active: active });
  return data.data;
}
