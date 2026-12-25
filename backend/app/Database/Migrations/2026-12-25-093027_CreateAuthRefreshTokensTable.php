<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateAuthRefreshTokensTable extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => [
                'type' => 'BIGINT',
                'unsigned' => true,
                'auto_increment' => true,
            ],
            'user_id' => [
                'type' => 'BIGINT',
                'unsigned' => true,
            ],
            'token_hash' => [
                'type' => 'CHAR',
                'constraint' => 64,
            ],
            'expires_at' => [
                'type' => 'DATETIME',
            ],
            'revoked_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
            'created_at' => [
                'type' => 'DATETIME',
            ],
        ]);

        // Primary key
        $this->forge->addPrimaryKey('id');

        // Unique refresh token hash
        $this->forge->addUniqueKey('token_hash');

        // Indexes
        $this->forge->addKey('user_id');
        $this->forge->addKey('expires_at');

        // Foreign key
        $this->forge->addForeignKey(
            'user_id',
            'users',
            'id',
            'CASCADE',
            'RESTRICT'
        );

        $this->forge->createTable('auth_refresh_tokens', true, [
            'ENGINE' => 'InnoDB',
        ]);
    }

    public function down()
    {
        $this->forge->dropTable('auth_refresh_tokens', true);
    }
}