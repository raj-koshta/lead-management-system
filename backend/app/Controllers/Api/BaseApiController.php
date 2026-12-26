<?php

namespace App\Controllers\Api;

use App\Controllers\BaseController;
use App\Services\AuthContext;

abstract class BaseApiController extends BaseController
{
    protected function json(array $data, int $status = 200)
    {
        return $this->response->setStatusCode($status)->setJSON($data);
    }

    protected function success(mixed $data = null, string $message = 'Request completed successfully', int $status = 200, array $extra = [])
    {
        return $this->json(array_merge([
            'status' => true,
            'message' => $message,
            'data' => $data,
        ], $extra), $status);
    }

    protected function failure(string $message, int $status = 400, array $errors = [])
    {
        $body = ['status' => false, 'message' => $message];
        if ($errors !== []) {
            $body['errors'] = $errors;
        }

        return $this->json($body, $status);
    }

    protected function body(): array
    {
        $body = $this->request->getJSON(true);
        return is_array($body) ? $body : [];
    }

    protected function user(): array
    {
        return AuthContext::user() ?? [];
    }
}
