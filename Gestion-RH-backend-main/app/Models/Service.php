<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'id_division',
        'nom_service',
        'abreviation',
    ];

    public function division()
    {
        return $this->belongsTo(Division::class, 'id_division');
    }

    public function employees()
    {
        return $this->hasMany(Employee::class, 'id_service');
    }
}