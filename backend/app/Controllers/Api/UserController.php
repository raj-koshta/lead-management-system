<?php

namespace App\Controllers\Api;

use App\Models\UserModel;

class UserController extends BaseApiController
{
    public function index()
    {
        $users = (new UserModel())->select('id, name, email, role, is_active, created_at, updated_at')
            ->orderBy('name', 'ASC')
            ->findAll();
        return $this->success(array_map([$this, 'publicUser'], $users));
    }

    public function show(int $id)
    {
        $user = (new UserModel())->find($id);
        return $user === null
            ? $this->failure('User not found.', 404)
            : $this->success($this->publicUser($user));
    }

    public function create()
    {
        $input = $this->body();
        $errors = $this->validateUser($input, true);
        if ($errors !== []) {
            return $this->failure('Please correct the highlighted fields.', 422, $errors);
        }

        $model = new UserModel();
        if ($model->where('email', strtolower(trim($input['email'])))->first() !== null) {
            return $this->failure('That email is already in use.', 409, ['email' => 'That email is already in use.']);
        }

        $id = $model->insert([
            'name' => trim($input['name']),
            'email' => strtolower(trim($input['email'])),
            'password_hash' => password_hash($input['password'], PASSWORD_DEFAULT),
            'role' => $input['role'],
            'is_active' => 1,
        ], true);

        return $this->success($this->publicUser($model->find($id)), 'User created successfully', 201);
    }

    public function update(int $id)
    {
        $model = new UserModel();
        $target = $model->find($id);
        if ($target === null) {
            return $this->failure('User not found.', 404);
        }

        $input = $this->body();
        $errors = $this->validateUser($input, false);
        if ($errors !== []) {
            return $this->failure('Please correct the highlighted fields.', 422, $errors);
        }
        if ($model->where('email', strtolower(trim($input['email'])))->where('id !=', $id)->first() !== null) {
            return $this->failure('That email is already in use.', 409, ['email' => 'That email is already in use.']);
        }
        if ($id === (int) $this->user()['id'] && $input['role'] !== $target['role']) {
            return $this->failure('You cannot change your own role.', 422, ['role' => 'You cannot change your own role.']);
        }
        if ($target['role'] === 'admin' && $input['role'] !== 'admin' && (int) $target['is_active'] === 1) {
            $activeAdmins = $model->where('role', 'admin')->where('is_active', 1)->countAllResults();
            if ($activeAdmins <= 1) {
                return $this->failure('The only active administrator cannot be demoted.', 409);
            }
        }

        $fields = [
            'name' => trim($input['name']),
            'email' => strtolower(trim($input['email'])),
            'role' => $input['role'],
        ];
        if (isset($input['password']) && $input['password'] !== '') {
            $fields['password_hash'] = password_hash($input['password'], PASSWORD_DEFAULT);
        }
        $model->update($id, $fields);

        return $this->success($this->publicUser($model->find($id)), 'User updated successfully');
    }

    public function activation(int $id)
    {
        $model = new UserModel();
        $target = $model->find($id);
        if ($target === null) {
            return $this->failure('User not found.', 404);
        }

        $active = filter_var($this->body()['is_active'] ?? null, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        if ($active === null) {
            return $this->failure('is_active must be true or false.', 422, ['is_active' => 'Choose an account status.']);
        }
        if (!$active && $id === (int) $this->user()['id']) {
            return $this->failure('You cannot deactivate your own account.', 422);
        }
        if (!$active && $target['role'] === 'admin' && (int) $target['is_active'] === 1) {
            $activeAdmins = $model->where('role', 'admin')->where('is_active', 1)->countAllResults();
            if ($activeAdmins <= 1) {
                return $this->failure('The only active administrator cannot be deactivated.', 409);
            }
        }

        $model->update($id, ['is_active' => $active ? 1 : 0]);
        return $this->success($this->publicUser($model->find($id)), 'User activation updated');
    }

    private function validateUser(array $input, bool $creating): array
    {
        $errors = [];
        $name = trim((string) ($input['name'] ?? ''));
        $email = trim((string) ($input['email'] ?? ''));
        $role = (string) ($input['role'] ?? '');
        if ($name === '' || mb_strlen($name) > 120) {
            $errors['name'] = 'Name is required and must be 120 characters or fewer.';
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) {
            $errors['email'] = 'Enter a valid email address.';
        }
        if (!in_array($role, ['admin', 'user'], true)) {
            $errors['role'] = 'Choose a valid role.';
        }
        $password = (string) ($input['password'] ?? '');
        if (($creating || $password !== '') && mb_strlen($password) < 8) {
            $errors['password'] = 'Password must contain at least 8 characters.';
        }

        return $errors;
    }

    private function publicUser(array $user): array
    {
        return [
            'id' => (int) $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role'],
            'active' => (bool) $user['is_active'],
            'created_at' => $user['created_at'] ?? null,
            'updated_at' => $user['updated_at'] ?? null,
        ];
    }
}
