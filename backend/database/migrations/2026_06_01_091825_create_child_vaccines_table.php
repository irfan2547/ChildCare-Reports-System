<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('child_vaccines', function (Blueprint $table) {
            $table->id();

            $table->foreignId('child_id')
                  ->constrained('children')
                  ->onDelete('cascade');

            $table->foreignId('vaccine_id')
                  ->constrained('vaccines')
                  ->onDelete('cascade');

            $table->date('given_date')->nullable();
            $table->date('next_due_date')->nullable();
            $table->enum('status', ['pending', 'given', 'missed'])
                  ->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('child_vaccines');
    }
};