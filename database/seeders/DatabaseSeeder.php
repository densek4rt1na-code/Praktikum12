<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(['email' => 'admin@sipustaka.test'], [
            'name' => 'Administrator',
            'password' => Hash::make('admin12345'),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        $member = User::updateOrCreate(['email' => 'user@sipustaka.test'], [
            'name' => 'Anggota Perpustakaan',
            'password' => Hash::make('user12345'),
            'role' => 'user',
            'email_verified_at' => now(),
        ]);

        $books = [
            ['Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 8],
            ['Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', 1980, 5],
            ['Pemrograman Web dengan Laravel & React', 'Budi Raharjo', 'Informatika', 2024, 10],
            ['Filosofi Teras', 'Henry Manampiring', 'Kompas', 2018, 6],
            ['Dasar-Dasar Basis Data', 'Abdul Kadir', 'Andi Offset', 2019, 7],
            ['Atomic Habits', 'James Clear', 'Gramedia', 2019, 4],
            ['Clean Code', 'Robert C. Martin', 'Prentice Hall', 2008, 3],
        ];

        $bookModels = [];
        foreach ($books as [$judul, $penulis, $penerbit, $tahun, $stok]) {
            $bookModels[] = Book::updateOrCreate(['judul' => $judul], [
                'penulis' => $penulis,
                'penerbit' => $penerbit,
                'tahun_terbit' => $tahun,
                'stok' => $stok,
            ]);
        }

        if (Loan::count() === 0 && count($bookModels) >= 3) {
            Loan::create([
                'book_id' => $bookModels[0]->id,
                'user_id' => $member->id,
                'nama_peminjam' => 'Andi Saputra',
                'judul_buku' => $bookModels[0]->judul,
                'tanggal_pinjam' => '2026-11-01',
                'tanggal_kembali' => '2026-11-08',
                'status' => 'Dikembalikan',
            ]);

            Loan::create([
                'book_id' => $bookModels[1]->id,
                'user_id' => $member->id,
                'nama_peminjam' => 'Budi Santoso',
                'judul_buku' => $bookModels[1]->judul,
                'tanggal_pinjam' => '2026-11-10',
                'tanggal_kembali' => '2026-11-17',
                'status' => 'Dipinjam',
            ]);
        }
    }
}
