<?php

namespace App\Services;

use App\Models\LeadModel;
use CodeIgniter\Database\Exceptions\DatabaseException;
use DomainException;

class LeadService
{
    public function builder(array $user)
    {
        $builder = db_connect()->table('leads')
            ->select('leads.*, lead_statuses.name AS status, users.name AS creator_name', false)
            ->select(
                '(SELECT MIN(lead_updates.next_interaction_date) FROM lead_updates WHERE lead_updates.lead_id = leads.id AND lead_updates.next_interaction_date >= CURDATE()) AS next_interaction_date',
                false
            )
            ->join('lead_statuses', 'lead_statuses.id = leads.status_id')
            ->join('users', 'users.id = leads.created_by');

        if (($user['role'] ?? null) !== 'admin') {
            $builder->where('leads.created_by', (int) $user['id']);
        }

        return $builder;
    }

    public function list(array $user, array $params): array
    {
        $page = filter_var($params['page'] ?? 1, FILTER_VALIDATE_INT);
        $perPage = filter_var($params['per_page'] ?? 10, FILTER_VALIDATE_INT);
        if ($page === false || $page < 1 || $perPage === false || $perPage < 1 || $perPage > 100) {
            throw new DomainException('Page must be positive and per_page must be between 1 and 100.');
        }
        if (
            isset($params['status_id'])
            && $params['status_id'] !== ''
            && filter_var($params['status_id'], FILTER_VALIDATE_INT) === false
        ) {
            throw new DomainException('status_id must be a positive integer.');
        }

        $builder = $this->builder($user);
        $search = trim((string) ($params['search'] ?? ''));
        if ($search !== '') {
            $digits = preg_replace('/\D+/', '', $search);
            $builder->groupStart()->like('leads.name', $search);
            if ($digits !== '') {
                $builder->orLike('leads.phone', $digits);
            }
            $builder->groupEnd();
        }
        if (isset($params['status_id']) && $params['status_id'] !== '') {
            $builder->where('leads.status_id', (int) $params['status_id']);
        }

        $total = (clone $builder)->countAllResults();
        $rows = $builder
            ->orderBy('leads.created_at', 'DESC')
            ->orderBy('leads.id', 'DESC')
            ->limit($perPage, ($page - 1) * $perPage)
            ->get()
            ->getResultArray();

        return [
            'data' => $rows,
            'pagination' => [
                'current_page' => $page,
                'per_page' => $perPage,
                'total_records' => $total,
                'total_pages' => max(1, (int) ceil($total / $perPage)),
            ],
        ];
    }

    public function findAccessible(int $id, array $user): ?array
    {
        return $this->builder($user)->where('leads.id', $id)->get()->getRowArray() ?: null;
    }

    public function validateInput(array $input, ?array $existing = null): array
    {
        $name = trim((string) ($input['name'] ?? ''));
        $countryCode = preg_replace('/\s+/', '', (string) ($input['country_code'] ?? ''));
        $phoneInput = trim((string) ($input['phone'] ?? ''));
        $phone = preg_replace('/\D+/', '', $phoneInput);
        $statusId = filter_var($input['status_id'] ?? null, FILTER_VALIDATE_INT);
        $errors = [];

        if ($name === '' || mb_strlen($name) > 150) {
            $errors['name'] = 'Name is required and must be 150 characters or fewer.';
        }
        if (!preg_match('/^\+[1-9]\d{0,6}$/', $countryCode)) {
            $errors['country_code'] = 'Enter a country calling code such as +91.';
        }
        if (!preg_match('/^[\d\s().-]+$/', $phoneInput) || !preg_match('/^\d{7,15}$/', $phone)) {
            $errors['phone'] = 'Phone must contain 7 to 15 digits.';
        }
        if ($statusId === false || $statusId < 1) {
            $errors['status_id'] = 'Choose a valid status.';
        } else {
            $statusQuery = db_connect()->table('lead_statuses')->where('id', $statusId);
            if ($existing === null || (int) $existing['status_id'] !== $statusId) {
                $statusQuery->where('is_active', 1);
            }
            if ($statusQuery->countAllResults() === 0) {
                $errors['status_id'] = 'Choose an active status.';
            }
        }

        if ($errors === []) {
            $duplicates = db_connect()->table('leads')
                ->where('country_code', $countryCode)
                ->where('phone', $phone);
            if ($existing !== null) {
                $duplicates->where('id !=', (int) $existing['id']);
            }
            if ($duplicates->countAllResults() > 0) {
                $errors['phone'] = 'A lead with this country code and phone already exists.';
            }
        }

        return [
            'errors' => $errors,
            'values' => [
                'name' => $name,
                'country_code' => $countryCode,
                'phone' => $phone,
                'status_id' => $statusId,
            ],
        ];
    }

