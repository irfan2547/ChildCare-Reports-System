<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ChildVaccine extends Model
{
    protected $fillable = [
        'child_id',
        'vaccine_id',
        'given_date',
        'next_due_date',
        'status',
        'notes',
    ];

    public function child()
    {
        return $this->belongsTo(Child::class);
    }

    public function vaccine()
    {
        return $this->belongsTo(Vaccine::class);
    }
}