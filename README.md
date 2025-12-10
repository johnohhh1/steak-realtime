# 🥩 STEAK Realtime Voice Notes Assistant

**Voice-Driven Shift Documentation for Chili's #605**

Transform your shift notes from a 10-15 minute writing task into a 1-2 minute guided conversation.

---

## What is STEAK?

STEAK is a structured framework for complete shift documentation:

- **S**ales & Stats
- **T**eam & Talent
- **E**xecution
- **A**ctions Taken
- **K**ey Events

This assistant guides you through each section with voice prompts, transcribes your responses, and generates a professionally formatted shift note ready to paste into Oracle or HotSchedules.

---

## Features

✅ **Voice-First Interface** - Just talk, no typing required
✅ **Guided Questions** - Never miss important details
✅ **Real-Time Transcription** - See your responses as you speak
✅ **Automatic Formatting** - Clean, consistent notes every time
✅ **One-Click Copy** - Paste directly into your system
✅ **Fast & Accurate** - Powered by OpenAI's Realtime API

---

## Prerequisites

Before you begin, make sure you have:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **OpenAI API Key** with Realtime API access - [Get one here](https://platform.openai.com/api-keys)
- **Modern web browser** (Chrome, Edge, or Safari)
- **Microphone access** (built-in or external)

---

## Quick Start

### 1. Clone or Download This Project

```bash
cd steak-realtime
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Your API Key

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=3605
```

⚠️ **Important:** Never commit your `.env` file to version control!

### 4. Start the Server

```bash
npm start
```

You should see:

```
🔥 STEAK Assistant server running on port 3605
📍 Open http://localhost:3605 in your browser
```

### 5. Open the Assistant

Navigate to [http://localhost:3605](http://localhost:3605) in your browser.

---

## How to Use

1. **Click "Start Assistant"**
   Allow microphone access when prompted.

2. **Answer Each Question**
   The assistant will ask 5 questions, one for each STEAK category.
   Speak naturally - it will wait for you to finish before moving on.

3. **Review Your Notes**
   After the last question, your complete shift note will be displayed.

4. **Copy & Paste**
   Click "Copy to Clipboard" and paste into your shift log system.

5. **Start Fresh**
   Click "Start New Session" to record another shift.

---

## Troubleshooting

### Microphone Not Working

- Make sure you allowed microphone permissions in your browser
- Check your system microphone settings
- Try refreshing the page and allowing access again

### Connection Issues

- Verify your OpenAI API key is correct in `.env`
- Make sure you have Realtime API access enabled
- Check your internet connection

### Audio Quality Problems

- Move to a quieter location
- Use a headset microphone for better clarity
- Speak clearly and at a normal pace

### Server Won't Start

```bash
# Make sure no other process is using port 3605
# Or change the port in .env to any available port:
PORT=4000
```

---

## Project Structure

```
steak-realtime/
├── server.js           # Express server & API proxy
├── package.json        # Dependencies
├── .env               # Your API key (create this)
├── .env.example       # Template for .env
├── public/            # Frontend files
│   ├── index.html     # Main interface
│   ├── styles.css     # Styling
│   └── app.js         # WebSocket & voice logic
├── PRD.md             # Product requirements
└── README.md          # You are here
```

---

## Development

### Run in Development Mode (Auto-Restart)

```bash
npm run dev
```

This uses `nodemon` to automatically restart the server when you make changes.

### Making Changes

- **UI Changes**: Edit files in `public/` folder
- **Server Changes**: Edit `server.js`
- **Styling**: Edit `public/styles.css`
- **Questions**: Modify the `questions` array in `public/app.js`

---

## Security Notes

✅ **DO:**
- Keep your `.env` file secure and never commit it
- Use HTTPS in production
- Restrict API key permissions to only what's needed

❌ **DON'T:**
- Embed API keys directly in frontend code
- Share your `.env` file with others
- Commit sensitive credentials to version control

---

## Cost Estimate

The Realtime API costs approximately:
- **$0.06 per minute** of audio input
- **$0.24 per minute** of audio output

A typical 2-minute session costs about **$0.60**.

Daily use (2 sessions) = ~$1.20/day = ~$36/month

---

## Future Enhancements

Planned features (see [PRD.md](PRD.md)):

- Save notes to database for historical tracking
- Attach photos (temps, equipment issues, etc.)
- AI trend detection across multiple shifts
- Turnover risk alerts based on team patterns
- Auto-populate KPIs from sales/labor APIs
- Multi-language support for BOH staff

---

## Support

Questions or issues?

1. Check the [Troubleshooting](#troubleshooting) section
2. Review the [PRD.md](PRD.md) for detailed requirements
3. Check OpenAI's [Realtime API documentation](https://platform.openai.com/docs/guides/realtime)

---

## Credits

Built for **John & Jason** at **Chili's #605**
Powered by **OpenAI Realtime API**

---

## License

ISC License - Free to use and modify for your restaurant operations.

---

**Ready to transform your shift notes? Run `npm start` and let's go! 🔥**
