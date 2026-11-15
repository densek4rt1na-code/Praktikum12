<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>403 Forbidden - SiPustaka</title>
    <style>
        body {
            margin: 0;
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #f8fafc;
            color: #0f172a;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 2.5rem 2rem;
            max-width: 460px;
            width: 90%;
            text-align: center;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
        }
        .code {
            font-size: 4.5rem;
            font-weight: 800;
            line-height: 1;
            color: #dc2626;
            margin: 0 0 0.5rem 0;
        }
        .title {
            font-size: 1.35rem;
            font-weight: 700;
            margin: 0 0 0.75rem 0;
        }
        .desc {
            color: #64748b;
            font-size: 0.95rem;
            line-height: 1.5;
            margin: 0 0 1.5rem 0;
        }
        .btn {
            display: inline-block;
            background-color: #0f172a;
            color: #ffffff;
            text-decoration: none;
            padding: 0.625rem 1.25rem;
            border-radius: 8px;
            font-size: 0.875rem;
            font-weight: 600;
        }
        .btn:hover {
            background-color: #1e293b;
        }
    </style>
</head>
<body>
    <div class="card">
        <p class="code">403</p>
        <h1 class="title">Akses Ditolak (403 Forbidden)</h1>
        <p class="desc">
            {{ $exception->getMessage() ?: 'Anda tidak memiliki hak akses untuk membuka halaman khusus admin ini.' }}
        </p>
        <a href="{{ url('/books') }}" class="btn">Kembali ke Daftar Buku</a>
    </div>
</body>
</html>
