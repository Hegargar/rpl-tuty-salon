-- ============================================================================
-- SEED DATA AWAL: tuty_salon_db
-- CATATAN: Jalankan juga `node backend/scripts/seedUsers.js` untuk memastikan
-- hash bcrypt akun Owner & Staf 100% valid dengan versi bcrypt lokal.
-- ============================================================================

-- 1. Akun Default (password default akan di-hash ulang oleh scripts/seedUsers.js)
-- Owner: owner@tutysalon.com / owner123
-- Staf : staf@tutysalon.com  / staf123
INSERT INTO tb_users (name, email, password_hash, role, is_active) VALUES
('Ibu Tuty Handayani', 'owner@tutysalon.com', '$2a$10$placeholderHashRunSeedUsersScriptOwner', 'owner', TRUE),
('Admin Staf Tuty Salon', 'staf@tutysalon.com', '$2a$10$placeholderHashRunSeedUsersScriptStaff', 'staff', TRUE)
ON CONFLICT (email) DO NOTHING;

-- 2. Profil Resmi Tuty Salon (Tuty Hair & Beauty)
INSERT INTO tb_salon_profile (
    id_user, salon_name, tagline, address, whatsapp_number,
    instagram_handle, tiktok_handle, facebook_name, email,
    opening_hours, google_maps_embed, google_maps_url, about_us, walkin_policy
) VALUES (
    1,
    'Tuty Salon',
    'Hair & Beauty • Est. 2014',
    'Perumahan Griya Alam Sentosa Blok X 25 No. 100 (Dekat SD Cinyosog 2), Pasir Angin, Kec. Cileungsi, Kabupaten Bogor, Jawa Barat 16820',
    '6281288165666',
    '@TUTY_SALON',
    '@Tuty289',
    'Tuty Handayani',
    'Tuty289@Gmail.com',
    'Setiap Hari, 09.00 – 20.00 WIB',
    'https://www.google.com/maps?q=Perumahan+Griya+Alam+Sentosa+Blok+X+25+Cileungsi+Bogor&output=embed',
    'https://www.google.com/maps/search/?api=1&query=Perumahan+Griya+Alam+Sentosa+Blok+X+25+No+100+Cileungsi+Bogor',
    'Berdiri sejak tahun 2014 di Cileungsi, Tuty Salon (Tuty Hair & Beauty) hadir sebagai salon khusus wanita usia 16–50 tahun yang mengutamakan kenyamanan, hasil rapi, dan harga bersahabat untuk perawatan Hair Care, Makeup, dan Nail Art.',
    'Tuty Salon menerapkan layanan Walk-In (datang langsung tanpa booking slot jam online) agar antrean tetap tertib dan adil. Sebelum berangkat, Kakak dapat menghubungi WhatsApp resmi kami untuk menanyakan kondisi keramaian salon.'
);

-- 3. Tiga Kategori Layanan Resmi (Hair Care, Makeup, Nail Art)
INSERT INTO tb_service_categories (category_name, slug, description) VALUES
('Hair Care', 'hair-care', 'Perawatan dan penataan rambut lengkap mulai dari potong, cuci blow, creambath, hair mask, smoothing, hingga pewarnaan rambut.'),
('Makeup', 'makeup', 'Rias wajah profesional untuk wisuda, pesta, lamaran, acara sekolah/kuliah, lengkap dengan layanan hairdo & sanggul modern.'),
('Nail Art', 'nail-art', 'Perawatan kuku manicure, pedicure, gel polish, dan desain nail art estetik sesuai selera.');

-- 4. Katalog Layanan & Harga (3 Kategori Resmi)
INSERT INTO tb_services (id_category, updated_by, service_name, price, price_note, description, is_available, is_featured) VALUES
-- Hair Care (id_category = 1)
(1, 1, 'Potong Rambut + Cuci + Vitamin', 35000, 'Per kunjungan', 'Potong rambut rapi sesuai bentuk wajah dilengkapi cuci bersih dan vitamin rambut.', TRUE, TRUE),
(1, 1, 'Cuci + Blow Variasi / Catok Curly', 45000, 'Mulai dari', 'Penataan rambut natural, blow masuk, atau catok curly tahan lama.', TRUE, FALSE),
(1, 1, 'Creambath Tradisional / Buah', 65000, 'Termasuk pijat kepala', 'Perawatan nutrisi akar rambut dengan krim pilihan dan pijatan relaksasi kepala.', TRUE, TRUE),
(1, 1, 'Hair Mask Intensive Repair', 85000, 'Untuk rambut kering/diwarnai', 'Masker rambut intensif mengembalikan kelembutan dan kilau rambut.', TRUE, FALSE),
(1, 1, 'Smoothing Rambut Lurus Natural', 250000, 'Mulai dari (sesuai panjang)', 'Pelurusan rambut lembut, tidak kaku, dan tampak sehat berkilau.', TRUE, TRUE),
(1, 1, 'Hair Coloring / Cat Rambut Fashion', 180000, 'Mulai dari (sesuai panjang)', 'Pewarnaan rambut merata dengan pilihan warna natural hingga fashion.', TRUE, FALSE),

