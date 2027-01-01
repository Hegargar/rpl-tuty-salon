const pool = require('../config/db');

async function getAllCategories() {
  const result = await pool.query('SELECT * FROM tb_service_categories ORDER BY id_category ASC');
  return result.rows;
}

async function getAllServices() {
  const result = await pool.query(`
    SELECT s.*, c.category_name
    FROM tb_services s
    JOIN tb_service_categories c ON s.id_category = c.id_category
    ORDER BY s.id_category ASC, s.id_service ASC
  `);
  return result.rows;
}

async function createService({
  id_category,
  updated_by,
  service_name,
  price,
  price_note,
  description,
  image_url,
  is_available,
  is_featured,
}) {
  const result = await pool.query(
    `INSERT INTO tb_services (id_category, updated_by, service_name, price, price_note, description, image_url, is_available, is_featured)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [id_category, updated_by, service_name, price, price_note, description, image_url, is_available, is_featured]
  );
  return result.rows[0];
}

async function updateService(
  id,
  { id_category, service_name, price, price_note, description, is_available, is_featured, updated_by }
) {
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
    [id_category, service_name, price, price_note, description, is_available, is_featured, updated_by, id]
  );
  return result.rows[0] || null;
}

async function deleteService(id) {
  const result = await pool.query('DELETE FROM tb_services WHERE id_service = $1 RETURNING id_service', [id]);
  return result.rows[0] || null;
}

module.exports = {
  getAllCategories,
  getAllServices,
  createService,
  updateService,
  deleteService,
};
