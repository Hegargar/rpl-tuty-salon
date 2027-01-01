const bcrypt = require('bcryptjs');
const serviceModel = require('../models/serviceModel');
const adminModel = require('../models/adminModel');

// ==================== DASHBOARD SUMMARY ====================
async function getDashboardData(_req, res) {
  try {
    const [profile, categories, services, promos, galleries, chatbotKb] = await Promise.all([
      adminModel.getSalonProfile(),
      serviceModel.getAllCategories(),
      serviceModel.getAllServices(),
      adminModel.getAllPromos(),
      adminModel.getAllGalleries(),
      adminModel.getAllChatbotKb(),
    ]);

    return res.json({
      profile,
      categories,
      services,
      promos,
      galleries,
      chatbot_kb: chatbotKb,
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
    const created = await serviceModel.createService({
      id_category,
      updated_by: req.user.id_user,
      service_name,
      price,
      price_note: price_note || null,
      description: description || '',
      image_url,
      is_available,
      is_featured,
    });
    return res.status(201).json(created);
  } catch (err) {
    console.error('Error createService:', err);
    return res.status(500).json({ message: 'Gagal menambah layanan.' });
  }
}

async function updateService(req, res) {
  try {
    const { id } = req.params;
    const { id_category, service_name, price, price_note, description, is_available, is_featured } = req.body;
    const updated = await serviceModel.updateService(id, {
      id_category,
      service_name,
      price,
      price_note,
      description,
      is_available,
      is_featured,
      updated_by: req.user.id_user,
    });
    if (!updated) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    return res.json(updated);
  } catch (err) {
    console.error('Error updateService:', err);
    return res.status(500).json({ message: 'Gagal memperbarui layanan.' });
  }
}

async function deleteService(req, res) {
  try {
    const { id } = req.params;
    const deleted = await serviceModel.deleteService(id);
    if (!deleted) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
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
    const created = await adminModel.createGallery({
      id_category,
      uploaded_by: req.user.id_user,
      title,
      image_url,
      customer_name,
      customer_testimonial,
      rating: Number(rating) || 5,
    });
    return res.status(201).json(created);
  } catch (err) {
    console.error('Error createGallery:', err);
    return res.status(500).json({ message: 'Gagal menambah galeri & testimoni.' });
  }
}

async function deleteGallery(req, res) {
  try {
    const { id } = req.params;
    const deleted = await adminModel.deleteGallery(id);
    if (!deleted) return res.status(404).json({ message: 'Item galeri tidak ditemukan.' });
    return res.json({ message: 'Item galeri berhasil dihapus.' });
  } catch (err) {
    console.error('Error deleteGallery:', err);
    return res.status(500).json({ message: 'Gagal menghapus item galeri.' });
  }
}

// ==================== CRUD PROMO & KUPON 10 STEMPEL (tb_promos_coupons) ====================
async function createPromo(req, res) {
  try {
    const { title, description, coupon_rules, valid_until, is_active = true } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Judul dan deskripsi promo wajib diisi.' });
    }
    const created = await adminModel.createPromo({
      updated_by: req.user.id_user,
      title,
      description,
      coupon_rules: coupon_rules || '',
      valid_until: valid_until || null,
      is_active,
    });
    return res.status(201).json(created);
  } catch (err) {
    console.error('Error createPromo:', err);
    return res.status(500).json({ message: 'Gagal menambah promo.' });
  }
}

async function updatePromo(req, res) {
  try {
    const { id } = req.params;
    const { title, description, coupon_rules, valid_until, is_active } = req.body;
    const updated = await adminModel.updatePromo(id, {
      title,
      description,
      coupon_rules,
      valid_until,
      is_active,
      updated_by: req.user.id_user,
    });
    if (!updated) return res.status(404).json({ message: 'Promo tidak ditemukan.' });
    return res.json(updated);
  } catch (err) {
    console.error('Error updatePromo:', err);
    return res.status(500).json({ message: 'Gagal memperbarui promo.' });
  }
}

async function deletePromo(req, res) {
  try {
    const { id } = req.params;
    await adminModel.deletePromo(id);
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
    const created = await adminModel.createChatbotKb({
      updated_by: req.user.id_user,
      intent_topic,
      keywords,
      response_answer,
    });
    return res.status(201).json(created);
  } catch (err) {
    console.error('Error createChatbotKb:', err);
    return res.status(500).json({ message: 'Gagal menambah FAQ Chatbot.' });
  }
}

async function updateChatbotKb(req, res) {
  try {
    const { id } = req.params;
    const { intent_topic, keywords, response_answer } = req.body;
    const updated = await adminModel.updateChatbotKb(id, {
      intent_topic,
      keywords,
      response_answer,
      updated_by: req.user.id_user,
    });
    if (!updated) return res.status(404).json({ message: 'Data FAQ tidak ditemukan.' });
    return res.json(updated);
  } catch (err) {
    console.error('Error updateChatbotKb:', err);
    return res.status(500).json({ message: 'Gagal memperbarui FAQ Chatbot.' });
  }
}

async function deleteChatbotKb(req, res) {
  try {
    const { id } = req.params;
    await adminModel.deleteChatbotKb(id);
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
    const updated = await adminModel.updateSalonProfile({
      salon_name,
      tagline,
      address,
      whatsapp_number,
      opening_hours,
      about_us,
      walkin_policy,
      id_user: req.user.id_user,
    });
    return res.json(updated);
  } catch (err) {
    console.error('Error updateProfile:', err);
    return res.status(500).json({ message: 'Gagal memperbarui profil salon.' });
  }
}

// ==================== MANAJEMEN AKUN STAF (OWNER ONLY — RBAC) ====================
async function getUsers(_req, res) {
  try {
    const users = await adminModel.getAllUsers();
    return res.json(users);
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
    const created = await adminModel.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password_hash: hash,
      role: safeRole,
    });
    return res.status(201).json(created);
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
    const updated = await adminModel.toggleUserStatus(id);
    if (!updated) return res.status(404).json({ message: 'Akun tidak ditemukan.' });
    return res.json(updated);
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
