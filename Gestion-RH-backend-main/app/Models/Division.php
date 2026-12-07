<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Division extends Model
{
    protected $fillable = [
        'nom_division',
        'abreviation',
    ];

    public function services()
    {
        return $this->hasMany(Service::class, 'id_division');
    }
}