CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  error_message LONGTEXT,
  has_language BOOLEAN DEFAULT FALSE,
  language_text VARCHAR(255),
  has_agent BOOLEAN DEFAULT FALSE,
  agent_url VARCHAR(500),
  has_functions BOOLEAN DEFAULT FALSE,
  functions_text VARCHAR(255),
  has_other BOOLEAN DEFAULT FALSE,
  other_text VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);