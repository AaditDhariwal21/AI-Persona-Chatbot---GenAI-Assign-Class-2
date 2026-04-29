// Vercel Serverless Function — API proxy for Gemini
// Keeps API key server-side, never exposed to the client.

import { GoogleGenerativeAI } from '@google/generative-ai';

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

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (checkRateLimit()) {
    return res.status(429).json({ error: 'API usage limit reached. Please wait a minute before sending more messages.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured. Please set the GEMINI_API_KEY environment variable.' });
  }

  try {
    const { systemPrompt, history } = req.body;

    if (!systemPrompt || !history || !Array.isArray(history) || history.length === 0) {
      return res.status(400).json({ error: 'Invalid request. systemPrompt and history are required.' });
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

    return res.status(200).json({ response: responseText });
  } catch (error) {
    console.error('Gemini API error:', error);

    if (error.message?.includes('API_KEY_INVALID') || error.status === 401) {
      return res.status(401).json({ error: 'Invalid API key. Please check your GEMINI_API_KEY.' });
    }
    if (error.status === 429) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment.' });
    }

    return res.status(500).json({ error: 'An error occurred while generating a response. Please try again.' });
  }
}
