import api from "./api";

export async function list() {
  const { data } = await api.get("/statuses");
  return data.data.map((status) => ({ ...status, id: Number(status.id) }));
}

export async function create(input) {
  const { data } = await api.post("/statuses", input);
  return data.data;
}

export async function update(id, input) {
  const { data } = await api.put(`/statuses/${id}`, input);
  return data.data;
}

export async function setActive(id, active) {
  const { data } = await api.patch(`/statuses/${id}/activation`, { active });
  return data.data;
}
