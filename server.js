const express = require('express');
const cors = require('cors');
const WebSocket = require('ws');
const http = require('http');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3605;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/realtime' });

// WebSocket proxy to OpenAI Realtime API
wss.on('connection', (clientWs) => {
  console.log('Client connected to proxy');

  let openaiWs = null;

  clientWs.on('message', async (message) => {
    const data = JSON.parse(message);

    // Handle session initialization
    if (data.type === 'session.init') {
      try {
        // Create ephemeral session
        const response = await fetch('https://api.openai.com/v1/realtime/sessions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4o-realtime-preview-2024-12-17',
            voice: 'alloy'
          }),
        });

        const sessionData = await response.json();

        if (!sessionData.client_secret?.value) {
          throw new Error('Failed to create session');
        }

        // Connect to OpenAI WebSocket
        openaiWs = new WebSocket(
          'wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17',
          {
            headers: {
              'Authorization': `Bearer ${sessionData.client_secret.value}`,
              'OpenAI-Beta': 'realtime=v1'
            }
          }
        );

        openaiWs.on('open', () => {
          console.log('Connected to OpenAI Realtime API');
          clientWs.send(JSON.stringify({ type: 'session.created' }));
        });

        openaiWs.on('message', (openaiMessage) => {
          // Forward messages from OpenAI to client
          clientWs.send(openaiMessage);
        });

        openaiWs.on('error', (error) => {
          console.error('OpenAI WebSocket error:', error);
          clientWs.send(JSON.stringify({ type: 'error', error: error.message }));
        });

        openaiWs.on('close', () => {
          console.log('OpenAI WebSocket closed');
          clientWs.close();
        });

      } catch (error) {
        console.error('Session init error:', error);
        clientWs.send(JSON.stringify({ type: 'error', error: error.message }));
      }
    } else {
      // Forward all other messages to OpenAI
      if (openaiWs && openaiWs.readyState === WebSocket.OPEN) {
        openaiWs.send(message);
      }
    }
  });

  clientWs.on('close', () => {
    console.log('Client disconnected');
    if (openaiWs) {
      openaiWs.close();
    }
  });
});

server.listen(PORT, () => {
  console.log(`🔥 STEAK Assistant server running on port ${PORT}`);
  console.log(`📍 Open http://localhost:${PORT} in your browser`);
});
