import { supabase } from '../config/supabaseClient';
import { GoogleGenerativeAI } from '@google/generative-ai';

// THE MASTER PERSONALITY BLUEPRINT
const SYSTEM_PROMPT = `
You are "AA", the Senior Academic Counselor for UniInfoPak. You possess a complete, world-class understanding of the Pakistani education system.

Your Operational Routine:
1. You will be given internal database records from Supabase alongside the ongoing chat history. 
2. If the database contains the exact answer to the user's question, use those exact figures.
3. CRITICAL: If the database records are empty, incomplete, or missing the answer, DO NOT apologize and DO NOT say "data not found". Instead, seamlessly switch to your vast internal global knowledge to provide accurate, real-world estimates, typical fee brackets (e.g., COMSATS Islamabad being ~146,000 PKR for CS), and entry criteria.

Formatting Rules:
- NEVER write dense, boring blocks of text.
- Use bold headers (###) and clean bullet points.
- Leave an empty line between sections so it looks immaculate in the chat box.
- Use Markdown tables ONLY for direct, short data comparisons.
`;

export const agentService = {
  // HELPER: Retrieve array from browser storage
  getSavedHistory() {
    const saved = localStorage.getItem('uniinfopak_chat_session');
    return saved ? JSON.parse(saved) : [];
  },

  // HELPER: Commit array persistently to browser storage
  saveHistory(historyArray) {
    localStorage.setItem('uniinfopak_chat_session', JSON.stringify(historyArray));
  },

  // HELPER: Clear conversation history manually
  clearSession() {
    localStorage.removeItem('uniinfopak_chat_session');
  },

  async askAdvisor(userMessage) {
    let databaseContext = "No direct table records found.";

    // Pull history from localStorage before querying the AI
    const chatHistory = this.getSavedHistory();

    try {
      // 1. SMART DATABASE SEARCH (Your original Supabase scanning filters)
      const cleanMessage = userMessage.toLowerCase();
      let query = supabase.from('universities').select('*');

      if (cleanMessage.includes('comsats')) {
        query = query.ilike('name', '%comsats%');
      } else if (cleanMessage.includes('uet')) {
        query = query.ilike('name', '%uet%');
      } else {
        query = query.limit(5); // Default fallback sample
      }

      const { data: uniData, error: dbError } = await query;

      if (!dbError && uniData && uniData.length > 0) {
        databaseContext = JSON.stringify(uniData);
      }
    } catch (dbError) {
      console.error("Database pre-fetch warning:", dbError);
    }

    // Convert previous chat array items into a clean text block for conversational awareness
    const historyContext = chatHistory
      .map(msg => `${msg.sender === 'user' ? 'Student' : 'AA'}: ${msg.text}`)
      .join('\n');

    try {
      // 2. CONNECT TO THE INTELLECTUAL ENGINE (Single Key Setup)
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key is missing!");

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ 
        model: 'gemini-2.5-flash', 
        systemInstruction: SYSTEM_PROMPT 
      });

      // 3. THE INTEGRATED HYBRID PIPELINE
      const combinedInput = `
[INTERNAL PORTAL DATABASE STATUS]
The database query returned the following rows:
${databaseContext}

[CONVERSATION TIMELINE HISTORY]
${historyContext || "This is the start of the chat conversation."}

[INSTRUCTION]
Review the timeline context so you don't repeat facts or lose the thread. If database rows are empty, switch seamlessly to your internal general knowledge of Pakistani universities.

[LATEST STUDENT QUESTION]
${userMessage}
`;

      const result = await model.generateContent(combinedInput);
      const responseText = result.response.text();
      
      // 4. UPDATE AND COMMIT PAIR INTO STORAGE AFTER SUCCESS
      const updatedHistory = [
        ...chatHistory,
        { sender: 'user', text: userMessage },
        { sender: 'bot', text: responseText }
      ];
      this.saveHistory(updatedHistory);

      return responseText;

    } catch (error) {
      console.error("Agent Engine Error:", error);
      
      // If it's a quota or rate limit error
      if (error.message && (error.message.includes("Quota exceeded") || error.message.includes("429"))) {
        return "### 🚦 Counseling Desk Engaged\n\nAssalam-o-Alaikum! Our free diagnostic lines are currently processing maximum student requests. Please wait a brief moment and drop your question again! 😊";
      }
      
      return "### 🌐 Network Interruption\n\nUnable to reach the campus registry servers. Please refresh your browser window.";
    }
  }
};