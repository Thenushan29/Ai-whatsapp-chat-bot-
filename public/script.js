// Generate a unique session ID for this user
const SESSION_ID = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

// DOM Elements
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const chatMessages = document.getElementById('chatMessages');
const loadingIndicator = document.getElementById('loadingIndicator');
const clearChatBtn = document.getElementById('clearChatBtn');
const startBotBtn = document.getElementById('startBotBtn');
const stopBotBtn = document.getElementById('stopBotBtn');
const botStatus = document.getElementById('botStatus');
const sessionIdElement = document.getElementById('sessionId');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  sessionIdElement.textContent = SESSION_ID;
  checkBotStatus();
  setInterval(checkBotStatus, 5000); // Check every 5 seconds
});

/**
 * Send message to AI and get response
 */
chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const message = messageInput.value.trim();
  if (!message) return;

  // Clear input
  messageInput.value = '';
  messageInput.focus();

  // Add user message to chat
  addMessageToChat(message, 'user');

  // Show loading indicator
  showLoading(true);

  try {
    // Send to server
    const response = await fetch('/api/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        userId: SESSION_ID,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to get response');
    }

    // Add AI response to chat
    addMessageToChat(data.response, 'assistant');
  } catch (error) {
    console.error('Error:', error);
    addMessageToChat(
      '❌ Error: ' + (error.message || 'Failed to get response. Make sure OpenAI API key is configured.'),
      'assistant'
    );
  } finally {
    showLoading(false);
  }
});

/**
 * Add message to chat UI
 */
function addMessageToChat(message, role) {
  const messageEl = document.createElement('div');
  messageEl.className = `message ${role}-message`;

  const content = document.createElement('div');
  content.className = 'message-content';
  content.textContent = message;

  const time = document.createElement('div');
  time.className = 'message-time';
  time.textContent = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  messageEl.appendChild(content);
  messageEl.appendChild(time);
  chatMessages.appendChild(messageEl);

  // Scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Show/hide loading indicator
 */
function showLoading(show) {
  if (show) {
    loadingIndicator.classList.remove('hidden');
  } else {
    loadingIndicator.classList.add('hidden');
  }
}

/**
 * Clear chat history
 */
clearChatBtn.addEventListener('click', async () => {
  if (!confirm('Are you sure you want to clear the chat history?')) {
    return;
  }

  try {
    const response = await fetch(`/api/chat/clear/${SESSION_ID}`, {
      method: 'POST',
    });

    const data = await response.json();

    if (data.success) {
      // Clear messages
      chatMessages.innerHTML = `
        <div class="message assistant-message">
          <div class="message-content">
            👋 Hello! I'm an AI assistant. How can I help you today?
          </div>
          <div class="message-time">now</div>
        </div>
      `;
    }
  } catch (error) {
    console.error('Error clearing chat:', error);
  }
});

/**
 * Start WhatsApp bot
 */
startBotBtn.addEventListener('click', async () => {
  try {
    startBotBtn.disabled = true;
    startBotBtn.textContent = '⏳ Starting...';

    const response = await fetch('/api/whatsapp/start', {
      method: 'POST',
    });

    const data = await response.json();

    if (data.success) {
      alert(data.message + '\n\nPlease wait for the QR code to appear in the terminal.');
      checkBotStatus();
    } else {
      alert('Error: ' + data.error);
      startBotBtn.disabled = false;
      startBotBtn.textContent = '▶ Start WhatsApp Bot';
    }
  } catch (error) {
    console.error('Error starting bot:', error);
    alert('Failed to start bot: ' + error.message);
    startBotBtn.disabled = false;
    startBotBtn.textContent = '▶ Start WhatsApp Bot';
  }
});

/**
 * Stop WhatsApp bot
 */
stopBotBtn.addEventListener('click', async () => {
  try {
    stopBotBtn.disabled = true;
    stopBotBtn.textContent = '⏳ Stopping...';

    const response = await fetch('/api/whatsapp/stop', {
      method: 'POST',
    });

    const data = await response.json();

    if (data.success) {
      alert(data.message);
      checkBotStatus();
    }
  } catch (error) {
    console.error('Error stopping bot:', error);
    alert('Failed to stop bot: ' + error.message);
    stopBotBtn.disabled = false;
    stopBotBtn.textContent = '⏹ Stop WhatsApp Bot';
  }
});

/**
 * Check WhatsApp bot status
 */
async function checkBotStatus() {
  try {
    const response = await fetch('/api/whatsapp/status');
    const data = await response.json();

    const status = data.status;
    const statusDot = botStatus.querySelector('.status-dot');
    const statusText = botStatus.querySelector('.status-text');

    if (status.running && status.initialized) {
      statusDot.className = 'status-dot on';
      statusText.textContent = 'Bot Online';
      startBotBtn.disabled = true;
      stopBotBtn.disabled = false;
      startBotBtn.textContent = '▶ Start WhatsApp Bot';
    } else {
      statusDot.className = 'status-dot off';
      statusText.textContent = 'Bot Offline';
      startBotBtn.disabled = false;
      stopBotBtn.disabled = true;
      stopBotBtn.textContent = '⏹ Stop WhatsApp Bot';
    }
  } catch (error) {
    console.error('Error checking bot status:', error);
  }
}
