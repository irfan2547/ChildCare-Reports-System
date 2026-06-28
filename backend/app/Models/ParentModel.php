<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Child;

class ParentModel extends Model
{
    protected $table = 'parent_models';

    protected $fillable = [
        'first_name',
        'last_name',
        'phone',
        'email',
        'address',
    ];

    public function children()
    {
        return $this->hasMany(Child::class, 'parent_id'); // ✅ บอก foreign key ตรงๆ
    }
}