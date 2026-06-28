<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vaccine extends Model
{
    protected $fillable = [
        'name',
        'description',
        'recommended_age_months',
        'dose_number',
    ];

    public function childVaccines()
    {
        return $this->hasMany(ChildVaccine::class);
    }
}