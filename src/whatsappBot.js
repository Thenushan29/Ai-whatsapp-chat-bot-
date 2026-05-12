const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { getAIResponse } = require('./openaiHelper');
const fs = require('fs');
const path = require('path');

let client = null;
let isInitialized = false;

/**
 * Initialize WhatsApp bot
 */
async function initializeBot() {
  if (client !== null) {
    console.log('WhatsApp bot already initialized');
    return client;
  }

  console.log('Initializing WhatsApp bot...');

  client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  // QR Code event - scan to login
  client.on('qr', (qr) => {
    console.log('QR Code received. Scan with your phone:');
    qrcode.generate(qr, { small: true });

    // Also save QR code to file for reference
    fs.writeFileSync(path.join(__dirname, '../public/qr.txt'), qr);
  });

  // Client is ready
  client.on('ready', () => {
    console.log('✅ WhatsApp bot is ready!');
    isInitialized = true;
  });

  // Incoming message handler
  client.on('message', async (message) => {
    try {
      console.log(`📱 Message from ${message.from}: ${message.body}`);

      // Skip group messages (optional)
      if (message.isGroupMsg) {
        console.log('Skipping group message');
        return;
      }

      // Avoid responding to media messages
      if (message.hasMedia) {
        await message.reply('I can only process text messages for now.');
        return;
      }

      // Get AI response
      const response = await getAIResponse(message.body, message.from);

      // Send response
      await message.reply(response);
      console.log(`✅ Replied to ${message.from}`);
    } catch (error) {
      console.error('Error processing message:', error);
      try {
        await message.reply('Sorry, I encountered an error. Please try again.');
      } catch (replyError) {
        console.error('Error sending error message:', replyError);
      }
    }
  });

  // Authentication failure
  client.on('auth_failure', (msg) => {
    console.error('❌ WhatsApp authentication failed:', msg);
  });

  // Connection state changed
  client.on('change_state', (state) => {
    console.log('Connection state changed:', state);
  });

  // Initialize client
  try {
    await client.initialize();
  } catch (error) {
    console.error('Failed to initialize WhatsApp bot:', error);
    throw error;
  }

  return client;
}

/**
 * Shutdown the bot
 */
async function shutdownBot() {
  if (client) {
    await client.destroy();
    client = null;
    isInitialized = false;
    console.log('WhatsApp bot shut down');
  }
}

/**
 * Get bot status
 */
function getBotStatus() {
  return {
    initialized: isInitialized,
    running: client !== null,
  };
}

module.exports = {
  initializeBot,
  shutdownBot,
  getBotStatus,
};
