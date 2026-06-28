<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('risk_assessments', function (Blueprint $table) {
        $table->id();

        $table->foreignId('child_id')
              ->constrained('children')
              ->onDelete('cascade');

        $table->enum('risk_level', [
            'low',
            'medium',
            'high'
        ]);

        $table->float('ai_score');

        $table->text('reason')->nullable();

        $table->timestamps();
    });
}
};
