# Sistem Informasi Company Profile, Chatbot 24/7 & Portal CMS Admin Terpisah — Tuty Salon (v3.0)

**Kelompok 2 (Kelas 4IA06) — Universitas Gunadarma**
Mitra: **Tuty Salon (Tuty Hair & Beauty)** — Perum Griya Alam Sentosa Blok X 25 No. 100, Cileungsi, Bogor.

## Pembaruan Utama (v3.0 — Sinkron BRD v2, FSD v2 & Mockup Baru)
- **3 Kategori Layanan Resmi:** `Hair Care`, `Makeup`, dan `Nail Art` (seluruh referensi *Body Spa/Lulur* telah dihapus).
- **Palet Desain & Logo Baru:** Deep Plum (`#4A1530`), Berry Magenta (`#B80D57`), Soft Blush (`#F7E3EC`), Warm Cream (`#FDF8F9`) + logo baru **Tuty Hair & Beauty** (`public/logo-tuty.png`).
- **Kebijakan Walk-In & Kartu Kupon 10 Stempel:** Tanpa form booking online; dilengkapi tombol Redirect WhatsApp (`0812-8816-5666`), peta Google Maps Cileungsi, dan simulasi Kartu Kupon 10 Stempel (minimal transaksi Rp 100.000 dapat 1 stempel; kumpulkan 10 stempel untuk gratis perawatan rambut; pencatatan asli tetap kartu fisik di kasir).
- **Arsitektur Terpisah (3 Port):**
  - `backend/` → REST API Express + PostgreSQL (`tuty_salon_db`, 7 tabel) + JWT + bcrypt + Multer (**Port 5000**)
  - `frontend-public/` → Website Company Profile + Chatbot 24/7 (**Port 5173**)
  - `frontend-admin/` → Portal CMS Admin Terpisah dengan RBAC Owner vs Admin Staf (**Port 5174**)

---

## Cara Menjalankan di Lokal (Windows / VS Code)

### 1. Setup Database PostgreSQL
1. Buka **pgAdmin** atau terminal `psql`, lalu buat database baru bernama **`tuty_salon_db`**.
2. Jalankan file `database/schema.sql` terlebih dahulu.
3. Jalankan file `database/seed.sql` untuk mengisi 3 kategori layanan, katalog harga, promo kupon 10 stempel, galeri testimoni, dan FAQ Chatbot.

### 2. Jalankan Backend API (Terminal 1 — Port 5000)
```bash
cd backend
copy .env.example .env
# Edit file .env sesuai password PostgreSQL kamu
npm install
npm run seed:users
npm start
```
> `npm run seed:users` akan meng-generate hash `bcrypt` yang valid untuk akun default:
> - **Owner (Super Admin):** `owner@tutysalon.com` / `owner123`
> - **Admin Staf:** `staf@tutysalon.com` / `staf123`

### 3. Jalankan Website Publik (Terminal 2 — Port 5173)
```bash
cd frontend-public
npm install
npm run dev
```
Buka browser: **http://localhost:5173**

### 4. Jalankan Portal CMS Admin Terpisah (Terminal 3 — Port 5174)
```bash
cd frontend-admin
npm install
npm run dev
```
Buka browser: **http://localhost:5174**
