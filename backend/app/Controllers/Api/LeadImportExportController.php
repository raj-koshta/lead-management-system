<?php

namespace App\Controllers\Api;

use App\Models\LeadStatusModel;
use App\Services\LeadService;
use DomainException;

class LeadImportExportController extends BaseApiController
{
    public function import()
    {
        $file = $this->request->getFile('file');
        if ($file === null || !$file->isValid() || $file->getError() !== UPLOAD_ERR_OK) {
            return $this->failure('Choose a valid CSV file to import.', 422, ['file' => 'A CSV file is required.']);
        }
        if ($file->getSize() > 5 * 1024 * 1024 || strtolower($file->getExtension()) !== 'csv') {
            return $this->failure('The import file must be a CSV no larger than 5 MB.', 422);
        }

        $handle = fopen($file->getTempName(), 'rb');
        if ($handle === false) {
            return $this->failure('The uploaded CSV could not be read.', 422);
        }
        $headers = fgetcsv($handle, null, ',', '"', '');
        if (!is_array($headers)) {
            fclose($handle);
            return $this->failure('The CSV file is empty.', 422);
        }
        $headers = array_map(static fn ($header): string => strtolower(trim((string) $header)), $headers);
        $required = ['name', 'country_code', 'phone', 'status'];
        if (array_diff($required, $headers) !== []) {
            fclose($handle);
            return $this->failure('CSV headers must include name, country_code, phone, and status.', 422);
        }

        $statuses = [];
        foreach ((new LeadStatusModel())->where('is_active', 1)->findAll() as $status) {
            $statuses[mb_strtolower($status['name'])] = (int) $status['id'];
        }
        $service = new LeadService();
        $successCount = 0;
        $rowErrors = [];
        $line = 1;

        while (($row = fgetcsv($handle, null, ',', '"', '')) !== false) {
            $line++;
            if ($row === [null] || $row === []) {
                continue;
            }
            $input = array_combine($headers, array_pad($row, count($headers), ''));
            if ($input === false) {
                $rowErrors[] = ['row' => $line, 'errors' => ['row' => 'The row has an invalid number of columns.']];
                continue;
            }
            $countryCode = preg_replace('/\s+/', '', trim((string) ($input['country_code'] ?? '')));
            $input['country_code'] = str_starts_with($countryCode, '+') ? $countryCode : '+' . $countryCode;
            $input['status_id'] = $statuses[mb_strtolower(trim((string) ($input['status'] ?? '')))] ?? null;
            if ($input['status_id'] === null) {
                $rowErrors[] = ['row' => $line, 'errors' => ['status' => 'Status is missing or inactive.']];
                continue;
            }

            $validated = $service->validateInput($input);
            if ($validated['errors'] !== []) {
                $rowErrors[] = ['row' => $line, 'errors' => $validated['errors']];
                continue;
            }
            try {
                $service->create($validated['values'], (int) $this->user()['id']);
                $successCount++;
            } catch (DomainException $exception) {
                $rowErrors[] = ['row' => $line, 'errors' => ['phone' => $exception->getMessage()]];
            }
        }
        fclose($handle);

        return $this->success([
            'imported' => $successCount,
            'failed' => count($rowErrors),
            'errors' => $rowErrors,
        ], 'CSV import completed');
    }

    public function export()
    {
        $builder = (new LeadService())->builder($this->user());
        $search = trim((string) $this->request->getGet('search'));
        if ($search !== '') {
            $digits = preg_replace('/\D+/', '', $search);
            $builder->groupStart()->like('leads.name', $search);
            if ($digits !== '') {
                $builder->orLike('leads.phone', $digits);
            }
            $builder->groupEnd();
        }
        $statusId = $this->request->getGet('status_id');
        if ($statusId !== null && $statusId !== '') {
            $builder->where('leads.status_id', (int) $statusId);
        }
        $rows = $builder->orderBy('leads.id', 'DESC')->get()->getResultArray();

        $stream = fopen('php://temp', 'r+');
        fputcsv($stream, ['name', 'country_code', 'phone', 'status'], ',', '"', '');
        foreach ($rows as $row) {
            $countryCode = (string) $row['country_code'];
            if (!str_starts_with($countryCode, '+')) {
                $countryCode = '+' . $countryCode;
            }
            fputcsv($stream, [$row['name'], $countryCode, $row['phone'], $row['status']], ',', '"', '');
        }
        rewind($stream);
        $csv = stream_get_contents($stream);
        fclose($stream);

        return $this->response
            ->setHeader('Content-Type', 'text/csv; charset=UTF-8')
            ->setHeader('Content-Disposition', 'attachment; filename="leads.csv"')
            ->setBody($csv);
    }
}
