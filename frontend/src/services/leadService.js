import api from "./api";

const normalizeLead = (lead) => ({
  ...lead,
  id: Number(lead.id),
  code: lead.country_code,
  statusId: Number(lead.status_id),
  createdBy: Number(lead.created_by),
  createdByName: lead.creator_name,
  createdAt: lead.created_at,
  updatedAt: lead.updated_at,
  next: lead.next_interaction_date || "",
});

export async function list(params = {}) {
  const { data } = await api.get("/leads", { params });
  return { rows: data.data.map(normalizeLead), pagination: data.pagination };
}

export async function get(id) {
  const { data } = await api.get(`/leads/${id}`);
  return normalizeLead(data.data);
}

export async function create(input) {
  const { data } = await api.post("/leads", input);
  return normalizeLead(data.data);
}

export async function update(id, input) {
  const { data } = await api.put(`/leads/${id}`, input);
  return normalizeLead(data.data);
}

export async function remove(id) {
  await api.delete(`/leads/${id}`);
}

export async function listUpdates(id) {
  const { data } = await api.get(`/leads/${id}/updates`);
  return data.data.map((entry) => ({
    ...entry,
    createdByName: entry.created_by_name,
    next: entry.next_interaction_date || "",
    at: entry.created_at,
  }));
}

export async function addUpdate(id, input) {
  await api.post(`/leads/${id}/updates`, input);
}

export async function importCsv(file) {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post("/leads/import", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function exportCsv(params = {}) {
  const { data } = await api.get("/leads/export", { params, responseType: "blob" });
  return data;
}
