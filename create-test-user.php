<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

// Create or update admin user
$user = User::updateOrCreate(
    ['email' => 'admin@gmail.com'],
    [
        'name' => 'John Helery Basubas',
        'password' => Hash::make('password123'),
        'role' => 'Admin',
        'status' => 'Active'
    ]
);

echo "Test user created/updated successfully!\n";
echo "Email: admin@gmail.com\n";
echo "Password: password123\n";
echo "User ID: " . $user->id . "\n";
