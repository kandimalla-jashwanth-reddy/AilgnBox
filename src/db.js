import mysql from 'mysql2/promise';

let pool;

export async function getPool(){
  if (!pool){
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'aglin_box',
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true
    });
  }
  return pool;
}

export async function ensureSchema(){
  const p = await getPool();
  await p.query(`CREATE TABLE IF NOT EXISTS messages (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    author VARCHAR(100) NOT NULL DEFAULT 'Anonymous',
    text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
}

export async function insertMessage({ text, author }){
  const p = await getPool();
  const [res] = await p.execute(
    'INSERT INTO messages(author, text) VALUES(?, ?)',
    [author, text]
  );
  const [rows] = await p.execute('SELECT * FROM messages WHERE id = ?', [res.insertId]);
  return rows[0];
}

export async function getRecentMessages(limit = 100){
  const p = await getPool();
  const [rows] = await p.execute('SELECT * FROM messages ORDER BY id ASC LIMIT ?', [Number(limit)]);
  return rows;
}


