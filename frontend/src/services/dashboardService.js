import api from "./api";
import { list } from "./leadService";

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

export async function summary() {
  const { data } = await api.get("/dashboard/summary");
  return {
    totalLeads: Number(data.data.total_leads),
    statusCounts: data.data.status_counts.map((status) => ({
      id: Number(status.id),
      name: status.name,
      count: Number(status.lead_count),
    })),
    upcoming: data.data.upcoming_follow_ups.map(normalizeLead),
    recent: data.data.recent_leads.map(normalizeLead),
  };
}

export async function initialLeads() {
  return list({ page: 1, per_page: 10 });
}
