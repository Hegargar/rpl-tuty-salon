const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authModel = require('../models/authModel');
const { JWT_SECRET } = require('../middleware/auth');

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan kata sandi wajib diisi.' });
    }

    const user = await authModel.findUserByEmail(email.trim());
    if (!user) {
      return res.status(401).json({ message: 'Email atau kata sandi salah.' });
    }
    if (!user.is_active) {
      return res.status(403).json({ message: 'Akun ini telah dinonaktifkan oleh Owner.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Email atau kata sandi salah.' });
    }

    const payload = {
      id_user: user.id_user,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '12h' });

    return res.json({
      message: 'Login berhasil.',
      token,
      user: payload,
    });
  } catch (err) {
    console.error('Error login:', err);
    return res.status(500).json({ message: 'Terjadi kesalahan saat proses login.' });
  }
}

async function getMe(req, res) {
  return res.json({ user: req.user });
}

module.exports = { login, getMe };
