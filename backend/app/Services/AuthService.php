<?php

namespace App\Services;

use App\Models\AuthRefreshTokenModel;
use App\Models\UserModel;
use DomainException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use UnexpectedValueException;

class AuthService
{
    private function secret(): string
    {
        $secret = (string) env('JWT_SECRET', '');

        if (strlen($secret) < 32 || str_contains($secret, 'replace_with') || str_contains($secret, 'replace-with')) {
            throw new DomainException('JWT_SECRET must be configured with at least 32 random bytes.');
        }

        return $secret;
    }

    private function issuer(): string
    {
        return (string) env('JWT_ISSUER', 'http://localhost:8080');
    }

    private function audience(): string
    {
        return (string) env('JWT_AUDIENCE', 'lead-management-react');
    }

    private function accessTtl(): int
    {
        return max(60, (int) env('JWT_ACCESS_TTL', 900));
    }

    private function refreshTtl(): int
    {
        return max(300, (int) env('JWT_REFRESH_TTL', 604800));
    }

    public function publicUser(array $user): array
    {
        return [
            'id' => (int) $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role'],
        ];
    }

    public function login(string $email, string $password): ?array
    {
        $user = (new UserModel())->where('email', strtolower(trim($email)))->first();

        if ($user === null || !password_verify($password, $user['password_hash'])) {
            return null;
        }

        if ((int) $user['is_active'] !== 1) {
            return ['inactive' => true];
        }

        return $this->issueTokens($user);
    }

    public function issueTokens(array $user): array
    {
        $now = time();
        $accessExpiresAt = $now + $this->accessTtl();
        $accessToken = JWT::encode([
            'iss' => $this->issuer(),
            'aud' => $this->audience(),
            'sub' => (string) $user['id'],
            'iat' => $now,
            'nbf' => $now,
            'exp' => $accessExpiresAt,
            'jti' => bin2hex(random_bytes(16)),
        ], $this->secret(), 'HS256');

        $refreshToken = bin2hex(random_bytes(64));
        (new AuthRefreshTokenModel())->insert([
            'user_id' => (int) $user['id'],
            'token_hash' => hash('sha256', $refreshToken),
            'expires_at' => date('Y-m-d H:i:s', $now + $this->refreshTtl()),
            'created_at' => date('Y-m-d H:i:s', $now),
        ]);

        return [
            'access_token' => $accessToken,
            'expires_in' => $this->accessTtl(),
            'refresh_token' => $refreshToken,
            'refresh_expires_in' => $this->refreshTtl(),
            'user' => $this->publicUser($user),
        ];
    }

    public function refresh(string $refreshToken): ?array
    {
        if ($refreshToken === '') {
            return null;
        }

        $db = db_connect();
        $db->transBegin();
        $row = $db->query(
            'SELECT * FROM auth_refresh_tokens WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ? FOR UPDATE',
            [hash('sha256', $refreshToken), date('Y-m-d H:i:s')]
        )->getRowArray();

        if ($row === null) {
            $db->transRollback();
            return null;
        }

        $user = (new UserModel())->find($row['user_id']);
        if ($user === null || (int) $user['is_active'] !== 1) {
            $db->table('auth_refresh_tokens')->where('id', $row['id'])->update([
                'revoked_at' => date('Y-m-d H:i:s'),
            ]);
            $db->transCommit();
            return null;
        }

        $db->table('auth_refresh_tokens')->where('id', $row['id'])->update([
            'revoked_at' => date('Y-m-d H:i:s'),
        ]);
        $tokens = $this->issueTokens($user);
        $db->transCommit();

        return $tokens;
    }

    public function revoke(string $refreshToken): void
    {
        if ($refreshToken === '') {
            return;
        }

        (new AuthRefreshTokenModel())
            ->where('token_hash', hash('sha256', $refreshToken))
            ->where('revoked_at', null)
            ->set(['revoked_at' => date('Y-m-d H:i:s')])
            ->update();
    }

    public function verifyAccessToken(string $token): ?array
    {
        try {
            $claims = JWT::decode($token, new Key($this->secret(), 'HS256'));
        } catch (UnexpectedValueException | DomainException) {
            return null;
        }

        $audience = $claims->aud ?? null;
        $validAudience = is_string($audience)
            ? hash_equals($this->audience(), $audience)
            : (is_array($audience) && in_array($this->audience(), $audience, true));

        if (
            !isset($claims->iss, $claims->sub, $claims->iat, $claims->nbf, $claims->exp, $claims->jti)
            || !is_string($claims->sub)
            || !ctype_digit($claims->sub)
            || !hash_equals($this->issuer(), (string) $claims->iss)
            || !$validAudience
        ) {
            return null;
        }

        return ['id' => (int) $claims->sub];
    }
}
