<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateLeadsTable extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => [
                'type' => 'BIGINT',
                'unsigned' => true,
                'auto_increment' => true,
            ],

            'name' => [
                'type' => 'VARCHAR',
                'constraint' => 150,
            ],

            'country_code' => [
                'type' => 'VARCHAR',
                'constraint' => 8,
            ],

            'phone' => [
                'type' => 'VARCHAR',
                'constraint' => 25,
            ],

            'status_id' => [
                'type' => 'INT',
                'unsigned' => true,
            ],

            'created_by' => [
                'type' => 'BIGINT',
                'unsigned' => true,
            ],

            'created_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],

            'updated_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
        ]);

        // Primary key
        $this->forge->addPrimaryKey('id');

        // Indexes
        $this->forge->addKey('created_by');
        $this->forge->addKey('status_id');
        $this->forge->addKey('created_at');

        // Prevent duplicate country code + phone combinations
        $this->forge->addKey(
            ['country_code', 'phone'],
            false,
            true
        );

        // Foreign keys
        $this->forge->addForeignKey(
            'created_by',
            'users',
            'id',
            'CASCADE',
            'RESTRICT'
        );

        $this->forge->addForeignKey(
            'status_id',
            'lead_statuses',
            'id',
            'CASCADE',
            'RESTRICT'
        );

        $this->forge->createTable('leads', true, [
            'ENGINE' => 'InnoDB',
        ]);
    }

    public function down()
    {
        $this->forge->dropTable('leads', true);
    }
}
