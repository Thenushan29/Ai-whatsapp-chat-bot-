const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Store conversation history per user
const conversationHistory = new Map();

async function getAIResponse(message, userId = 'default') {
  try {
    if (!conversationHistory.has(userId)) {
      conversationHistory.set(userId, []);
    }

    const messages = conversationHistory.get(userId);

    if (messages.length === 0) {
      messages.push({
        role: 'system',
        content: 'You are a helpful, friendly AI assistant. Keep your replies concise and natural, like a real conversation. Respond in the same language the user writes in.',
      });
    }

    messages.push({
      role: 'user',
      content: message,
    });

    // Keep system prompt + last 20 messages
    if (messages.length > 21) {
      messages.splice(1, 1);
    }

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    const assistantMessage = response.choices[0].message.content;

    messages.push({
      role: 'assistant',
      content: assistantMessage,
    });

    return assistantMessage;
  } catch (error) {
    console.error('Groq API Error:', error);
    throw new Error('Failed to get AI response: ' + error.message);
  }
}

function clearHistory(userId = 'default') {
  conversationHistory.delete(userId);
}

module.exports = {
  getAIResponse,
  clearHistory,
};
