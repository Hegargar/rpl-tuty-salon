const pool = require('../config/db');

async function findUserByEmail(email) {
  const result = await pool.query(
    'SELECT id_user, name, email, password_hash, role, is_active FROM tb_users WHERE LOWER(email) = LOWER($1)',
    [email]
  );
  return result.rows[0] || null;
}

module.exports = {
  findUserByEmail,
};
