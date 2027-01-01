const pool = require('../config/db');

async function getSalonContact() {
  const result = await pool.query('SELECT whatsapp_number, salon_name FROM tb_salon_profile LIMIT 1');
  return result.rows[0] || null;
}

async function getAvailableServicesForChatbot() {
  const result = await pool.query(`
    SELECT s.service_name, s.price, s.price_note, s.description, c.category_name
    FROM tb_services s
    JOIN tb_service_categories c ON s.id_category = c.id_category
    WHERE s.is_available = TRUE
  `);
  return result.rows;
}

async function getAllKnowledgeBase() {
  const result = await pool.query('SELECT intent_topic, keywords, response_answer FROM tb_chatbot_kb');
  return result.rows;
}

module.exports = {
  getSalonContact,
  getAvailableServicesForChatbot,
  getAllKnowledgeBase,
};
