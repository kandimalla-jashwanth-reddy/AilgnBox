import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { getPool, ensureSchema, insertMessage, getRecentMessages } from './src/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: '*'} });

app.use(cors());
app.use(express.json());

// Static frontend
app.use(express.static(__dirname));

// Health
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Messages REST
app.get('/api/messages', async (req, res) => {
  try {
    const limit = Number(req.query.limit || 100);
    const rows = await getRecentMessages(limit);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

app.post('/api/messages', async (req, res) => {
  try {
    const { text, author } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Text is required' });
    }
    const saved = await insertMessage({ text: String(text).trim(), author: author ? String(author) : 'Anonymous' });
    io.emit('message:new', saved);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to save message' });
  }
});

// Sockets
io.on('connection', (socket) => {
  socket.on('message:send', async (payload) => {
    try {
      const text = payload?.text;
      const author = payload?.author || 'Anonymous';
      if (!text || !String(text).trim()) return;
      const saved = await insertMessage({ text: String(text).trim(), author: String(author) });
      io.emit('message:new', saved);
    } catch (_) {
      // no-op
    }
  });
});

async function start() {
  await getPool();
  await ensureSchema();
  const port = Number(process.env.PORT || 3000);
  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start();


