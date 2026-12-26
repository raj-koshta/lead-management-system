<?php

namespace App\Controllers\Api;

use App\Services\LeadService;

class DashboardController extends BaseApiController
{
    public function summary()
    {
        $user = $this->user();
        $service = new LeadService();
        $visible = $service->builder($user);
        $total = (clone $visible)->countAllResults();

        $leadJoin = 'leads.status_id = lead_statuses.id';
        if (($user['role'] ?? null) !== 'admin') {
            $leadJoin .= ' AND leads.created_by = ' . (int) $user['id'];
        }
        $countsBuilder = db_connect()->table('lead_statuses')
            ->select('lead_statuses.id, lead_statuses.name, COUNT(leads.id) AS lead_count', false)
            ->join('leads', $leadJoin, 'left')
            ->groupBy('lead_statuses.id, lead_statuses.name');
        $statusCounts = $countsBuilder->get()->getResultArray();

        $upcoming = $service->builder($user)
            ->having('next_interaction_date IS NOT NULL', null, false)
            ->orderBy('next_interaction_date', 'ASC')
            ->limit(5)
            ->get()
            ->getResultArray();
        $recent = $service->builder($user)
            ->orderBy('leads.updated_at', 'DESC')
            ->orderBy('leads.id', 'DESC')
            ->limit(5)
            ->get()
            ->getResultArray();

        return $this->success([
            'total_leads' => $total,
            'status_counts' => $statusCounts,
            'upcoming_follow_ups' => $upcoming,
            'recent_leads' => $recent,
        ]);
    }
}
