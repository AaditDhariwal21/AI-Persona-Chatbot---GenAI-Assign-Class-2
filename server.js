// Local development API server
// Run this alongside Vite dev server for local testing

import { createServer } from 'http';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from 'dotenv';

config(); // Load .env

// Simple in-memory rate limiter to prevent exceeding API limits
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 15; // Adjusted for Gemini 3.1 Flash Lite limit (15 RPM)

let requestCount = 0;
let windowStartTime = Date.now();

function checkRateLimit() {
  const now = Date.now();
  if (now - windowStartTime > RATE_LIMIT_WINDOW_MS) {
    requestCount = 1;
    windowStartTime = now;
    return false; // Not limited
  }
  requestCount++;
  return requestCount > MAX_REQUESTS_PER_WINDOW;
}

const PORT = 3005;

const server = createServer(async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.url !== '/api/chat' || req.method !== 'POST') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  if (checkRateLimit()) {
    res.writeHead(429, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'API usage limit reached. Please wait a minute before sending more messages.' }));
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'GEMINI_API_KEY not set. Copy .env.example to .env and add your key.' }));
    return;
  }

  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', async () => {
    try {
      const { systemPrompt, history } = JSON.parse(body);

      if (!systemPrompt || !history || !Array.isArray(history) || history.length === 0) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request.' }));
        return;
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash-lite',
        systemInstruction: systemPrompt,
      });

      const chat = model.startChat({
        history: history.slice(0, -1),
      });

      const lastMessage = history[history.length - 1];
      const result = await chat.sendMessage(lastMessage.parts[0].text);
      const responseText = result.response.text();

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ response: responseText }));
    } catch (error) {
      console.error('API Error:', error.message);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to generate response. ' + error.message }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n  🤖 API server running at http://localhost:${PORT}`);
  console.log(`  📡 POST http://localhost:${PORT}/api/chat\n`);
});
