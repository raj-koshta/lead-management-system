<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class LeadStatusSeeder extends Seeder
{
    public function run()
    {
        $statuses = [
            ['name' => 'New', 'is_active' => 1],
            ['name' => 'Contacted', 'is_active' => 1],
            ['name' => 'Interested', 'is_active' => 1],
            ['name' => 'Follow-up', 'is_active' => 1],
            ['name' => 'Converted', 'is_active' => 1],
            ['name' => 'Not Interested', 'is_active' => 1],
        ];

        $now = date('Y-m-d H:i:s');

        foreach ($statuses as &$status) {
            $status['created_at'] = $now;
            $status['updated_at'] = $now;
        }

        unset($status);

        $this->db->table('lead_statuses')->insertBatch($statuses);
    }
}
