<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Grade extends Model
{
    protected $fillable = [
    'id_cadre',
    'intitule_grade',
    'annees_requises',
    'type_cadre',    
    'echelon_max',   
    ];

    public function cadre()
    {
        return $this->belongsTo(Cadre::class, 'id_cadre');
    }

    public function employees()
    {
        return $this->hasMany(Employee::class, 'id_grade');
    }
}