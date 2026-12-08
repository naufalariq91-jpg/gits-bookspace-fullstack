# Panduan menjalankan dan mengumpulkan technical test (Mac)

## 1. Jalankan di Mac

1. Ekstrak ZIP ke folder Downloads.
2. Install Docker Desktop untuk Mac (pilih Apple Silicon atau Intel sesuai perangkat). Buka aplikasinya sampai Docker Engine berjalan.
3. Buka Terminal, masuk ke folder project hasil ekstrak. Jika folder berada di Downloads:

   ```bash
   cd ~/Downloads/bookspace
   bash scripts/setup-local.sh
   ```

4. Buka http://localhost:3000. Login demo: `demo@bookspace.example`, password `DemoBookspace2026!` (khusus demo lokal). Swagger tersedia di http://localhost:4000/docs/.
5. Cek `docker compose ps` dan `docker compose logs -f backend frontend` jika ada kendala. Untuk menghentikan tanpa menghapus data: `docker compose down`.

## 2. Verifikasi sebelum dikumpulkan

```bash
docker compose exec backend npm test
docker compose exec backend npm run test:integration
```

Untuk unit test frontend (tidak memerlukan dependency install): `cd frontend && npm test` bila Node.js 22 sudah terpasang. Jalankan semua langkah `docs/QA.md`. Build frontend dilakukan saat Docker membangun image. Pastikan aplikasi dapat login, membuat dan mengubah data, filter, pagination, logout serta membuka Swagger.

Jika menggunakan Node.js lokal, jalankan `npm install --package-lock-only` di masing-masing folder backend dan frontend untuk membuat lockfile; setelah itu install dan uji sesuai README. Jangan unggah file `.env` yang berisi rahasia. Jika belum memasang Node.js lokal, kamu bisa membuat lockfile dengan Docker, dari root project:

```bash
docker run --rm -v "$PWD/backend:/app" -w /app node:22-bookworm-slim npm install --package-lock-only --ignore-scripts
docker run --rm -v "$PWD/frontend:/app" -w /app node:22-bookworm-slim npm install --package-lock-only --ignore-scripts
```

Setelah lockfile dibuat, jalankan kembali `docker compose up --build -d` dan pengujian.

## 3. Upload ke GitHub

Buat repository kosong di GitHub dengan nama misalnya `gits-bookspace`. Jika private, pastikan reviewer diberi akses sesuai ketentuan recruiter. Jangan inisialisasi dengan README jika ingin menggunakan langkah di bawah.

```bash
# Dari root bookspace
git init
git add .
git status
# Periksa bahwa file .env tidak ikut masuk staging.
git commit -m "Implement publishing catalog fullstack assessment"
git branch -M main
git remote add origin https://github.com/USERNAME/gits-bookspace.git
git push -u origin main
```

Ganti `USERNAME` dengan username GitHub kamu. Login GitHub mungkin memerlukan credential manager atau personal access token; jangan menempelkan token ke repository/chat. Buka link repository dan periksa semua source, README, migration, seed, Swagger spec dan file `.env.example` sudah tersedia. Tempel link repository pada Google Form setelah memastikan persyaratan penggunaan bantuan AI dari recruiter terpenuhi.

## 4. Persiapan menjelaskan project

- Mengapa Express dan Next.js? Keduanya memakai JavaScript, dengan pemisahan REST API dan tampilan.
- Mengapa PostgreSQL? Relasi data penulis, penerbit, buku membutuhkan foreign key dan constraint; PostgreSQL juga diwajibkan sebagai salah satu opsi.
- Apa fungsi Prisma? ORM untuk mengakses database secara terstruktur, mengelola schema dan migration.
- Bagaimana login bekerja? Password di-hash menggunakan bcrypt. Backend membuat JWT dan menyimpan ID sesi di database. Middleware memverifikasi JWT dan sesi untuk semua endpoint CRUD.
- Bagaimana logout bekerja? Backend menghapus sesi sehingga token tersebut tidak dapat dipakai lagi, lalu membersihkan cookie.
- Apa bedanya frontend validation dan backend validation? Frontend memberi feedback cepat, backend menjadi validasi otoritatif karena API bisa diakses tanpa frontend.
- Bagaimana menjaga hubungan data? Book memiliki authorId dan publisherId wajib; penghapusan parent yang masih dipakai diblokir oleh foreign key.
- Bagaimana pagination? API menghitung total record sesuai filter dan mengambil hanya sejumlah `limit` dengan offset `(page-1)*limit`.
- Apa perbedaan migration dan seed? Migration membuat atau mengubah struktur tabel. Seed menambahkan contoh data.
- Bagaimana error handling? API memiliki format JSON konsisten dan status HTTP yang sesuai. Frontend menampilkan pesan, bukan error mentah.
- Apa yang dapat ditingkatkan jika aplikasi menjadi production? HTTPS, RBAC bila diperlukan, observability, rate limit yang cocok untuk proxy/cluster, backup, CI/CD, dan pengujian browser otomatis.

Pahami fungsi setiap file dan lakukan demo sendiri. Ini panduan belajar, bukan jawaban yang perlu dihafalkan kata per kata.
