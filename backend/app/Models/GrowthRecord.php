<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GrowthRecord extends Model
{
    protected $fillable = [
        'child_id',        // ✅ เพิ่มตรงนี้
        'recorded_date',
        'weight',
        'height',
        'head_circumference',
        'notes',
    ];

    public function child()
    {
        return $this->belongsTo(Child::class);
    }
}