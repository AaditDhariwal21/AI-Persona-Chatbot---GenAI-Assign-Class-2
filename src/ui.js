// ============================================================
// UI LOGIC — DOM manipulation, rendering, animations
// ============================================================

const chatMessages = () => document.getElementById('chat-messages');
const typingIndicator = () => document.getElementById('typing-indicator');
const chipsContainer = () => document.getElementById('suggestion-chips');
const chatInput = () => document.getElementById('chat-input');
const sendBtn = () => document.getElementById('send-btn');
const personaName = () => document.getElementById('persona-name');
const personaTitle = () => document.getElementById('persona-title');
const personaAvatar = () => document.getElementById('persona-avatar');
const personaTagline = () => document.getElementById('persona-tagline');

/**
 * Update the persona info displayed in the header/sidebar.
 */
export function updatePersonaInfo(persona) {
  personaName().textContent = persona.name;
  personaTitle().textContent = persona.title;
  personaAvatar().textContent = persona.avatar;
  personaAvatar().style.background = persona.accentGradient;
  if (personaTagline()) {
    personaTagline().textContent = persona.tagline;
  }

  // Update CSS custom properties for persona accent color
  document.documentElement.style.setProperty('--accent', persona.accentColor);
  document.documentElement.style.setProperty('--accent-gradient', persona.accentGradient);

  // Update active tab
  document.querySelectorAll('.persona-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.persona === persona.id);
  });
}

/**
 * Clear all chat messages from the display.
 */
export function clearChat() {
  const container = chatMessages();
  container.innerHTML = '';
}

/**
 * Render a welcome message when a persona is selected.
 */
export function renderWelcomeMessage(persona) {
  const container = chatMessages();
  const welcomeDiv = document.createElement('div');
  welcomeDiv.className = 'welcome-message';
  welcomeDiv.innerHTML = `
    <div class="welcome-avatar" style="background: ${persona.accentGradient}">${persona.avatar}</div>
    <h2>Chat with ${persona.name}</h2>
    <p>${persona.tagline}</p>
    <p class="welcome-hint">Ask me anything or pick a question below to get started.</p>
  `;
  container.appendChild(welcomeDiv);
}

/**
 * Render a chat message bubble.
 * @param {'user' | 'bot'} role
 * @param {string} text
 * @param {object} persona - Current persona (for bot avatar)
 */
export function renderMessage(role, text, persona) {
  const container = chatMessages();
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}-message`;

  if (role === 'bot') {
    messageDiv.innerHTML = `
      <div class="message-avatar" style="background: ${persona.accentGradient}">${persona.avatar}</div>
      <div class="message-content">
        <div class="message-sender">${persona.name}</div>
        <div class="message-text">${escapeHtml(text)}</div>
      </div>
    `;
  } else {
    messageDiv.innerHTML = `
      <div class="message-content">
        <div class="message-text">${escapeHtml(text)}</div>
      </div>
      <div class="message-avatar user-avatar">You</div>
    `;
  }

  container.appendChild(messageDiv);

  // Trigger animation
  requestAnimationFrame(() => {
    messageDiv.classList.add('visible');
  });

  // Scroll to bottom
  scrollToBottom();
}

/**
 * Show the typing indicator.
 */
export function showTypingIndicator(persona) {
  const indicator = typingIndicator();
  indicator.querySelector('.typing-avatar').textContent = persona.avatar;
  indicator.querySelector('.typing-avatar').style.background = persona.accentGradient;
  indicator.querySelector('.typing-name').textContent = persona.name;
  indicator.classList.add('visible');
  scrollToBottom();
}

/**
 * Hide the typing indicator.
 */
export function hideTypingIndicator() {
  typingIndicator().classList.remove('visible');
}

/**
 * Render suggestion chips for a persona.
 */
export function renderSuggestionChips(chips, onChipClick) {
  const container = chipsContainer();
  container.innerHTML = '';

  chips.forEach(chipText => {
    const chip = document.createElement('button');
    chip.className = 'suggestion-chip';
    chip.textContent = chipText;
    chip.addEventListener('click', () => onChipClick(chipText));
    container.appendChild(chip);
  });

  // Animate chips in
  requestAnimationFrame(() => {
    container.querySelectorAll('.suggestion-chip').forEach((chip, i) => {
      setTimeout(() => chip.classList.add('visible'), i * 80);
    });
  });
}

/**
 * Hide suggestion chips (after first message).
 */
export function hideSuggestionChips() {
  const container = chipsContainer();
  container.classList.add('hidden');
  setTimeout(() => {
    container.innerHTML = '';
    container.classList.remove('hidden');
  }, 300);
}

/**
 * Show an error toast notification.
 */
export function showError(message) {
  // Remove any existing toast
  const existing = document.querySelector('.error-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'error-toast';
  toast.innerHTML = `
    <span class="error-icon">⚠️</span>
    <span class="error-text">${escapeHtml(message)}</span>
    <button class="error-close" onclick="this.parentElement.remove()">✕</button>
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('visible'));

  // Auto-remove after 6 seconds
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 300);
  }, 6000);
}

/**
 * Set the input disabled state (while waiting for API response).
 */
export function setInputDisabled(disabled) {
  chatInput().disabled = disabled;
  sendBtn().disabled = disabled;
  if (!disabled) {
    chatInput().focus();
  }
}

/**
 * Get and clear the input value.
 */
export function getAndClearInput() {
  const input = chatInput();
  const value = input.value.trim();
  input.value = '';
  return value;
}

/**
 * Scroll the chat container to the bottom.
 */
function scrollToBottom() {
  const container = chatMessages();
  container.scrollTop = container.scrollHeight;
}

/**
 * Escape HTML to prevent XSS.
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
