<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateLeadUpdatesTable extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => [
                'type' => 'BIGINT',
                'unsigned' => true,
                'auto_increment' => true,
            ],

            'lead_id' => [
                'type' => 'BIGINT',
                'unsigned' => true,
            ],

            'status_id' => [
                'type' => 'INT',
                'unsigned' => true,
            ],

            'message' => [
                'type' => 'TEXT',
            ],

            'next_interaction_date' => [
                'type' => 'DATE',
                'null' => true,
            ],

            'created_by' => [
                'type' => 'BIGINT',
                'unsigned' => true,
            ],

            'created_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
        ]);

        // Primary key
        $this->forge->addPrimaryKey('id');

        // Indexes
        $this->forge->addKey('lead_id');
        $this->forge->addKey('status_id');
        $this->forge->addKey('created_by');
        $this->forge->addKey('next_interaction_date');

        // Foreign keys
        $this->forge->addForeignKey(
            'lead_id',
            'leads',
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

        $this->forge->addForeignKey(
            'created_by',
            'users',
            'id',
            'CASCADE',
            'RESTRICT'
        );

        $this->forge->createTable('lead_updates', true, [
            'ENGINE' => 'InnoDB',
        ]);
    }

    public function down()
    {
        $this->forge->dropTable('lead_updates', true);
    }
}
