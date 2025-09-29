const state = { messages: [] };

function createAvatar(initial = 'A') {
  const el = document.createElement('div');
  el.className = 'avatar';
  el.title = initial;
  return el;
}

function formatTime(ts) {
  const dt = ts ? new Date(ts) : new Date();
  const h = dt.getHours();
  const h12 = ((h + 11) % 12) + 1;
  const m = String(dt.getMinutes()).padStart(2, '0');
  const sfx = h >= 12 ? 'PM' : 'AM';
  return `${h12}:${m} ${sfx}`;
}

function messageBubble(message) {
  const wrapper = document.createElement('div');
  const isSent = message.author === 'me';
  wrapper.className = `message ${isSent ? 'sent' : 'received'}`;
  if (!isSent) {
    wrapper.appendChild(createAvatar());
  }
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = message.text;
  const time = document.createElement('time');
  time.textContent = formatTime(message.created_at);
  bubble.appendChild(time);
  wrapper.appendChild(bubble);
  return wrapper;
}

function renderMessages() {
  const list = document.getElementById('chatMessages');
  list.innerHTML = '';
  state.messages.forEach(m => list.appendChild(messageBubble(m)));
  list.scrollTop = list.scrollHeight;
}

async function loadHistory() {
  try {
    const res = await fetch('/api/messages');
    const rows = await res.json();
    state.messages = rows.map(r => ({ ...r, author: r.author || 'Anonymous' }));
    renderMessages();
  } catch (e) {
    // fallback example messages
    state.messages = [
      { id: 1, author: 'Anonymous', text: 'Someone order Bournvita!!', created_at: Date.now() - 1000*60*60 },
      { id: 2, author: 'me', text: 'Hi Guysss ✌️', created_at: Date.now() - 1000*60*50 }
    ];
    renderMessages();
  }
}

function setupSocket() {
  const socket = window.io();
  socket.on('message:new', (msg) => {
    state.messages.push({ ...msg, author: msg.author || 'Anonymous' });
    renderMessages();
  });
  return socket;
}

function wireForm(socket) {
  const form = document.getElementById('chatForm');
  const input = document.getElementById('messageInput');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    // optimistic local message
    const temp = { id: Date.now(), author: 'me', text, created_at: new Date().toISOString() };
    state.messages.push(temp);
    renderMessages();
    try {
      // send via socket; server will broadcast canonical record
      socket.emit('message:send', { text, author: 'me' });
      // also POST for fallback in case socket not connected
      fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, author: 'me' })
      }).catch(()=>{});
    } catch (_) {}
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadHistory();
  const socket = setupSocket();
  wireForm(socket);
});