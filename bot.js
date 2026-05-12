require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const history = new Map();

async function getReply(message, userId) {
  if (!history.has(userId)) {
    history.set(userId, [
      {
        role: 'system',
        content: 'You are a helpful, friendly AI assistant. Keep replies concise and natural. Respond in the same language the user writes in.',
      },
    ]);
  }

  const messages = history.get(userId);
  messages.push({ role: 'user', content: message });

  if (messages.length > 21) messages.splice(1, 1);

  const res = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: 0.7,
    max_tokens: 500,
  });

  const reply = res.choices[0].message.content;
  messages.push({ role: 'assistant', content: reply });
  return reply;
}

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] },
});

client.on('qr', (qr) => {
  console.log('\nScan this QR code with WhatsApp:\n');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('✅ WhatsApp bot is ready! Auto-reply is ON.');
});

client.on('message', async (msg) => {
  if (msg.isGroupMsg || msg.hasMedia) return;

  console.log(`📩 ${msg.from}: ${msg.body}`);

  try {
    const reply = await getReply(msg.body, msg.from);
    await msg.reply(reply);
    console.log(`🤖 Replied: ${reply}`);
  } catch (err) {
    console.error('Error:', err.message);
  }
});

client.on('auth_failure', () => console.error('❌ Auth failed. Delete .wwebjs_auth folder and retry.'));
client.on('disconnected', () => console.log('⚠️  Disconnected from WhatsApp.'));

client.initialize();
