<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.


<!-- antislop:end -->
AGENTS.md — AyuAdelia MakeUp (Demo)

Dokumen ini menjadi panduan utama bagi AI coding agent (Google Antigravity) dalam membangun, memelihara, dan memverifikasi proyek AyuAdelia MakeUp (Demo).

Jika skill antislop-ai terpasang di .agents/skills/, ikuti seluruh aturan kebersihan kode dan anti-template generik dari skill tersebut di setiap sesi.

1. Konteks & Identitas Proyek

Nama Proyek: AyuAdelia MakeUp — Web Booking & Admin Dashboard (Demo Portofolio)

Lokasi Brand: Palangka Raya

Kategori Layanan: Wedding, Engagement, Party, Graduation

Banner Wajib: Seluruh halaman publik wajib menampilkan banner tipis di bagian paling atas:
DEMO · DENGAN IZIN PEMILIK — Foto dari Instagram @makeup_by_ayuadelia. Harga & jadwal masih contoh.

2. Tech Stack & Deployment

Framework: Next.js (App Router) dengan TypeScript (struktur root app/, tanpa src/)

Styling: Tailwind CSS

Database, Auth & Storage: Supabase (PostgreSQL, Supabase Auth, Supabase Storage)

Hosting: Netlify (Free Tier + Netlify Functions / Next.js Runtime)

Integrasi WhatsApp:

Fase 1 (Aktif): Simpan ke Supabase + redirect https://wa.me/... dengan template pesan terformat.

Fase 2 (Rencana): Webhook Meta WhatsApp Cloud API di app/api/whatsapp/webhook/route.ts.

3. Panduan Desain & UI/UX (Soft Neo-Brutalism + Editorial)

Gaya Visual Utama: Mengadopsi pendekatan editorial yang hangat, bersih, dan taktil (soft neo-brutalism):

Background Utama: Krem hangat / off-white lembut (#FAF7F5) dengan teks hitam pekat (#18181B) agar kontras tinggi (WCAG >= 4.5:1) dan warna foto makeup tetap menonjol.

Palet Aksen (selaras logo AA Ayu Adelia MAKEUP): Champagne Gold (#D4AF37 / #E5C76B) dan Soft Mauve/Rose (#D8A7B1).

Komponen Taktil: Tombol kapsul (pill buttons) dan kartu konten menggunakan garis tepi hitam tipis (1.5px solid #18181B) dengan bayangan tegas (solid offset shadow, misal 3px 3px 0px #18181B) yang memberi efek klik responsif.

Tipografi:

Judul (Headings): Font Serif editorial yang tegas dan anggun (misal Playfair Display atau Fraunces), dengan kata kunci tertentu memakai gaya italic dan highlight warna aksen lembut.

Isi & UI (Body): Font Sans-serif modern yang bersih dan mudah dibaca di HP (misal Plus Jakarta Sans atau Inter).

Struktur Halaman Depan:

Top Demo Banner + Navbar Simpel: Logo, menu (Paket, Galeri, Cara Booking), dan tombol CTA utama Booking Sekarang.

Hero Section: Badge lokasi & harga mulai, judul editorial besar, deskripsi singkat, 2 tombol CTA (Lihat Galeri & Booking Jadwal), 3 badge info singkat, serta tumpukan foto hasil makeup bergaya Polaroid yang saling bertumpuk ringan.

Banner Highlight / Cek Slot: Kartu lebar di bawah Hero untuk info musim acara (misal Musim Wisuda / Wedding) dan tombol cepat menuju cek jadwal.

Filter Interaktif & Katalog/Galeri: Baris filter berbentuk pill (Acara: Semua / Wedding / Engagement / Party / Graduation; Lokasi: Studio / Home Service) untuk menyaring galeri dan paket layanan.

Aturan Performa & Mobile-First:

Utamakan tampilan layar HP terlebih dahulu (mobile-first).

Semua gambar galeri wajib terkompresi (.webp / < 300 KB) dengan rasio aspek konsisten agar hemat bandwidth Netlify.

4. Skema Database (Supabase PostgreSQL)

Tabel services

Kolom

Tipe

Keterangan

id

uuid (PK)

Primary key

name

text

Contoh: Wedding, Engagement, Party, Graduation

slug

text (unique)

Identifier URL

price_start

integer

Harga mulai (contoh dalam Rupiah)

duration_minutes

integer

Estimasi durasi pengerjaan

description

text

Deskripsi singkat paket

is_active

boolean

Status tampil di landing page

Tabel bookings

Kolom

Tipe

Keterangan

id

uuid (PK)

Primary key

booking_code

text (unique)

Contoh: AA-20261126-01

client_name

text

Nama lengkap klien

client_whatsapp

text

Nomor WA klien (format 628...)

service_id

uuid (FK)

Relasi ke services.id

event_date

date

Tanggal acara

event_time

time

Jam mulai

location_type

text

studio atau home_service

address_or_notes

text

Alamat atau catatan tambahan

status

text

pending, confirmed, completed, cancelled

created_at

timestamptz

Waktu dibuat

Tabel portfolio_photos

Kolom

Tipe

Keterangan

id

uuid (PK)

Primary key

title

text

Judul look makeup

category

text

Wedding, Engagement, Party, Graduation

image_url

text

Path lokal /images/... atau URL Supabase Storage

created_at

timestamptz

Waktu ditambahkan

5. Aturan Teknis & Keamanan

Anti Double-Booking: Validasi bentrok jadwal (event_date & rentang event_time) wajib dilakukan di sisi server (API Route / Server Action) sebelum menyimpan booking baru, bukan hanya di sisi browser.

Proteksi Admin: Seluruh route di bawah /admin (kecuali /admin/login) dan API mutasi status booking wajib memverifikasi sesi Supabase Auth yang valid.

Environment Variables: Jangan pernah menaruh API key atau kredensial Supabase di dalam kode frontend. Gunakan .env.local dan konfigurasi Environment Variables di dashboard Netlify.

Kebersihan Kode: Gunakan TypeScript secara ketat (hindari tipe any), pisahkan logika validasi ke folder lib/, dan pastikan npm run build lolos tanpa error sebelum selesai.

6. Alur Verifikasi Sebelum Selesai

Setiap kali menyelesaikan fitur baru, pastikan hal berikut lolos pengecekan:

Halaman publik tampil rapi di ukuran layar HP (375px) dan desktop (1280px).

Submit booking baru tersimpan ke Supabase dan menolak jika slot jam sudah dipakai status pending/confirmed.

Link wa.me terbentuk dengan format pesan yang rapi dan nomor tujuan yang benar.

Login admin berhasil masuk ke /admin dan perubahan status booking tersimpan permanen setelah halaman di-refresh.