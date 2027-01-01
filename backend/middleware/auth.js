const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'tuty_salon_super_secret_jwt_key_2026';

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak. Token autentikasi tidak ditemukan.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id_user, name, email, role }
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Sesi tidak valid atau telah berakhir. Silakan login kembali.' });
  }
}

function requireOwner(req, res, next) {
  if (!req.user || req.user.role !== 'owner') {
    return res.status(403).json({
      message: 'Akses ditolak. Modul Manajemen Akun Staf hanya dapat diakses oleh Owner (Super Admin).',
    });
  }
  return next();
}

module.exports = { verifyToken, requireOwner, JWT_SECRET };
