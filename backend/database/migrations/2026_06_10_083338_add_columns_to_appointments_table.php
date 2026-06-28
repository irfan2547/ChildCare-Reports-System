<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->foreignId('parent_id')
                  ->nullable()
                  ->after('child_id')
                  ->constrained('parent_models')
                  ->nullOnDelete();

            $table->string('doctor_name')->nullable()->after('appointment_type');
            $table->string('location')->nullable()->after('doctor_name');
            $table->text('notes')->nullable()->after('location');
            $table->string('comment')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropForeign(['parent_id']);
            $table->dropColumn(['parent_id', 'doctor_name', 'location', 'notes', 'comment']);
        });
    }
};