<?php

namespace App\Providers;

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;
use PDO;
use Throwable;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (Config::get('database.default') === 'mysql') {
            $this->ensureMysqlDatabaseReady();
        }
    }

    /**
     * Pastikan database MySQL db_sipustaka tersedia dan sudah termigrasi + ter-seed.
     * Bila MySQL belum dinyalakan, fallback otomatis ke SQLite agar aplikasi tidak error 500.
     */
    protected function ensureMysqlDatabaseReady(): void
    {
        $host = Config::get('database.connections.mysql.host', '127.0.0.1');
        $port = Config::get('database.connections.mysql.port', '3306');
        $dbName = Config::get('database.connections.mysql.database', 'db_sipustaka');
        $user = Config::get('database.connections.mysql.username', 'root');
        $pass = Config::get('database.connections.mysql.password', '');

        $dsns = [
            "mysql:host={$host};port={$port}" => null,
            'mysql:unix_socket=/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock' => '/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock',
        ];

        $connected = false;
        foreach ($dsns as $dsn => $socket) {
            try {
                $pdo = new PDO($dsn, (string) $user, (string) $pass, [
                    PDO::ATTR_TIMEOUT => 1,
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                ]);
                $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                if ($socket !== null) {
                    Config::set('database.connections.mysql.unix_socket', $socket);
                    DB::purge('mysql');
                }
                $connected = true;
                break;
            } catch (Throwable) {
                // Coba koneksi berikutnya
            }
        }

        if (! $connected) {
            $sqlitePath = database_path('database.sqlite');
            if (! file_exists($sqlitePath)) {
                @touch($sqlitePath);
            }
            Config::set('database.connections.sqlite.database', $sqlitePath);
            Config::set('database.default', 'sqlite');
            DB::purge('sqlite');
        }

        $this->app->booted(function (): void {
            try {
                if (! Schema::hasTable('users') || ! Schema::hasTable('books') || ! Schema::hasTable('loans')) {
                    Artisan::call('migrate', ['--seed' => true, '--force' => true]);
                }
            } catch (Throwable) {
                // Abaikan bila sedang menjalankan perintah CLI migrasi
            }
        });
    }
}
