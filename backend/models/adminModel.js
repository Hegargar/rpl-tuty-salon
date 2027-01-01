const pool = require('../config/db');

// ==================== PROFIL SALON (tb_salon_profile) ====================
async function getSalonProfile() {
  const result = await pool.query('SELECT * FROM tb_salon_profile ORDER BY id_profile ASC LIMIT 1');
  return result.rows[0] || null;
}

async function updateSalonProfile({
  salon_name,
  tagline,
  address,
  whatsapp_number,
  opening_hours,
  about_us,
  walkin_policy,
  id_user,
}) {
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
    [salon_name, tagline, address, whatsapp_number, opening_hours, about_us, walkin_policy, id_user]
  );
  return result.rows[0] || null;
}

// ==================== GALERI & TESTIMONI (tb_galleries) ====================
async function getAllGalleries() {
  const result = await pool.query(`
    SELECT g.*, c.category_name
    FROM tb_galleries g
    JOIN tb_service_categories c ON g.id_category = c.id_category
    ORDER BY g.created_at DESC, g.id_gallery DESC
  `);
  return result.rows;
}

async function createGallery({
  id_category,
  uploaded_by,
  title,
  image_url,
  customer_name,
  customer_testimonial,
  rating,
}) {
  const result = await pool.query(
    `INSERT INTO tb_galleries (id_category, uploaded_by, title, image_url, customer_name, customer_testimonial, rating)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [id_category, uploaded_by, title, image_url, customer_name, customer_testimonial, rating]
  );
  return result.rows[0];
}

async function deleteGallery(id) {
  const result = await pool.query('DELETE FROM tb_galleries WHERE id_gallery = $1 RETURNING id_gallery', [id]);
  return result.rows[0] || null;
}

// ==================== PROMO & KUPON 10 STEMPEL (tb_promos_coupons) ====================
async function getAllPromos() {
  const result = await pool.query('SELECT * FROM tb_promos_coupons ORDER BY id_promo ASC');
  return result.rows;
}

async function createPromo({ updated_by, title, description, coupon_rules, valid_until, is_active }) {
  const result = await pool.query(
    `INSERT INTO tb_promos_coupons (updated_by, title, description, coupon_rules, valid_until, is_active)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [updated_by, title, description, coupon_rules, valid_until, is_active]
  );
  return result.rows[0];
}

async function updatePromo(id, { title, description, coupon_rules, valid_until, is_active, updated_by }) {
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
    [title, description, coupon_rules, valid_until, is_active, updated_by, id]
  );
  return result.rows[0] || null;
}

async function deletePromo(id) {
  await pool.query('DELETE FROM tb_promos_coupons WHERE id_promo = $1', [id]);
}

// ==================== KNOWLEDGE BASE CHATBOT (tb_chatbot_kb) ====================
async function getAllChatbotKb() {
  const result = await pool.query('SELECT * FROM tb_chatbot_kb ORDER BY id_kb ASC');
  return result.rows;
}

async function createChatbotKb({ updated_by, intent_topic, keywords, response_answer }) {
  const result = await pool.query(
    `INSERT INTO tb_chatbot_kb (updated_by, intent_topic, keywords, response_answer)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [updated_by, intent_topic, keywords, response_answer]
  );
  return result.rows[0];
}

async function updateChatbotKb(id, { intent_topic, keywords, response_answer, updated_by }) {
  const result = await pool.query(
    `UPDATE tb_chatbot_kb
     SET intent_topic = COALESCE($1, intent_topic),
         keywords = COALESCE($2, keywords),
         response_answer = COALESCE($3, response_answer),
         updated_by = $4,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_kb = $5 RETURNING *`,
    [intent_topic, keywords, response_answer, updated_by, id]
  );
  return result.rows[0] || null;
}

async function deleteChatbotKb(id) {
  await pool.query('DELETE FROM tb_chatbot_kb WHERE id_kb = $1', [id]);
}

// ==================== MANAJEMEN AKUN STAF (tb_users) ====================
async function getAllUsers() {
  const result = await pool.query(
    'SELECT id_user, name, email, role, is_active, created_at FROM tb_users ORDER BY id_user ASC'
  );
  return result.rows;
}

async function createUser({ name, email, password_hash, role }) {
  const result = await pool.query(
    `INSERT INTO tb_users (name, email, password_hash, role, is_active)
     VALUES ($1, $2, $3, $4, TRUE)
     RETURNING id_user, name, email, role, is_active, created_at`,
    [name, email, password_hash, role]
  );
  return result.rows[0];
}

async function toggleUserStatus(id) {
  const result = await pool.query(
    `UPDATE tb_users SET is_active = NOT is_active WHERE id_user = $1
     RETURNING id_user, name, email, role, is_active`,
    [id]
  );
  return result.rows[0] || null;
}

module.exports = {
  getSalonProfile,
  updateSalonProfile,
  getAllGalleries,
  createGallery,
  deleteGallery,
  getAllPromos,
  createPromo,
  updatePromo,
  deletePromo,
  getAllChatbotKb,
  createChatbotKb,
  updateChatbotKb,
  deleteChatbotKb,
  getAllUsers,
  createUser,
  toggleUserStatus,
};
