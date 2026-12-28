<?php

namespace Tests;

use App\Linked\LineData;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function line(): LineData
    {
        return LineData::fromFile(resource_path('line-data.json'));
    }
}
