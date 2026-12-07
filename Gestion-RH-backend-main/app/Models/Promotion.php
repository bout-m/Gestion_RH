<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Promotion extends Model
{
    protected $fillable = [
        'id_employee', 'type_promotion',
        'ancien_echelon', 'ancien_grade_id',
        'nouveau_echelon', 'nouveau_grade_id',
        'date_effet', 'observations',
    ];

    protected $casts = [
        'date_effet' => 'date',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class, 'id_employee');
    }

    public function ancienGrade()
    {
        return $this->belongsTo(Grade::class, 'ancien_grade_id');
    }

    public function nouveauGrade()
    {
        return $this->belongsTo(Grade::class, 'nouveau_grade_id');
    }
}