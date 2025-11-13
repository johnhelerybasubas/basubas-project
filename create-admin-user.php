<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

echo "Creating admin user...\n";

// Check if user already exists
$existingUser = User::where('email', 'admin@gmail.com')->first();

if ($existingUser) {
    echo "User already exists! Updating password...\n";
    $existingUser->password = Hash::make('password123');
    $existingUser->name = 'John Helery Basubas';
    $existingUser->role = 'Admin';
    $existingUser->status = 'Active';
    $existingUser->save();
    echo "User updated successfully!\n";
} else {
    // Create new user
    $user = User::create([
        'name' => 'John Helery Basubas',
        'email' => 'admin@gmail.com',
        'password' => Hash::make('password123'),
        'role' => 'Admin',
        'status' => 'Active',
    ]);
    
    echo "Admin user created successfully!\n";
}

echo "\n";
echo "Login Credentials:\n";
echo "Email: admin@gmail.com\n";
echo "Password: password123\n";
echo "\n";
echo "You can now login and change your password from the profile page.\n";