    public function create(array $values, int $userId): int
    {
        $db = db_connect();
        $db->transBegin();

        try {
            $id = (new LeadModel())->insert($values + ['created_by' => $userId], true);
            $status = db_connect()->table('lead_statuses')
                ->select('name')
                ->where('id', (int) $values['status_id'])
                ->get()
                ->getRowArray();
            $this->recordStatus(
                (int) $id,
                (int) $values['status_id'],
                $userId,
                'Lead created. Initial status: ' . ($status['name'] ?? 'Unknown') . '.'
            );
            $db->transComplete();

            if (!$db->transStatus()) {
                throw new \RuntimeException('Lead creation and initial history could not be saved.');
            }

            return (int) $id;
        } catch (DatabaseException $exception) {
            $db->transRollback();
            if ($this->isDuplicateKey($exception)) {
                throw new DomainException('A lead with this country code and phone already exists.', 0, $exception);
            }
            throw $exception;
        } catch (\Throwable $exception) {
            $db->transRollback();
            throw $exception;
        }
    }

    public function update(int $id, array $values, int $userId): void
    {
        $db = db_connect();
        $db->transBegin();

        try {
            $current = $db->query(
                'SELECT status_id FROM leads WHERE id = ? FOR UPDATE',
                [$id]
            )->getRowArray();
            if ($current === null) {
                throw new DomainException('Lead not found.');
            }

            $statusChanged = (int) $current['status_id'] !== (int) $values['status_id'];
            $hasHistory = $db->table('lead_updates')
                ->where('lead_id', $id)
                ->countAllResults() > 0;
            (new LeadModel())->update($id, $values);

            if ($statusChanged) {
                $oldStatus = db_connect()->table('lead_statuses')
                    ->select('name')
                    ->where('id', (int) $current['status_id'])
                    ->get()
                    ->getRowArray();
                $newStatus = db_connect()->table('lead_statuses')
                    ->select('name')
                    ->where('id', (int) $values['status_id'])
                    ->get()
                    ->getRowArray();

                $oldName = $oldStatus['name'] ?? 'Unknown';
                $newName = $newStatus['name'] ?? 'Unknown';
                if (!$hasHistory) {
                    $this->recordStatus(
                        $id,
                        (int) $current['status_id'],
                        $userId,
                        "Current status before this edit: {$oldName}. Earlier history was unavailable."
                    );
                }
                $this->recordStatus(
                    $id,
                    (int) $values['status_id'],
                    $userId,
                    "Status changed from {$oldName} to {$newName} while editing the lead."
                );
            } elseif (!$hasHistory) {
                $status = db_connect()->table('lead_statuses')
                    ->select('name')
                    ->where('id', (int) $values['status_id'])
                    ->get()
                    ->getRowArray();
                $statusName = $status['name'] ?? 'Unknown';
                $this->recordStatus(
                    $id,
                    (int) $values['status_id'],
                    $userId,
                    "Status recorded while editing the lead: {$statusName}."
                );
            }

            $db->transComplete();
            if (!$db->transStatus()) {
                throw new \RuntimeException('Lead changes and status history could not be saved.');
            }
        } catch (DatabaseException $exception) {
            $db->transRollback();
            if ($this->isDuplicateKey($exception)) {
                throw new DomainException('A lead with this country code and phone already exists.', 0, $exception);
            }
            throw $exception;
        } catch (\Throwable $exception) {
            $db->transRollback();
            throw $exception;
        }
    }

    private function recordStatus(int $leadId, int $statusId, int $userId, string $message): void
    {
        (new \App\Models\LeadUpdateModel())->insert([
            'lead_id' => $leadId,
            'status_id' => $statusId,
            'message' => $message,
            'created_by' => $userId,
            'created_at' => date('Y-m-d H:i:s'),
        ]);
    }

    private function isDuplicateKey(DatabaseException $exception): bool
    {
        $cause = $exception->getPrevious();
        return (int) $exception->getCode() === 1062
            || ($cause !== null && (int) $cause->getCode() === 1062);
    }
}