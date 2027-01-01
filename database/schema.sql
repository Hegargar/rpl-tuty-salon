-- ============================================================================
-- DATABASE SCHEMA: tuty_salon_db (PostgreSQL)
-- Proyek PPPL Kelompok 2 — Tuty Salon (Tuty Hair & Beauty)
-- 7 Tabel Utama sesuai FSD v2.0 & ERD (3 Kategori Resmi: Hair Care, Makeup, Nail Art)
-- ============================================================================

DROP TABLE IF EXISTS tb_chatbot_kb CASCADE;
DROP TABLE IF EXISTS tb_galleries CASCADE;
DROP TABLE IF EXISTS tb_promos_coupons CASCADE;
DROP TABLE IF EXISTS tb_services CASCADE;
DROP TABLE IF EXISTS tb_service_categories CASCADE;
DROP TABLE IF EXISTS tb_salon_profile CASCADE;
DROP TABLE IF EXISTS tb_users CASCADE;

-- 1. Tabel Pengguna CMS (Owner & Admin Staf)
CREATE TABLE tb_users (
    id_user SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'staff')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Profil Salon (1:1 dengan tb_users)
CREATE TABLE tb_salon_profile (
    id_profile SERIAL PRIMARY KEY,
    id_user INT REFERENCES tb_users(id_user) ON DELETE SET NULL,
    salon_name VARCHAR(100) NOT NULL,
    tagline VARCHAR(150),
    address TEXT NOT NULL,
    whatsapp_number VARCHAR(20) NOT NULL,
    instagram_handle VARCHAR(50),
    tiktok_handle VARCHAR(50),
    facebook_name VARCHAR(100),
    email VARCHAR(100),
    opening_hours VARCHAR(100) NOT NULL,
    google_maps_embed TEXT,
    google_maps_url TEXT,
    about_us TEXT,
    walkin_policy TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Kategori Layanan (3 Kategori Resmi: Hair Care, Makeup, Nail Art)
CREATE TABLE tb_service_categories (
    id_category SERIAL PRIMARY KEY,
    category_name VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

-- 4. Tabel Katalog Layanan & Harga
CREATE TABLE tb_services (
    id_service SERIAL PRIMARY KEY,
    id_category INT NOT NULL REFERENCES tb_service_categories(id_category) ON DELETE RESTRICT,
    updated_by INT REFERENCES tb_users(id_user) ON DELETE SET NULL,
    service_name VARCHAR(100) NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    price_note VARCHAR(60),
    description TEXT,
    image_url VARCHAR(255),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabel Promo & Aturan Kartu Kupon Loyalitas 10 Stempel
CREATE TABLE tb_promos_coupons (
    id_promo SERIAL PRIMARY KEY,
    updated_by INT REFERENCES tb_users(id_user) ON DELETE SET NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    coupon_rules TEXT,
    banner_url VARCHAR(255),
    valid_until DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabel Galeri Hasil Styling & Testimoni
CREATE TABLE tb_galleries (
    id_gallery SERIAL PRIMARY KEY,
    id_category INT NOT NULL REFERENCES tb_service_categories(id_category) ON DELETE RESTRICT,
    uploaded_by INT REFERENCES tb_users(id_user) ON DELETE SET NULL,
    title VARCHAR(100) NOT NULL,
    image_url VARCHAR(255),
    customer_name VARCHAR(100) NOT NULL,
    customer_testimonial TEXT NOT NULL,
    rating INT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. Tabel Knowledge Base Asisten Virtual (Chatbot 24/7)
CREATE TABLE tb_chatbot_kb (
    id_kb SERIAL PRIMARY KEY,
    updated_by INT REFERENCES tb_users(id_user) ON DELETE SET NULL,
    intent_topic VARCHAR(50) NOT NULL,
    keywords TEXT NOT NULL,
    response_answer TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indeks untuk mempercepat pencarian katalog & chatbot
CREATE INDEX idx_services_category ON tb_services(id_category);
CREATE INDEX idx_services_available ON tb_services(is_available);
CREATE INDEX idx_galleries_category ON tb_galleries(id_category);
CREATE INDEX idx_chatbot_intent ON tb_chatbot_kb(intent_topic);
