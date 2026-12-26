<?php

namespace App\Controllers\Api;

use App\Models\LeadModel;
use App\Models\LeadUpdateModel;
use App\Services\LeadService;
use DateTimeImmutable;

class LeadUpdateController extends BaseApiController
{
    public function index(int $leadId)
    {
        if ((new LeadService())->findAccessible($leadId, $this->user()) === null) {
            return $this->failure('Lead not found.', 404);
        }

        $updates = db_connect()->table('lead_updates')
            ->select('lead_updates.id, lead_updates.status_id, lead_statuses.name AS status, lead_updates.message, lead_updates.next_interaction_date, lead_updates.created_at, lead_updates.created_by, users.name AS created_by_name', false)
            ->join('lead_statuses', 'lead_statuses.id = lead_updates.status_id')
            ->join('users', 'users.id = lead_updates.created_by')
            ->where('lead_updates.lead_id', $leadId)
            ->orderBy('lead_updates.created_at', 'DESC')
            ->orderBy('lead_updates.id', 'DESC')
            ->get()
            ->getResultArray();

        return $this->success($updates);
    }

    public function create(int $leadId)
    {
        $leadService = new LeadService();
        $lead = $leadService->findAccessible($leadId, $this->user());
        if ($lead === null) {
            return $this->failure('Lead not found.', 404);
        }

        $input = $this->body();
        $message = trim((string) ($input['message'] ?? ''));
        $statusId = filter_var($input['status_id'] ?? null, FILTER_VALIDATE_INT);
        $nextDate = trim((string) ($input['next_interaction_date'] ?? ''));
        $errors = [];

        if ($message === '' || mb_strlen($message) > 10000) {
            $errors['message'] = 'A message of 1 to 10000 characters is required.';
        }
        if ($statusId === false || $statusId < 1 || db_connect()->table('lead_statuses')
            ->where('id', $statusId)->where('is_active', 1)->countAllResults() === 0) {
            $errors['status_id'] = 'Choose an active status.';
        }
        $parsedDate = $nextDate === '' ? false : DateTimeImmutable::createFromFormat('!Y-m-d', $nextDate);
        if ($nextDate !== '' && (
            !preg_match('/^\d{4}-\d{2}-\d{2}$/', $nextDate)
            || $parsedDate === false
            || $parsedDate->format('Y-m-d') !== $nextDate
        )) {
            $errors['next_interaction_date'] = 'Enter a valid date.';
        }
        if ($errors !== []) {
            return $this->failure('Please correct the highlighted fields.', 422, $errors);
        }

        $db = db_connect();
        $db->transBegin();
        $now = date('Y-m-d H:i:s');
        (new LeadUpdateModel())->insert([
            'lead_id' => $leadId,
            'status_id' => $statusId,
            'message' => $message,
            'next_interaction_date' => $nextDate === '' ? null : $nextDate,
            'created_by' => (int) $this->user()['id'],
            'created_at' => $now,
        ]);
        (new LeadModel())->update($leadId, ['status_id' => $statusId]);
        $db->transComplete();

        if (!$db->transStatus()) {
            return $this->failure('The update could not be saved.', 500);
        }

        return $this->success(null, 'Lead update added successfully', 201);
    }
}
