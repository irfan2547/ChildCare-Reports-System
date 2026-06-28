<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    protected $fillable = [
        'child_id',
        'appointment_date',
        'appointment_type',
        'doctor_name',
        'location',
        'status',
        'notes',
    ];

    public function child()
    {
        return $this->belongsTo(Child::class);
    }
}