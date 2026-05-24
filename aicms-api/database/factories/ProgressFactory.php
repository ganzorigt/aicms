<?php

namespace Database\Factories;

use App\Models\Progress;
use App\Models\User;
use App\Models\Lesson;
use App\Models\Course;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Progress>
 */
class ProgressFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->student(),
            'lesson_id' => Lesson::factory(),
            'course_id' => Course::factory(),
            'is_completed' => fake()->boolean(),
            'watched_seconds' => fake()->numberBetween(0, 3600),
        ];
    }
}
