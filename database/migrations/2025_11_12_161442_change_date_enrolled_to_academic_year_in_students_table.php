<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class ChangeDateEnrolledToAcademicYearInStudentsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('students', function (Blueprint $table) {
            // Rename date_enrolled to academic_year and change type to string
            $table->string('academic_year')->nullable()->after('year_level');
        });

        // Copy existing date_enrolled data to academic_year if needed
        // Then drop the old column
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn('date_enrolled');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('students', function (Blueprint $table) {
            // Reverse: add back date_enrolled and remove academic_year
            $table->date('date_enrolled')->nullable()->after('year_level');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn('academic_year');
        });
    }
}
