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
    Schema::create('home_visits', function (Blueprint $table) {
        $table->id();

        $table->foreignId('child_id')
              ->constrained('children')
              ->onDelete('cascade');

        $table->foreignId('volunteer_id')
              ->constrained('users')
              ->onDelete('cascade');

        $table->dateTime('visit_date');

        $table->text('note')->nullable();

        $table->decimal('latitude', 10, 8)->nullable();
        $table->decimal('longitude', 11, 8)->nullable();

        $table->timestamps();
    });
}
};
