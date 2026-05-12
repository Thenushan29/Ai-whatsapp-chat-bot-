# 🤖 AI WhatsApp Chatbot

An intelligent chatbot powered by OpenAI's GPT that works both on **WhatsApp** and through a **web interface**. Automatically replies to messages with AI-generated responses.

## 🎯 Features

- ✅ **WhatsApp Bot** - Auto-reply to WhatsApp messages using AI
- ✅ **Web Chat Interface** - Chat with AI through a beautiful web UI
- ✅ **Conversation Memory** - Maintains context across multiple messages
- ✅ **OpenAI Integration** - Powered by GPT-3.5-turbo
- ✅ **Easy Setup** - Simple configuration with `.env` file
- ✅ **Session Management** - Separate chat history per user

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **OpenAI API Key** - Get one from https://platform.openai.com/api-keys
- **WhatsApp Account** (for WhatsApp bot feature)

## 🚀 Installation

### Step 1: Clone/Setup the Project

```bash
cd "c:\Users\ASUS\Desktop\ai whatsapp"
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure OpenAI API Key

1. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your OpenAI API key:
   ```env
   OPENAI_API_KEY=sk-your-key-here
   PORT=3000
   NODE_ENV=development
   WHATSAPP_ENABLED=true
   ```

   Get your API key from: https://platform.openai.com/api-keys

## 🎮 Usage

### Starting the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will start at `http://localhost:3000`

### Using Web Chat

1. Open http://localhost:3000 in your browser
2. Type your message in the chat input
3. AI will automatically reply
4. Chat history is maintained for your session

### Using WhatsApp Bot

1. Go to http://localhost:3000
2. Click **"Start WhatsApp Bot"** button
3. A QR code will appear in your terminal
4. Open **WhatsApp on your phone** and go to:
   - **Settings** → **Linked Devices** (or **WhatsApp Web**)
   - Scan the QR code
5. Once connected, any message you send to this bot will get an AI reply!

## 🔌 API Endpoints

### Chat API

- **POST `/api/chat/message`** - Send message and get AI response
  ```json
  {
    "message": "Hello!",
    "userId": "user_123"
  }
  ```

- **GET `/api/chat/history/:userId`** - Get chat history

- **POST `/api/chat/clear/:userId`** - Clear chat history

### WhatsApp Bot API

- **POST `/api/whatsapp/start`** - Start the WhatsApp bot

- **POST `/api/whatsapp/stop`** - Stop the WhatsApp bot

- **GET `/api/whatsapp/status`** - Check bot status

### Health Check

- **GET `/api/health`** - Server health check

## 📁 Project Structure

```
ai-whatsapp/
├── src/
│   ├── server.js           # Express server & API routes
│   ├── whatsappBot.js      # WhatsApp bot implementation
│   ├── openaiHelper.js     # OpenAI API integration
├── public/
│   ├── index.html          # Web chat UI
│   ├── style.css           # Chat styling
│   ├── script.js           # Chat frontend logic
├── .env.example            # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file with these variables:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-your-api-key-here

# Server Configuration
PORT=3000
NODE_ENV=development

# WhatsApp Bot
WHATSAPP_ENABLED=true
```

### Available Models

Currently using `gpt-3.5-turbo`. To use a different model, edit [src/openaiHelper.js](src/openaiHelper.js) line 31:

```javascript
model: 'gpt-3.5-turbo',  // Change to 'gpt-4' or other models
```

## 🐛 Troubleshooting

### WhatsApp Bot Won't Connect

- Make sure your phone has an internet connection
- Try restarting the bot: Stop → Start
- Check terminal for error messages
- Clear session data in `.whatsapp-session/` folder

### API Key Error

- Verify your OpenAI API key is correct in `.env`
- Check that your API key has proper permissions
- Ensure you have available credits on OpenAI

### Bot Timeout

- Increase the max_tokens in [src/openaiHelper.js](src/openaiHelper.js) if responses are cut off
- Decrease temperature for more consistent responses
- Check OpenAI API status

### Web Chat Not Working

- Ensure server is running on port 3000
- Check browser console for errors (F12)
- Verify API key is set in `.env`

## 📚 Learn More

- **OpenAI Docs**: https://platform.openai.com/docs
- **Express.js**: https://expressjs.com
- **WhatsApp Web.js**: https://github.com/pedrosans/whatsapp-web.js

## ⚠️ Important Notes

- **Rate Limiting**: OpenAI has rate limits. Monitor your usage to avoid exceeding your quota
- **Data Privacy**: This bot stores conversation history in memory. For production, use a database
- **WhatsApp Terms**: Ensure your use complies with WhatsApp's Terms of Service
- **Cost**: Each API call to OpenAI incurs charges. Monitor your OpenAI account

## 📝 License

MIT License - Feel free to use and modify!

## 💡 Tips

1. **For better responses**: Provide context and be specific in your messages
2. **Customize personality**: Edit the system prompt in [src/openaiHelper.js](src/openaiHelper.js)
3. **Save bandwidth**: Disable WhatsApp bot when not needed
4. **Debug mode**: Check browser console and server logs for issues

---

**Made with ❤️ using OpenAI API and Node.js**
