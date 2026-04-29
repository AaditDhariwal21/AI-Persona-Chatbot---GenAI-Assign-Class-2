// ============================================================
// CHAT LOGIC — API calls & conversation history management
// ============================================================

let conversationHistory = [];
let currentSystemPrompt = '';

/**
 * Set the system prompt for the current persona and reset history.
 */
export function setSystemPrompt(prompt) {
  currentSystemPrompt = prompt;
  conversationHistory = [];
}

/**
 * Get current conversation history (for display purposes).
 */
export function getHistory() {
  return [...conversationHistory];
}

/**
 * Clear conversation history (on persona switch).
 */
export function clearHistory() {
  conversationHistory = [];
}

/**
 * Send a user message and get an AI response.
 * @param {string} userMessage - The user's message text
 * @returns {Promise<string>} - The AI's response text
 */
export async function sendMessage(userMessage) {
  // Add user message to history
  conversationHistory.push({
    role: 'user',
    parts: [{ text: userMessage }]
  });

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemPrompt: currentSystemPrompt,
        history: conversationHistory
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const aiText = data.response;

    // Add AI response to history
    conversationHistory.push({
      role: 'model',
      parts: [{ text: aiText }]
    });

    return aiText;
  } catch (error) {
    // Remove the user message from history since we failed
    conversationHistory.pop();
    
    // Provide user-friendly error messages
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('Unable to connect to the server. Please check your internet connection and try again.');
    }
    if (error.message.includes('429') || error.message.includes('rate limit')) {
      throw new Error('Too many requests. Please wait a moment and try again.');
    }
    if (error.message.includes('401') || error.message.includes('403') || error.message.includes('API key')) {
      throw new Error('There is an issue with the API configuration. Please contact the developer.');
    }
    throw new Error(error.message || 'Something went wrong. Please try again.');
  }
}
