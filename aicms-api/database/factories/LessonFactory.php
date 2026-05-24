<?php

namespace Database\Factories;

use App\Models\Lesson;
use App\Models\Course;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Lesson>
 */
class LessonFactory extends Factory
{
    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'title' => fake()->sentence(),
            'description' => fake()->optional()->paragraph(),
            'video_url' => null,
            'duration' => fake()->numberBetween(60, 3600),
            'sort_order' => fake()->numberBetween(1, 50),
            'is_free' => fake()->boolean(20),
        ];
    }
}
