const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// ==================== DASHBOARD SUMMARY ====================
async function getDashboardData(_req, res) {
  try {
    const [profile, categories, services, promos, galleries, chatbotKb] = await Promise.all([
      pool.query('SELECT * FROM tb_salon_profile ORDER BY id_profile ASC LIMIT 1'),
      pool.query('SELECT * FROM tb_service_categories ORDER BY id_category ASC'),
      pool.query(`
        SELECT s.*, c.category_name
        FROM tb_services s
        JOIN tb_service_categories c ON s.id_category = c.id_category
        ORDER BY s.id_category ASC, s.id_service ASC
      `),
      pool.query('SELECT * FROM tb_promos_coupons ORDER BY id_promo ASC'),
      pool.query(`
        SELECT g.*, c.category_name
        FROM tb_galleries g
        JOIN tb_service_categories c ON g.id_category = c.id_category
        ORDER BY g.created_at DESC, g.id_gallery DESC
      `),
      pool.query('SELECT * FROM tb_chatbot_kb ORDER BY id_kb ASC'),
    ]);

    return res.json({
      profile: profile.rows[0] || null,
      categories: categories.rows,
      services: services.rows,
      promos: promos.rows,
      galleries: galleries.rows,
      chatbot_kb: chatbotKb.rows,
    });
  } catch (err) {
    console.error('Error getDashboardData:', err);
    return res.status(500).json({ message: 'Gagal memuat data dashboard CMS.' });
  }
}

// ==================== CRUD LAYANAN (tb_services) ====================
async function createService(req, res) {
  try {
    const { id_category, service_name, price, price_note, description, is_available = true, is_featured = false } = req.body;
    if (!id_category || !service_name || price === undefined) {
      return res.status(400).json({ message: 'Kategori, nama layanan, dan harga wajib diisi.' });
    }
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const result = await pool.query(
      `INSERT INTO tb_services (id_category, updated_by, service_name, price, price_note, description, image_url, is_available, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [id_category, req.user.id_user, service_name, price, price_note || null, description || '', image_url, is_available, is_featured]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error createService:', err);
    return res.status(500).json({ message: 'Gagal menambah layanan.' });
  }
}

async function updateService(req, res) {
  try {
    const { id } = req.params;
    const { id_category, service_name, price, price_note, description, is_available, is_featured } = req.body;
    const result = await pool.query(
      `UPDATE tb_services
       SET id_category = COALESCE($1, id_category),
           service_name = COALESCE($2, service_name),
           price = COALESCE($3, price),
           price_note = COALESCE($4, price_note),
           description = COALESCE($5, description),
           is_available = COALESCE($6, is_available),
           is_featured = COALESCE($7, is_featured),
           updated_by = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE id_service = $9 RETURNING *`,
      [id_category, service_name, price, price_note, description, is_available, is_featured, req.user.id_user, id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updateService:', err);
    return res.status(500).json({ message: 'Gagal memperbarui layanan.' });
  }
}

async function deleteService(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM tb_services WHERE id_service = $1 RETURNING id_service', [id]);
    if (!result.rows[0]) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    return res.json({ message: 'Layanan berhasil dihapus.' });
  } catch (err) {
    console.error('Error deleteService:', err);
    return res.status(500).json({ message: 'Gagal menghapus layanan.' });
  }
}

// ==================== CRUD GALERI & TESTIMONI (tb_galleries) ====================
async function createGallery(req, res) {
  try {
    const { id_category, title, customer_name, customer_testimonial, rating = 5 } = req.body;
    if (!id_category || !title || !customer_name || !customer_testimonial) {
      return res.status(400).json({ message: 'Kategori, judul, nama pelanggan, dan testimoni wajib diisi.' });
    }
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const result = await pool.query(
      `INSERT INTO tb_galleries (id_category, uploaded_by, title, image_url, customer_name, customer_testimonial, rating)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [id_category, req.user.id_user, title, image_url, customer_name, customer_testimonial, Number(rating) || 5]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error createGallery:', err);
    return res.status(500).json({ message: 'Gagal menambah galeri & testimoni.' });
  }
}

async function deleteGallery(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM tb_galleries WHERE id_gallery = $1 RETURNING id_gallery', [id]);
    if (!result.rows[0]) return res.status(404).json({ message: 'Item galeri tidak ditemukan.' });
    return res.json({ message: 'Item galeri berhasil dihapus.' });
  } catch (err) {
    console.error('Error deleteGallery:', err);
    return res.status(500).json({ message: 'Gagal menghapus item galeri.' });
  }
}

