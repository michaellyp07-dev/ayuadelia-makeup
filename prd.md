PRD — AyuAdelia MakeUp (Demo Booking & Dashboard)

1. Ringkasan Proyek

Aplikasi web full-stack untuk studi kasus portofolio AyuAdelia MakeUp (@makeup_by_ayuadelia, Palangka Raya). Proyek ini menggabungkan halaman depan (Landing Page + Form Booking), sistem pencegahan jadwal bentrok, integrasi WhatsApp, dan Dashboard Admin dalam satu aplikasi yang di-deploy gratis di Netlify.

Status Proyek: Demo Portofolio (menggunakan foto asli dari Instagram @makeup_by_ayuadelia dengan izin pemilik; harga paket dan ketersediaan jadwal bersifat contoh).

2. Tujuan Produk

Untuk Calon Klien: Memudahkan melihat portofolio hasil makeup, mengecek pilihan paket layanan, melihat jadwal yang tersedia, dan melakukan pemesanan tanpa chat berulang-ulang dari nol.

Untuk Pemilik (MUA): Mengelola daftar pesanan masuk, mencegah double-booking pada tanggal dan jam yang sama, serta memperbarui status pembayaran/DP dari satu dashboard.

Untuk Portofolio Developer: Menunjukkan kemampuan membangun sistem web end-to-end (UI responsif, database relasional, autentikasi admin, dan integrasi WhatsApp) yang siap pakai untuk UMKM.

3. Ruang Lingkup Fitur

Fase 1 — MVP (Fokus Rilis Pertama)

A. Halaman Depan (Publik)

Banner Demo: Strip permanen di bagian paling atas bertuliskan "DEMO · DENGAN IZIN PEMILIK — Foto dari Instagram @makeup_by_ayuadelia. Harga & ketersediaan jadwal masih contoh."

Hero & Profil Singkat: Judul, lokasi (Palangka Raya), dan tombol utama (Lihat Paket & Booking Sekarang).

Katalog Layanan: Daftar 4 kategori utama sesuai profil MUA:

Wedding

Engagement

Party

Graduation
(Masing-masing menampilkan nama paket, estimasi durasi, kisaran harga contoh, dan poin singkat yang didapat).

Galeri Portofolio: Grid foto hasil makeup yang dikelompokkan berdasarkan kategori, sudah terkompresi (WebP), dan responsif di layar HP.

Form Booking & Cek Jadwal:

Input: Nama klien, Nomor WhatsApp, Pilih Layanan, Tanggal Acara, Jam Mulai, Lokasi (Home Service / Studio), dan Catatan Tambahan.

Validasi otomatis: Mengecek ke database apakah tanggal & slot jam tersebut sudah terisi booking berstatus Confirmed atau Pending.

Output: Menyimpan data ke database dengan kode booking unik (contoh: AA-20261126-01), lalu menampilkan tombol "Kirim Konfirmasi ke WhatsApp Admin" (wa.me) yang otomatis mengisi rincian pesanan ke dalam teks chat.

B. Dashboard Admin (Privat — Login)

Autentikasi: Halaman /admin/login menggunakan Supabase Auth (email & password).

Ringkasan Status: Jumlah booking baru (Pending), jadwal terdekat (Confirmed), dan total selesai (Completed).

Daftar & Filter Booking: Tabel/kartu pesanan dengan filter berdasarkan status (Pending, Confirmed, Completed, Cancelled) dan tanggal.

Aksi Cepat Admin: Mengubah status booking (misalnya dari Pending ke Confirmed setelah DP masuk) dan tombol kirim pesan pengingat ke WA klien.

Kelola Layanan & Galeri (Opsional MVP): Tambah/edit harga contoh layanan dan upload/hapus foto galeri.

Fase 2 — Upgrade (Integrasi Bot WA Otomatis)

Integrasi Meta WhatsApp Cloud API via webhook pada Next.js API Route (serverless di Netlify).

Pengiriman pesan konfirmasi otomatis ke WA klien begitu form booking disubmit.

Trigger notifikasi otomatis saat admin mengubah status menjadi Confirmed atau pengingat H-1 jadwal acara.

Balasan cepat dari klien via chat WA (misalnya CEK [Kode Booking]).

4. Alur Pengguna Utama (Fase 1)

Tahap

Aktor

Aktivitas

1

Calon Klien

Membuka landing page, melihat galeri dan paket layanan (Wedding/Engagement/Party/Graduation).

2

Calon Klien

Mengisi form booking dan memilih tanggal + jam acara.

3

Sistem

Mengecek ketersediaan slot di database Supabase agar tidak bentrok dengan jadwal lain.

4

Sistem

Menyimpan booking dengan status Pending, membuat kode booking unik, dan menyiapkan link wa.me terformat.

5

Calon Klien

Menekan tombol konfirmasi WhatsApp untuk mengirim detail booking ke admin.

6

Admin (MUA)

Login ke /admin, mengecek pesanan masuk, lalu mengubah status menjadi Confirmed setelah DP dikonfirmasi.

5. Kriteria Keberhasilan (Definition of Done)

Website berjalan live di URL Netlify tanpa error pada desktop maupun mobile.

Semua gambar galeri teroptimasi (WebP, ukuran ringan) dengan loading cepat.

Sistem berhasil menolak booking jika tanggal & jam bertabrakan dengan jadwal yang sudah ada.

Data booking tersimpan di Supabase dan langsung muncul di Dashboard Admin.

Halaman /admin tidak bisa diakses tanpa login yang valid.