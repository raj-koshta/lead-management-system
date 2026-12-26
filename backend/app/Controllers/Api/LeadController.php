<?php

namespace App\Controllers\Api;

use App\Models\LeadModel;
use App\Services\LeadService;
use DomainException;

class LeadController extends BaseApiController
{
    public function index()
    {
        try {
            $result = (new LeadService())->list($this->user(), $this->request->getGet());
            return $this->success($result['data'], 'Leads fetched successfully', 200, [
                'pagination' => $result['pagination'],
            ]);
        } catch (DomainException $exception) {
            return $this->failure($exception->getMessage(), 422);
        }
    }

    public function show(int $id)
    {
        $lead = (new LeadService())->findAccessible($id, $this->user());
        return $lead === null
            ? $this->failure('Lead not found.', 404)
            : $this->success($lead);
    }

    public function create()
    {
        $service = new LeadService();
        $validated = $service->validateInput($this->body());
        if ($validated['errors'] !== []) {
            return $this->failure('Please correct the highlighted fields.', 422, $validated['errors']);
        }

        try {
            $id = $service->create($validated['values'], (int) $this->user()['id']);
        } catch (DomainException $exception) {
            return $this->failure($exception->getMessage(), 409, ['phone' => $exception->getMessage()]);
        }

        return $this->success($service->findAccessible($id, $this->user()), 'Lead created successfully', 201);
    }

    public function update(int $id)
    {
        $service = new LeadService();
        $lead = $service->findAccessible($id, $this->user());
        if ($lead === null) {
            return $this->failure('Lead not found.', 404);
        }

        $validated = $service->validateInput($this->body(), $lead);
        if ($validated['errors'] !== []) {
            return $this->failure('Please correct the highlighted fields.', 422, $validated['errors']);
        }

        try {
            $service->update($id, $validated['values'], (int) $this->user()['id']);
        } catch (DomainException $exception) {
            return $this->failure($exception->getMessage(), 409);
        }

        return $this->success($service->findAccessible($id, $this->user()), 'Lead updated successfully');
    }

    public function delete(int $id)
    {
        $service = new LeadService();
        if ($service->findAccessible($id, $this->user()) === null) {
            return $this->failure('Lead not found.', 404);
        }

        $db = db_connect();
        $db->transBegin();
        $db->table('lead_updates')->where('lead_id', $id)->delete();
        (new LeadModel())->delete($id);
        $db->transComplete();
        if (!$db->transStatus()) {
            return $this->failure('The lead could not be deleted.', 500);
        }

        return $this->success(null, 'Lead deleted successfully');
    }
}
