const express = require('express');
const router = express.Router();
const { verifyToken, requireOwner } = require('../middleware/auth');
const upload = require('../middleware/upload');
const ctrl = require('../controllers/adminController');

router.use(verifyToken);

router.get('/dashboard', ctrl.getDashboardData);

// Layanan & Harga
router.post('/services', upload.single('image'), ctrl.createService);
router.put('/services/:id', ctrl.updateService);
router.delete('/services/:id', ctrl.deleteService);

// Galeri & Testimoni
router.post('/galleries', upload.single('image'), ctrl.createGallery);
router.delete('/galleries/:id', ctrl.deleteGallery);

// Promo & Kartu Kupon 10 Stempel
router.post('/promos', ctrl.createPromo);
router.put('/promos/:id', ctrl.updatePromo);
router.delete('/promos/:id', ctrl.deletePromo);

// Knowledge Base Chatbot
router.post('/chatbot-kb', ctrl.createChatbotKb);
router.put('/chatbot-kb/:id', ctrl.updateChatbotKb);
router.delete('/chatbot-kb/:id', ctrl.deleteChatbotKb);

// Profil Salon
router.put('/profile', ctrl.updateProfile);

// Manajemen Akun Staf (Khusus Owner / Super Admin)
router.get('/users', requireOwner, ctrl.getUsers);
router.post('/users', requireOwner, ctrl.createStaff);
router.patch('/users/:id/toggle', requireOwner, ctrl.toggleUserStatus);

module.exports = router;
