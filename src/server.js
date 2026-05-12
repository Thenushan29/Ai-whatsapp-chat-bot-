require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { getAIResponse, clearHistory } = require('./openaiHelper');
const {
  initializeBot,
  shutdownBot,
  getBotStatus,
} = require('./whatsappBot');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Store user sessions for web chat
const webSessions = new Map();

// ==================== Web Chat Routes ====================

/**
 * Get chat history for a user
 */
app.get('/api/chat/history/:userId', (req, res) => {
  const { userId } = req.params;
  const history = webSessions.get(userId) || [];
  res.json({ success: true, history });
});

/**
 * Send message and get AI response
 */
app.post('/api/chat/message', async (req, res) => {
  try {
    const { message, userId } = req.body;

    if (!message || !userId) {
      return res.status(400).json({
        success: false,
        error: 'Message and userId are required',
      });
    }

    // Validate API key
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'Groq API key not configured',
      });
    }

    // Initialize session history if needed
    if (!webSessions.has(userId)) {
      webSessions.set(userId, []);
    }

    const history = webSessions.get(userId);

    // Add user message to history
    history.push({ role: 'user', message, timestamp: new Date() });

    // Get AI response
    const aiResponse = await getAIResponse(message, userId);

    // Add AI response to history
    history.push({ role: 'assistant', message: aiResponse, timestamp: new Date() });

    // Keep only last 50 messages
    if (history.length > 50) {
      history.shift();
    }

    res.json({
      success: true,
      response: aiResponse,
      history,
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process message',
    });
  }
});

/**
 * Clear chat history
 */
app.post('/api/chat/clear/:userId', (req, res) => {
  const { userId } = req.params;
  webSessions.delete(userId);
  clearHistory(userId);
  res.json({ success: true, message: 'Chat history cleared' });
});

// ==================== WhatsApp Bot Routes ====================

/**
 * Initialize WhatsApp bot
 */
app.post('/api/whatsapp/start', async (req, res) => {
  try {
    await initializeBot();
    res.json({
      success: true,
      message: 'WhatsApp bot started. Scan QR code with your phone.',
      status: getBotStatus(),
    });
  } catch (error) {
    console.error('Failed to start WhatsApp bot:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Stop WhatsApp bot
 */
app.post('/api/whatsapp/stop', async (req, res) => {
  try {
    await shutdownBot();
    res.json({
      success: true,
      message: 'WhatsApp bot stopped',
      status: getBotStatus(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Get WhatsApp bot status
 */
app.get('/api/whatsapp/status', (req, res) => {
  res.json({
    success: true,
    status: getBotStatus(),
  });
});

// ==================== Health Check ====================

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'AI Chatbot is running',
    timestamp: new Date(),
  });
});

// ==================== Serve HTML ====================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ==================== Error Handler ====================

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

// ==================== Start Server ====================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════╗
║   AI WhatsApp Chatbot Server       ║
╚════════════════════════════════════╝

🚀 Server running at http://localhost:${PORT}
📱 Web Chat: http://localhost:${PORT}

To start WhatsApp bot:
- Go to http://localhost:${PORT}
- Click "Start WhatsApp Bot"
- Scan QR code with your phone

API Endpoints:
- POST /api/chat/message       - Send message to AI
- GET  /api/chat/history/:id   - Get chat history
- POST /api/whatsapp/start     - Start WhatsApp bot
- POST /api/whatsapp/stop      - Stop WhatsApp bot
- GET  /api/whatsapp/status    - Get bot status
  `);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await shutdownBot();
  process.exit(0);
});
