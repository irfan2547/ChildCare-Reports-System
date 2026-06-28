<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->string('doctor_name')->nullable()->after('appointment_type');
            $table->string('location')->nullable()->after('doctor_name');
            $table->text('notes')->nullable()->after('location');
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropColumn(['doctor_name', 'location', 'notes']);
        });
    }
};