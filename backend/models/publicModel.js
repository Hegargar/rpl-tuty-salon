const pool = require('../config/db');

async function getSalonProfile() {
  const result = await pool.query('SELECT * FROM tb_salon_profile ORDER BY id_profile ASC LIMIT 1');
  return result.rows[0] || null;
}

async function getServiceCategories() {
  const result = await pool.query('SELECT * FROM tb_service_categories ORDER BY id_category ASC');
  return result.rows;
}

async function getAvailableServices() {
  const result = await pool.query(`
    SELECT s.*, c.category_name, c.slug AS category_slug
    FROM tb_services s
    JOIN tb_service_categories c ON s.id_category = c.id_category
    WHERE s.is_available = TRUE
    ORDER BY s.id_category ASC, s.id_service ASC
  `);
  return result.rows;
}

async function getActivePromos() {
  const result = await pool.query(`
    SELECT * FROM tb_promos_coupons
    WHERE is_active = TRUE
    ORDER BY id_promo ASC
  `);
  return result.rows;
}

async function getPublicGalleries() {
  const result = await pool.query(`
    SELECT g.*, c.category_name, c.slug AS category_slug
    FROM tb_galleries g
    JOIN tb_service_categories c ON g.id_category = c.id_category
    ORDER BY g.created_at DESC, g.id_gallery DESC
  `);
  return result.rows;
}

module.exports = {
  getSalonProfile,
  getServiceCategories,
  getAvailableServices,
  getActivePromos,
  getPublicGalleries,
};
