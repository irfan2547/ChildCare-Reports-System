<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Child extends Model
{
    protected $table = 'children';

    protected $fillable = [
        'parent_id',
        'first_name',
        'last_name',
        'birth_date',
        'gender',
        'weight',
        'height',
        'address',
        'latitude',   // ← เพิ่ม
        'longitude',  // ← เพิ่ม
    ];

    protected $casts = [
        'birth_date' => 'date',
        'latitude'  => 'decimal:8',  // ← เพิ่ม
        'longitude' => 'decimal:8',  // ← เพิ่ม
    ];

    public function parent()
    {
        return $this->belongsTo(ParentModel::class);
    }

    public function vaccines()
    {
        return $this->hasMany(ChildVaccine::class);
    }

    public function growthRecords()
    {
        return $this->hasMany(GrowthRecord::class)->orderBy('recorded_date');
    }
}