// ==================== CRUD PROMO & KUPON 5 CAP (tb_promos_coupons) ====================
async function createPromo(req, res) {
  try {
    const { title, description, coupon_rules, valid_until, is_active = true } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Judul dan deskripsi promo wajib diisi.' });
    }
    const result = await pool.query(
      `INSERT INTO tb_promos_coupons (updated_by, title, description, coupon_rules, valid_until, is_active)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id_user, title, description, coupon_rules || '', valid_until || null, is_active]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error createPromo:', err);
    return res.status(500).json({ message: 'Gagal menambah promo.' });
  }
}

async function updatePromo(req, res) {
  try {
    const { id } = req.params;
    const { title, description, coupon_rules, valid_until, is_active } = req.body;
    const result = await pool.query(
      `UPDATE tb_promos_coupons
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           coupon_rules = COALESCE($3, coupon_rules),
           valid_until = COALESCE($4, valid_until),
           is_active = COALESCE($5, is_active),
           updated_by = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE id_promo = $7 RETURNING *`,
      [title, description, coupon_rules, valid_until, is_active, req.user.id_user, id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Promo tidak ditemukan.' });
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updatePromo:', err);
    return res.status(500).json({ message: 'Gagal memperbarui promo.' });
  }
}

async function deletePromo(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM tb_promos_coupons WHERE id_promo = $1', [id]);
    return res.json({ message: 'Promo berhasil dihapus.' });
  } catch (err) {
    console.error('Error deletePromo:', err);
    return res.status(500).json({ message: 'Gagal menghapus promo.' });
  }
}

// ==================== CRUD KNOWLEDGE BASE CHATBOT (tb_chatbot_kb) ====================
async function createChatbotKb(req, res) {
  try {
    const { intent_topic, keywords, response_answer } = req.body;
    if (!intent_topic || !keywords || !response_answer) {
      return res.status(400).json({ message: 'Topik, kata kunci, dan jawaban wajib diisi.' });
    }
    const result = await pool.query(
      `INSERT INTO tb_chatbot_kb (updated_by, intent_topic, keywords, response_answer)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.user.id_user, intent_topic, keywords, response_answer]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error createChatbotKb:', err);
    return res.status(500).json({ message: 'Gagal menambah FAQ Chatbot.' });
  }
}

async function updateChatbotKb(req, res) {
  try {
    const { id } = req.params;
    const { intent_topic, keywords, response_answer } = req.body;
    const result = await pool.query(
      `UPDATE tb_chatbot_kb
       SET intent_topic = COALESCE($1, intent_topic),
           keywords = COALESCE($2, keywords),
           response_answer = COALESCE($3, response_answer),
           updated_by = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id_kb = $5 RETURNING *`,
      [intent_topic, keywords, response_answer, req.user.id_user, id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Data FAQ tidak ditemukan.' });
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updateChatbotKb:', err);
    return res.status(500).json({ message: 'Gagal memperbarui FAQ Chatbot.' });
  }
}

async function deleteChatbotKb(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM tb_chatbot_kb WHERE id_kb = $1', [id]);
    return res.json({ message: 'FAQ Chatbot berhasil dihapus.' });
  } catch (err) {
    console.error('Error deleteChatbotKb:', err);
    return res.status(500).json({ message: 'Gagal menghapus FAQ Chatbot.' });
  }
}

// ==================== PROFIL SALON (tb_salon_profile) ====================
async function updateProfile(req, res) {
  try {
    const { salon_name, tagline, address, whatsapp_number, opening_hours, about_us, walkin_policy } = req.body;
    const result = await pool.query(
      `UPDATE tb_salon_profile
       SET salon_name = COALESCE($1, salon_name),
           tagline = COALESCE($2, tagline),
           address = COALESCE($3, address),
           whatsapp_number = COALESCE($4, whatsapp_number),
           opening_hours = COALESCE($5, opening_hours),
           about_us = COALESCE($6, about_us),
           walkin_policy = COALESCE($7, walkin_policy),
           id_user = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE id_profile = (SELECT id_profile FROM tb_salon_profile ORDER BY id_profile ASC LIMIT 1)
       RETURNING *`,
      [salon_name, tagline, address, whatsapp_number, opening_hours, about_us, walkin_policy, req.user.id_user]
    );
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updateProfile:', err);
    return res.status(500).json({ message: 'Gagal memperbarui profil salon.' });
  }
}

// ==================== MANAJEMEN AKUN STAF (OWNER ONLY — RBAC) ====================
async function getUsers(_req, res) {
  try {
    const result = await pool.query(
      'SELECT id_user, name, email, role, is_active, created_at FROM tb_users ORDER BY id_user ASC'
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('Error getUsers:', err);
    return res.status(500).json({ message: 'Gagal memuat daftar akun.' });
  }
}

async function createStaff(req, res) {
  try {
    const { name, email, password, role = 'staff' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi.' });
    }
    const safeRole = role === 'owner' ? 'owner' : 'staff';
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO tb_users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id_user, name, email, role, is_active, created_at`,
      [name.trim(), email.trim().toLowerCase(), hash, safeRole]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    console.error('Error createStaff:', err);
    return res.status(500).json({ message: 'Gagal menambah akun staf.' });
  }
}

async function toggleUserStatus(req, res) {
  try {
    const { id } = req.params;
    if (Number(id) === req.user.id_user) {
      return res.status(400).json({ message: 'Tidak dapat menonaktifkan akun sendiri.' });
    }
    const result = await pool.query(
      `UPDATE tb_users SET is_active = NOT is_active WHERE id_user = $1
       RETURNING id_user, name, email, role, is_active`,
      [id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Akun tidak ditemukan.' });
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Error toggleUserStatus:', err);
    return res.status(500).json({ message: 'Gagal mengubah status akun.' });
  }
}

module.exports = {
  getDashboardData,
  createService,
  updateService,
  deleteService,
  createGallery,
  deleteGallery,
  createPromo,
  updatePromo,
  deletePromo,
  createChatbotKb,
  updateChatbotKb,
  deleteChatbotKb,
  updateProfile,
  getUsers,
  createStaff,
  toggleUserStatus,
};
