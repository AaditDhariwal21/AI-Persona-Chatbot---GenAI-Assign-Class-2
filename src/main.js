// ============================================================
// MAIN — App entry point
// ============================================================

import { personas, getPersona } from './personas.js';
import { setSystemPrompt, sendMessage, clearHistory } from './chat.js';
import {
  updatePersonaInfo,
  clearChat,
  renderWelcomeMessage,
  renderMessage,
  showTypingIndicator,
  hideTypingIndicator,
  renderSuggestionChips,
  hideSuggestionChips,
  showError,
  setInputDisabled,
  getAndClearInput
} from './ui.js';

let currentPersona = null;
let isFirstMessage = true;

// ---- Initialize App ----
function init() {
  // Build persona tabs
  buildPersonaTabs();

  // Set default persona
  switchPersona('anshuman');

  // Bind input events
  document.getElementById('send-btn').addEventListener('click', handleSend);
  document.getElementById('chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });
}

// ---- Build Persona Tabs ----
function buildPersonaTabs() {
  const tabsContainer = document.getElementById('persona-tabs');
  tabsContainer.innerHTML = '';

  Object.values(personas).forEach(persona => {
    const tab = document.createElement('button');
    tab.className = 'persona-tab';
    tab.dataset.persona = persona.id;
    tab.innerHTML = `
      <span class="tab-avatar" style="background: ${persona.accentGradient}">${persona.avatar}</span>
      <span class="tab-name">${persona.name.split(' ')[0]}</span>
    `;
    tab.addEventListener('click', () => switchPersona(persona.id));
    tabsContainer.appendChild(tab);
  });
}

// ---- Switch Persona ----
function switchPersona(personaId) {
  const persona = getPersona(personaId);
  currentPersona = persona;
  isFirstMessage = true;

  // Reset conversation
  clearHistory();
  setSystemPrompt(persona.systemPrompt);

  // Update UI
  updatePersonaInfo(persona);
  clearChat();
  renderWelcomeMessage(persona);

  // Show suggestion chips
  renderSuggestionChips(persona.suggestionChips, handleChipClick);

  // Focus input
  document.getElementById('chat-input').focus();
}

// ---- Handle Chip Click ----
function handleChipClick(text) {
  document.getElementById('chat-input').value = text;
  handleSend();
}

// ---- Handle Send ----
async function handleSend() {
  const text = getAndClearInput();
  if (!text) return;

  // Hide chips on first message
  if (isFirstMessage) {
    hideSuggestionChips();
    isFirstMessage = false;
  }

  // Render user message
  renderMessage('user', text, currentPersona);

  // Show typing indicator & disable input
  setInputDisabled(true);
  showTypingIndicator(currentPersona);

  try {
    const response = await sendMessage(text);
    hideTypingIndicator();
    renderMessage('bot', response, currentPersona);
  } catch (error) {
    hideTypingIndicator();
    showError(error.message);
  } finally {
    setInputDisabled(false);
  }
}

// ---- Start ----
document.addEventListener('DOMContentLoaded', init);
