const pool = require('../config/db');

async function getPublicData(_req, res) {
  try {
    const [profileRes, categoriesRes, servicesRes, promosRes, galleriesRes] = await Promise.all([
      pool.query('SELECT * FROM tb_salon_profile ORDER BY id_profile ASC LIMIT 1'),
      pool.query('SELECT * FROM tb_service_categories ORDER BY id_category ASC'),
      pool.query(`
        SELECT s.*, c.category_name, c.slug AS category_slug
        FROM tb_services s
        JOIN tb_service_categories c ON s.id_category = c.id_category
        WHERE s.is_available = TRUE
        ORDER BY s.id_category ASC, s.id_service ASC
      `),
      pool.query(`
        SELECT * FROM tb_promos_coupons
        WHERE is_active = TRUE
        ORDER BY id_promo ASC
      `),
      pool.query(`
        SELECT g.*, c.category_name, c.slug AS category_slug
        FROM tb_galleries g
        JOIN tb_service_categories c ON g.id_category = c.id_category
        ORDER BY g.created_at DESC, g.id_gallery DESC
      `),
    ]);

    return res.json({
      profile: profileRes.rows[0] || null,
      categories: categoriesRes.rows,
      services: servicesRes.rows,
      promos: promosRes.rows,
      galleries: galleriesRes.rows,
    });
  } catch (err) {
    console.error('Error getPublicData:', err);
    return res.status(500).json({ message: 'Gagal memuat data website publik.' });
  }
}

module.exports = { getPublicData };
