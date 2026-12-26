<?php

namespace App\Controllers\Api;

use App\Models\LeadStatusModel;

class StatusController extends BaseApiController
{
    public function index()
    {
        $statuses = (new LeadStatusModel())->orderBy('id', 'ASC')->findAll();
        return $this->success(array_map(static fn (array $status): array => [
            'id' => (int) $status['id'],
            'name' => $status['name'],
            'active' => (bool) $status['is_active'],
        ], $statuses));
    }

    public function create()
    {
        $name = trim((string) ($this->body()['name'] ?? ''));
        if ($name === '' || mb_strlen($name) > 80) {
            return $this->failure('Enter a status name of 1 to 80 characters.', 422, [
                'name' => 'Enter a status name of 1 to 80 characters.',
            ]);
        }
        if ($this->nameExists($name)) {
            return $this->failure('That status already exists.', 409, ['name' => 'That status already exists.']);
        }

        $model = new LeadStatusModel();
        $id = $model->insert(['name' => $name, 'is_active' => 1], true);
        return $this->success($this->status($model->find($id)), 'Status created successfully', 201);
    }

    public function update(int $id)
    {
        $model = new LeadStatusModel();
        if ($model->find($id) === null) {
            return $this->failure('Status not found.', 404);
        }
        $name = trim((string) ($this->body()['name'] ?? ''));
        if ($name === '' || mb_strlen($name) > 80) {
            return $this->failure('Enter a status name of 1 to 80 characters.', 422, [
                'name' => 'Enter a status name of 1 to 80 characters.',
            ]);
        }
        if ($this->nameExists($name, $id)) {
            return $this->failure('That status already exists.', 409, ['name' => 'That status already exists.']);
        }

        $model->update($id, ['name' => $name]);
        return $this->success($this->status($model->find($id)), 'Status updated successfully');
    }

    public function activation(int $id)
    {
        $model = new LeadStatusModel();
        $status = $model->find($id);
        if ($status === null) {
            return $this->failure('Status not found.', 404);
        }
        $active = filter_var($this->body()['active'] ?? null, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        if ($active === null) {
            return $this->failure('active must be true or false.', 422, ['active' => 'Choose a status state.']);
        }

        $model->update($id, ['is_active' => $active ? 1 : 0]);
        return $this->success($this->status($model->find($id)), 'Status activation updated');
    }

    private function nameExists(string $name, ?int $exceptId = null): bool
    {
        $builder = db_connect()->table('lead_statuses')->where('name', $name);
        if ($exceptId !== null) {
            $builder->where('id !=', $exceptId);
        }
        return $builder->countAllResults() > 0;
    }

    private function status(array $status): array
    {
        return [
            'id' => (int) $status['id'],
            'name' => $status['name'],
            'active' => (bool) $status['is_active'],
        ];
    }
}
