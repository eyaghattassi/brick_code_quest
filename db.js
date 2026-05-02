// db.js - Database connection module
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',           
  user: 'root',                
  password: '',                
  database: 'mini_game',       
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Function to insert feedback
async function insertFeedback(data) {
  const conn = await pool.getConnection();
  try {
    const query = `
      INSERT INTO feedback 
      (error_message, has_language, language_text, has_agent, agent_url, 
       has_functions, functions_text, has_other, other_text)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      data.error_message || null,
      data.has_language || false,
      data.language_text || null,
      data.has_agent || false,
      data.agent_url || null,
      data.has_functions || false,
      data.functions_text || null,
      data.has_other || false,
      data.other_text || null
    ];
    
    const [result] = await conn.execute(query, values);
    return { success: true, id: result.insertId };
  } catch (error) {
    console.error('Database error:', error);
    return { success: false, error: error.message };
  } finally {
    conn.release();
  }
}

module.exports = { insertFeedback };