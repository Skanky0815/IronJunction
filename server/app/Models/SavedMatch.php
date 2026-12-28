<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SavedMatch extends Model
{
    protected $table = 'matches';

    protected $primaryKey = 'code';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = ['code', 'state'];
}
