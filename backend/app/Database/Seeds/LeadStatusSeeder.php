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

        $table = $this->db->table('lead_statuses');
        foreach ($statuses as $status) {
            if ($table->where('name', $status['name'])->countAllResults() > 0) {
                continue;
            }
            $table->insert($status + ['created_at' => $now, 'updated_at' => $now]);
        }
    }
}
