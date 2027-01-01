const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seedUsers() {
  try {
    const ownerHash = await bcrypt.hash('owner123', 10);
    const staffHash = await bcrypt.hash('staf123', 10);

    await pool.query(
      `INSERT INTO tb_users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, 'owner', TRUE)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, is_active = TRUE`,
      ['Ibu Tuty Handayani', 'owner@tutysalon.com', ownerHash]
    );

    await pool.query(
      `INSERT INTO tb_users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, 'staff', TRUE)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, is_active = TRUE`,
      ['Admin Staf Tuty Salon', 'staf@tutysalon.com', staffHash]
    );

    console.log('Berhasil generate hash bcrypt untuk akun default:');
    console.log('  Owner : owner@tutysalon.com / owner123');
    console.log('  Staf  : staf@tutysalon.com  / staf123');
    process.exit(0);
  } catch (err) {
    console.error('Gagal seed users:', err);
    process.exit(1);
  }
}

seedUsers();
