<?php

namespace App\Controllers\Api;

use App\Services\AuthContext;
use App\Services\AuthService;

class AuthController extends BaseApiController
{
    public function login()
    {
        $data = $this->body();
        $email = trim((string) ($data['email'] ?? ''));
        $password = (string) ($data['password'] ?? '');
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
            $errors = [];
            if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $errors['email'] = 'Enter a valid email address.';
            }
            if ($password === '') {
                $errors['password'] = 'Password is required.';
            }
            return $this->failure('Enter a valid email and password.', 422, $errors);
        }

        $tokens = (new AuthService())->login($email, $password);
        if ($tokens === null) {
            return $this->failure('Email or password is incorrect.', 401);
        }
        if (($tokens['inactive'] ?? false) === true) {
            return $this->failure('Your account has been deactivated. Please contact your administrator.', 403);
        }

        $this->setRefreshCookie($tokens['refresh_token'], $tokens['refresh_expires_in']);
        unset($tokens['refresh_token'], $tokens['refresh_expires_in']);
        return $this->success($tokens, 'Signed in successfully');
    }

    public function refresh()
    {
        if (!$this->isTrustedOrigin()) {
            return $this->failure('Request origin is not allowed.', 403);
        }

        $token = (string) ($this->request->getCookie('refresh_token') ?? '');
        $tokens = (new AuthService())->refresh($token);
        if ($tokens === null) {
            $this->clearRefreshCookie();
            return $this->failure('Refresh session is invalid or expired.', 401);
        }

        $this->setRefreshCookie($tokens['refresh_token'], $tokens['refresh_expires_in']);
        unset($tokens['refresh_token'], $tokens['refresh_expires_in']);
        return $this->success($tokens, 'Session refreshed successfully');
    }

    public function me()
    {
        return $this->success($this->user());
    }

    public function logout()
    {
        if (!$this->isTrustedOrigin()) {
            return $this->failure('Request origin is not allowed.', 403);
        }

        (new AuthService())->revoke((string) ($this->request->getCookie('refresh_token') ?? ''));
        $this->clearRefreshCookie();
        return $this->success(null, 'Signed out successfully');
    }

    private function isTrustedOrigin(): bool
    {
        $origin = $this->request->getHeaderLine('Origin');
        return $origin === '' || hash_equals((string) env('FRONTEND_ORIGIN', 'http://localhost:5173'), $origin);
    }

    private function setRefreshCookie(string $token, int $ttl): void
    {
        $this->response->setCookie(
            'refresh_token',
            $token,
            $ttl,
            '',
            '/api/auth',
            '',
            ENVIRONMENT === 'production',
            true,
            'Lax'
        );
    }

    private function clearRefreshCookie(): void
    {
        $this->response->setCookie(
            'refresh_token',
            '',
            -3600,
            '',
            '/api/auth',
            '',
            ENVIRONMENT === 'production',
            true,
            'Lax'
        );
    }
}
