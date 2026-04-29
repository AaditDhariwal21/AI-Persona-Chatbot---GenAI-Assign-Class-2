# Reflection

## What Worked
The most successful aspect of this project was the structured approach to prompt engineering. By dividing the system prompt into distinct sections (Background, Style, Few-Shot, CoT, Constraints), I was able to create highly distinct and consistent personas. 

For instance, the difference between Anshuman (direct, practical, engineering-focused) and Abhimanyu (visionary, empathetic, storytelling-focused) is immediately noticeable in the chatbot's responses. The UI design, which uses glassmorphism and distinct accent colors (Cyan, Amber, Emerald) for each persona, further reinforced this separation, providing strong visual cues to the user about *who* they were talking to. The seamless resetting of the conversation history upon switching personas also worked perfectly to maintain the illusion of independent conversations.

## The GIGO Principle in Action
The "Garbage In, Garbage Out" (GIGO) principle was the central lesson of this assignment. During early testing, if I provided a thin system prompt like *"You are Anshuman Singh, act like him,"* the LLM defaulted to a generic, overly enthusiastic AI assistant tone. It sounded nothing like a former Facebook engineer giving tactical interview advice. 

I learned that to get high-quality, authentic output, the input must be extraordinarily rich. I had to feed the model specific biographical facts (e.g., Anshuman's time building Facebook Messenger, Abhimanyu's time at Fab.com), specific phrases they use (e.g., "skills over degrees", "dry run your code"), and strict behavioral constraints (e.g., "Never provide actual code solutions"). The addition of few-shot examples was particularly critical; showing the model *exactly* how a 4-sentence response should look structurally was far more effective than just telling it to "be concise."

## Areas for Improvement
If I had more time, I would improve the application in three ways:
1. **RAG Integration:** Instead of just relying on the LLM's internal knowledge and the system prompt, I would implement Retrieval-Augmented Generation (RAG). By feeding a vector database with transcripts of their actual Masterclasses and YouTube videos, the bot could pull direct, verbatim quotes and refer to specific syllabus details, making it hyper-accurate.
2. **Streaming Responses:** Currently, the user waits for the full response to generate before it appears. Implementing streaming (where text appears word-by-word) would make the bot feel much more interactive and lower the perceived latency.
3. **Contextual Suggestion Chips:** The suggestion chips are currently static. It would be an excellent improvement to dynamically generate new suggestion chips based on the *context of the current conversation*, predicting what the user might want to ask next. 
