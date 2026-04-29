# Scaler Persona Chatbot

A persona-based AI chatbot that lets users have real conversations with three Scaler/InterviewBit personalities: **Anshuman Singh**, **Abhimanyu Saxena**, and **Kshitij Mishra**.

This project demonstrates advanced prompt engineering techniques, including few-shot prompting, chain-of-thought reasoning instructions, and strict behavioral constraints to create highly authentic and distinct AI personas.

## Features
- **Three Distinct Personas**: Switch seamlessly between Anshuman, Abhimanyu, and Kshitij.
- **Dynamic System Prompts**: Each persona has a heavily researched, highly specific system prompt guiding its behavior.
- **Context Isolation**: Conversation history is maintained per persona and resets when switching tabs.
- **Glassmorphism UI**: A modern, dark-themed UI with unique accent colors for each persona.
- **Serverless API**: API keys are securely hidden behind a Vercel serverless function proxy.

## Tech Stack
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Build Tool**: Vite
- **LLM**: Google Gemini (`gemini-2.0-flash`) via `@google/generative-ai` SDK
- **Backend/API**: Vercel Serverless Functions (`/api/chat.js`)
- **Deployment**: Vercel

## Local Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd scaler-persona-chatbot
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   - Copy the `.env.example` file to a new file named `.env`:
     ```bash
     cp .env.example .env
     ```
   - Open `.env` and add your Gemini API key:
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     ```
   *(You can get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey))*

4. **Run the Development Server:**
   This project uses a dual-server setup for local development (Vite for the frontend, Node for the local API proxy).
   ```bash
   npm run dev:api   # Runs the local API proxy on port 3001
   npm run dev       # Runs Vite on port 3000
   ```
   *(Run these in separate terminal tabs)*

5. **Open in Browser:**
   Navigate to `http://localhost:3000`

## Documentation
- `prompts.md`: Contains the fully annotated system prompts used for the AI.
- `reflection.md`: Contains thoughts on the GIGO principle and project learnings.

## Deployment
This project is configured for seamless deployment on Vercel.

1. Push your code to GitHub.
2. Import the project in the Vercel Dashboard.
3. Ensure you add `GEMINI_API_KEY` to the Environment Variables in Vercel settings.
4. Deploy! Vercel will automatically route `/api/chat` to the serverless function.
