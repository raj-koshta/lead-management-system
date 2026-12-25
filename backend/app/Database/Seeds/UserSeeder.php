<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run()
    {
        $users = [
            [
                'name' => 'Admin',
                'email' => 'admin@example.com',
                'password_hash' => password_hash(
                    'Admin@123',
                    PASSWORD_DEFAULT
                ),
                'role' => 'admin',
                'is_active' => 1,
                'created_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s'),
            ],
            [
                'name' => 'Normal User',
                'email' => 'user@example.com',
                'password_hash' => password_hash(
                    'User@123',
                    PASSWORD_DEFAULT
                ),
                'role' => 'user',
                'is_active' => 1,
                'created_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s'),
            ],
        ];

        $userTable = $this->db->table('users');

        foreach ($users as $user) {
            // Prevent duplicate email entries when seeder runs again.
            $existingUser = $userTable
                ->where('email', $user['email'])
                ->get()
                ->getRowArray();

            if (!$existingUser) {
                $userTable->insert($user);
            }
        }
    }
}
