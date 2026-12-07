<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cadre extends Model
{
    protected $fillable = [ //momkiin tmodifie ghiir had les 2 attribut f BD 
        'intitule_cadre',
        'famille_grade',
    ];

    public function grades() //la relation entre cadres et grades
    {
        return $this->hasMany(Grade::class, 'id_cadre');
    }

    public function employees() //la relation entre cades et employtees
    {
        return $this->hasMany(Employee::class, 'id_cadre');
    }
}