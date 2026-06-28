<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('growth_records', function (Blueprint $table) {
            $table->id();

            $table->foreignId('child_id')
                  ->constrained('children')
                  ->onDelete('cascade');

            $table->date('recorded_date');
            $table->float('weight')->nullable();
            $table->float('height')->nullable();
            $table->float('head_circumference')->nullable(); // เส้นรอบศีรษะ
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('growth_records');
    }
};