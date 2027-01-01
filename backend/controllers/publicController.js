const publicModel = require('../models/publicModel');

async function getPublicData(_req, res) {
  try {
    const [profile, categories, services, promos, galleries] = await Promise.all([
      publicModel.getSalonProfile(),
      publicModel.getServiceCategories(),
      publicModel.getAvailableServices(),
      publicModel.getActivePromos(),
      publicModel.getPublicGalleries(),
    ]);

    return res.json({
      profile,
      categories,
      services,
      promos,
      galleries,
    });
  } catch (err) {
    console.error('Error getPublicData:', err);
    return res.status(500).json({ message: 'Gagal memuat data website publik.' });
  }
}

module.exports = { getPublicData };