-- Makeup (id_category = 2)
(2, 1, 'Makeup Flawless / Bold (Dewasa)', 150000, 'Tahan lama', 'Rias wajah flawless natural maupun bold glam untuk pesta, lamaran, atau acara resmi.', TRUE, TRUE),
(2, 1, 'Makeup + Catok / Curly', 170000, 'Paket praktis', 'Paket lengkap rias wajah ditambah penataan rambut catok lurus atau curly.', TRUE, TRUE),
(2, 1, 'Makeup + Sanggul Modern / Tempel', 180000, 'Favorit Wisuda & Kondangan', 'Rias wajah lengkap dengan sanggul modern atau sanggul tempel rapi.', TRUE, TRUE),
(2, 1, 'Makeup Anak SMA / Kuliah (+ Hairdo)', 150000, 'Tambah hairdo +Rp 30.000', 'Rias wajah segar untuk wisuda sekolah, prom, atau sidang skripsi.', TRUE, FALSE),
(2, 1, 'Makeup Anak SD / SMP (+ Hairdo)', 120000, 'Tambah hairdo +Rp 30.000', 'Rias wajah ringan dan aman untuk pentas seni, kartinian, atau perpisahan.', TRUE, FALSE),
(2, 1, 'Makeup Anak TK (+ Hairdo)', 80000, 'Tambah hairdo +Rp 20.000', 'Rias wajah lembut khusus anak TK untuk lomba atau acara sekolah.', TRUE, FALSE),

-- Nail Art (id_category = 3)
(3, 1, 'Manicure Basic (Perawatan Kuku Tangan)', 50000, 'Rapi & bersih', 'Pembersihan kutikula, pembentukan kuku, dan vitamin kuku tangan.', TRUE, FALSE),
(3, 1, 'Pedicure Basic (Perawatan Kuku Kaki)', 60000, 'Rapi & bersih', 'Perawatan kebersihan kuku kaki serta penghalusan area kuku.', TRUE, FALSE),
(3, 1, 'Kutek Gel Polish Polos', 85000, 'Awet 2–3 minggu', 'Aplikasi kutek gel pilihan warna pastel hingga bold yang mengilap tahan lama.', TRUE, TRUE),
(3, 1, 'Nail Art Custom (Cat Eye / Gliter / Motif)', 130000, 'Mulai dari', 'Desain nail art estetik sesuai referensi warna dan aksesoris pilihan.', TRUE, TRUE),
(3, 1, 'Remove Gel Polish + Vitamin Kuku', 35000, 'Aman tanpa merusak kuku', 'Pelepasan gel polish secara lembut dilanjutkan pemberian nutrisi kuku.', TRUE, FALSE);

-- 5. Promo & Program Kartu Kupon Loyalitas 10 Stempel
INSERT INTO tb_promos_coupons (updated_by, title, description, coupon_rules, valid_until, is_active) VALUES
(
    1,
    'Kartu Kupon Loyalitas 10 Stempel',
    'Setiap transaksi minimal Rp 100.000 di Tuty Salon mendapat 1 stempel pada Kartu Kupon fisik. Kumpulkan 10 stempel untuk mendapatkan gratis perawatan rambut!',
    E'1. Kartu Kupon berbentuk kartu fisik resmi yang diberikan dan distempel langsung di kasir Tuty Salon.\n2. Setiap transaksi minimal Rp 100.000 berhak mendapatkan 1 stempel resmi.\n3. Setelah terkumpul 10 stempel, kartu dapat langsung ditukarkan dengan gratis perawatan rambut di Tuty Salon.\n4. Kartu berlaku untuk transaksi layanan di Tuty Salon, tidak dapat diuangkan, dan pencatatan stempel asli tetap memakai kartu fisik di kasir.',
    '2026-12-31',
    TRUE
),
(
    1,
    'Paket Wisuda & Kondangan Hemat',
    'Makeup Flawless + Sanggul Modern / Catok Curly mulai Rp 170.000–Rp 180.000 dengan hasil rapi dan tahan lama.',
    'Datang langsung (Walk-In) atau konfirmasi jadwal pagi khusus acara wisuda melalui WhatsApp resmi Tuty Salon.',
    '2026-12-31',
    TRUE
);

