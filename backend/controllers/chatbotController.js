const pool = require('../config/db');

function formatRupiah(amount) {
  return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

async function askChatbot(req, res) {
  try {
    const rawQuestion = String(req.body?.question || '').trim();
    if (!rawQuestion) {
      return res.status(400).json({ message: 'Pertanyaan tidak boleh kosong.' });
    }

    const q = rawQuestion.toLowerCase();

    // Ambil nomor WA dari profil untuk fallback
    const profileRes = await pool.query('SELECT whatsapp_number, salon_name FROM tb_salon_profile LIMIT 1');
    const waNumber = profileRes.rows[0]?.whatsapp_number || '6281288165666';

    // 1. Cek kecocokan langsung pada katalog layanan (tb_services) jika user menanyakan harga/layanan tertentu
    const servicesRes = await pool.query(`
      SELECT s.service_name, s.price, s.price_note, s.description, c.category_name
      FROM tb_services s
      JOIN tb_service_categories c ON s.id_category = c.id_category
      WHERE s.is_available = TRUE
    `);

    const matchedServices = servicesRes.rows.filter((srv) => {
      const nameWords = srv.service_name.toLowerCase().split(/[\s/+(),-]+/).filter((w) => w.length >= 4);
      const catMatch = q.includes(srv.category_name.toLowerCase());
      const wordMatch = nameWords.some((w) => q.includes(w));
      return wordMatch || (catMatch && (q.includes('harga') || q.includes('berapa') || q.includes('biaya') || q.includes('tarif')));
    });

    if (matchedServices.length > 0 && (q.includes('harga') || q.includes('berapa') || q.includes('biaya') || q.includes('tarif') || matchedServices.length <= 4)) {
      const topList = matchedServices.slice(0, 5);
      const lines = topList.map(
        (s) => `• ${s.service_name} (${s.category_name}): ${formatRupiah(s.price)}${s.price_note ? ` — ${s.price_note}` : ''}`
      );
      return res.json({
        matched: true,
        source: 'tb_services',
        answer: `Berikut estimasi layanan yang tersedia di Tuty Salon:
${lines.join('\n')}

Semua layanan menggunakan sistem Walk-In (datang langsung). Ingin cek antrean dulu? Klik tombol WhatsApp di bawah ya Kak!`,
        whatsapp_url: `https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Tuty Salon, saya ingin bertanya tentang: ${rawQuestion}`)}`,
      });
    }

    // 2. Cek kecocokan kata kunci pada basis pengetahuan (tb_chatbot_kb)
    const kbRes = await pool.query('SELECT intent_topic, keywords, response_answer FROM tb_chatbot_kb');
    let bestMatch = null;
    let bestScore = 0;

    for (const row of kbRes.rows) {
      const keywords = String(row.keywords || '')
        .toLowerCase()
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      let score = 0;
      for (const kw of keywords) {
        if (q.includes(kw)) score += kw.length >= 5 ? 2 : 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = row;
      }
    }

    if (bestMatch && bestScore > 0) {
      return res.json({
        matched: true,
        source: 'tb_chatbot_kb',
        intent: bestMatch.intent_topic,
        answer: bestMatch.response_answer,
        whatsapp_url: `https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Tuty Salon, saya ingin menanyakan lebih lanjut: ${rawQuestion}`)}`,
      });
    }

    // 3. Fallback sopan ke WhatsApp (BR-05)
    return res.json({
      matched: false,
      source: 'fallback',
      answer:
        'Mohon maaf Kak, pertanyaan tersebut belum tersedia di asisten otomatis kami. Kakak bisa langsung menghubungi Admin Tuty Salon via WhatsApp agar dibantu secara langsung ya!',
      whatsapp_url: `https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Admin Tuty Salon, saya ingin bertanya: ${rawQuestion}`)}`,
    });
  } catch (err) {
    console.error('Error askChatbot:', err);
    return res.status(500).json({ message: 'Terjadi kesalahan pada layanan Chatbot.' });
  }
}

module.exports = { askChatbot };
