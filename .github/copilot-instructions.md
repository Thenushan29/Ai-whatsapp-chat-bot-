# AI WhatsApp Chatbot - Development Instructions

This file provides setup and development guidance for the AI WhatsApp Chatbot project.

## Project Overview

An intelligent chatbot powered by OpenAI that provides:
- WhatsApp bot for automatic message replies
- Web chat interface for direct interaction
- Conversation memory and context preservation
- Real-time message processing with AI responses

## Development Checklist

- [x] Project scaffolding complete
- [x] All dependencies configured in package.json
- [x] Environment setup (.env.example created)
- [x] OpenAI integration implemented
- [x] WhatsApp bot module created
- [x] Express server with API endpoints
- [x] Web chat UI and styling
- [x] Documentation (README.md)

## Key Files

- `src/server.js` - Main Express server and API routes
- `src/openaiHelper.js` - OpenAI API wrapper with conversation memory
- `src/whatsappBot.js` - WhatsApp bot using whatsapp-web.js
- `public/index.html` - Web chat interface
- `public/style.css` - Responsive styling
- `public/script.js` - Frontend chat logic

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure API Key**:
   - Copy `.env.example` to `.env`
   - Add your OpenAI API key to `.env`

3. **Start Server**:
   ```bash
   npm start
   ```
   Server runs on http://localhost:3000

4. **Access Features**:
   - Web Chat: http://localhost:3000
   - WhatsApp Bot: Click "Start WhatsApp Bot" on the web interface

## API Reference

### Chat Endpoints
- `POST /api/chat/message` - Send message to AI
- `GET /api/chat/history/:userId` - Get conversation history
- `POST /api/chat/clear/:userId` - Clear chat history

### WhatsApp Bot Endpoints
- `POST /api/whatsapp/start` - Initialize WhatsApp bot
- `POST /api/whatsapp/stop` - Shutdown WhatsApp bot
- `GET /api/whatsapp/status` - Get bot connection status

## Configuration

All configuration is in `.env` file. Key variables:
- `OPENAI_API_KEY` - Your OpenAI API key (required)
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Development or production
- `WHATSAPP_ENABLED` - Enable/disable WhatsApp bot

## Next Steps for Production

1. **Database Integration**: Replace in-memory storage with MongoDB/PostgreSQL
2. **Authentication**: Add user authentication system
3. **Rate Limiting**: Implement API rate limiting
4. **Error Handling**: Enhanced logging and error tracking
5. **Testing**: Add unit and integration tests
6. **Deployment**: Deploy to Heroku, AWS, or similar

## Customization

- **Change AI Model**: Edit line 31 in `src/openaiHelper.js`
- **Adjust Response Length**: Modify `max_tokens` parameter
- **System Prompt**: Customize AI behavior with system messages
- **UI Styling**: Modify `public/style.css`
- **WhatsApp Filters**: Add message filtering in `src/whatsappBot.js`