-- 6. Galeri Hasil Styling & Testimoni Pelanggan
INSERT INTO tb_galleries (id_category, uploaded_by, title, image_url, customer_name, customer_testimonial, rating) VALUES
(1, 1, 'Smoothing Natural & Sehat', NULL, 'Rina Wulandari', 'Hasil smoothing-nya halus banget, nggak kaku sama sekali dan harganya sangat terjangkau buat warga Cileungsi!', 5),
(1, 1, 'Creambath & Blow Variasi', NULL, 'Dina Kartika', 'Pijatan creambath-nya bikin rileks, rambut jadi wangi dan lembut seharian. Udah langganan dari 2019.', 5),
(2, 1, 'Makeup Wisuda + Sanggul Modern', NULL, 'Nadia Putri', 'Makeup-nya flawless, nggak cakey meski dipakai dari pagi sampai sore, sanggulnya juga super rapi!', 5),
(2, 1, 'Makeup Flawless Lamaran', NULL, 'Siti Rahmawati', 'Ibu Tuty ramah banget dan bisa menyesuaikan warna makeup dengan kebaya saya. Sangat puas!', 5),
(3, 1, 'Nail Art Soft Pink & Cat Eye', NULL, 'Aulia Azzahra', 'Gel polish-nya awet hampir 3 minggu nggak gampang ngelupas, pilihan warna pastelnya cantik-cantik.', 5),
(3, 1, 'Manicure & Nail Art Minimalis', NULL, 'Melisa Anggraini', 'Pengerjaan kutikulanya telaten dan bersih, desain nail art-nya persis seperti referensi yang saya bawa.', 5);

-- 7. Knowledge Base Asisten Virtual (Chatbot 24/7)
INSERT INTO tb_chatbot_kb (updated_by, intent_topic, keywords, response_answer) VALUES
(
    1,
    'kebijakan_walkin_booking',
    'booking,reservasi,pesan,antri,antrean,daftar,jadwal,slot,walk-in,walkin,datang langsung',
    'Halo Kak! Tuty Salon menerapkan sistem layanan Walk-In (datang langsung tanpa booking slot jam online) agar antrean tetap tertib dan adil bagi semua pelanggan. Sebelum berangkat, Kakak bisa klik tombol WhatsApp untuk menanyakan kondisi keramaian salon saat ini ya!'
),
(
    1,
    'kartu_kupon_promo',
    'kupon,cap,stempel,stamp,promo,gratis,loyalitas,member,hadiah',
    'Tuty Salon memiliki program Kartu Kupon Loyalitas fisik 10 Stempel! Setiap transaksi minimal Rp 100.000 di salon berhak mendapatkan 1 stempel resmi di kasir. Kumpulkan 10 stempel untuk ditukarkan dengan GRATIS perawatan rambut. Pencatatan stempel asli tetap menggunakan kartu fisik di kasir Tuty Salon ya Kak.'
),
(
    1,
    'jam_buka_operasional',
    'jam,buka,tutup,operasional,hari,kapan,libur,minggu,sabtu',
    'Tuty Salon buka setiap hari pukul 09.00 – 20.00 WIB. Kakak dapat langsung datang (walk-in) atau cek kondisi antrean terlebih dahulu melalui WhatsApp kami di 0812-8816-5666.'
),
(
    1,
    'lokasi_alamat_maps',
    'alamat,lokasi,dimana,maps,peta,cileungsi,griya,jalan,patokan,arah',
    'Alamat Tuty Salon: Perumahan Griya Alam Sentosa Blok X 25 No. 100 (Dekat SD Cinyosog 2), Pasir Angin, Kec. Cileungsi, Kabupaten Bogor, Jawa Barat 16820. Kakak juga bisa klik tombol "Buka di Google Maps" di bagian Kontak website ini.'
),
(
    1,
    'daftar_kategori_layanan',
    'layanan,menu,kategori,perawatan,treatment,apa saja,tersedia,jasa',
    'Tuty Salon menyediakan 3 kategori layanan resmi khusus wanita: (1) Hair Care (potong rambut, blow/catok, creambath, hair mask, smoothing, coloring), (2) Makeup (flawless/bold, sanggul modern, makeup wisuda & anak), dan (3) Nail Art (manicure, pedicure, gel polish, nail art custom).'
),
(
    1,
    'pembayaran_kasir',
    'bayar,pembayaran,transfer,qris,tunai,cash,dp,uang muka',
    'Seluruh pembayaran dilakukan langsung di kasir Tuty Salon setelah perawatan selesai (tanpa DP atau pembayaran online di website). Kakak bisa membayar secara tunai maupun non-tunai di lokasi.'
),
(
    1,
    'kontak_sosmed',
    'kontak,wa,whatsapp,nomor,telepon,hp,ig,instagram,tiktok,sosmed',
    'Kontak resmi Tuty Salon:\n• WhatsApp: 0812-8816-5666\n• Instagram: @TUTY_SALON\n• TikTok: @Tuty289\n• Facebook: Tuty Handayani\nKakak bisa langsung klik tombol WhatsApp di website ini untuk terhubung dengan admin.'
);
