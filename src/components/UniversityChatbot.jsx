import React, { useState, useRef, useEffect } from 'react';
import { agentService } from '../services/agentService';
import ReactMarkdown from 'react-markdown';

export default function UniversityChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  
  // 1. MEMORY RUNTIME STATE: Initialize straight from our agentService cache on page load
  const [messages, setMessages] = useState(() => {
    const savedHistory = agentService.getSavedHistory();
    if (savedHistory.length > 0) {
      // Map the backend format (sender/text) smoothly to your UI format (role/content)
      return savedHistory.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }));
    }
    // Default initial greeting if no previous chat records are stored locally
    return [
      { role: 'assistant', content: 'Assalam-o-Alaikum! I am AA, your UniInfoPak Advisor. Ask me anything about university fees, rankings, or scholarships!' }
    ];
  });

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userPrompt = input;
    
    // Update local UI state immediately
    setMessages(prev => [...prev, { role: 'user', content: userPrompt }]);
    setInput('');
    setIsTyping(true);

    // Call our Agent Service (This automatically saves both queries out to your localStorage pool)
    const aiResponse = await agentService.askAdvisor(userPrompt);
    
    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
  };

  // 2. HELPER BUTTON ACTION: Let users clean out their cache and refresh easily
  const handleClearChat = () => {
    agentService.clearSession();
    setMessages([
      { role: 'assistant', content: 'Assalam-o-Alaikum! I am AA, your UniInfoPak Advisor. Ask me anything about university fees, rankings, or scholarships!' }
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Action Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-emerald-800 text-white p-4 rounded-full shadow-2xl hover:bg-emerald-700 transition transform hover:scale-105 flex items-center gap-2 font-semibold cursor-pointer"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          Ask AI Advisor
        </button>
      )}

      {/* Chat Window Frame */}
      {isOpen && (
        <div className="bg-white w-80 md:w-[450px] h-[550px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-emerald-800 text-white p-4 flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <div>
                <h3 className="font-bold text-sm">UniInfoPak Advisor</h3>
                <span className="text-[10px] text-emerald-200">Online | Session Memory Active</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Reset History Icon */}
              <button 
                onClick={handleClearChat} 
                title="Clear Conversation History"
                className="text-emerald-200 hover:text-white cursor-pointer transition text-xs flex items-center gap-1 bg-emerald-900/40 px-2 py-1 rounded-md border border-emerald-700/50"
              >
                Clear History
              </button>
              <button onClick={() => setIsOpen(false)} className="text-emerald-100 hover:text-white cursor-pointer text-lg font-bold">✕</button>
            </div>
          </div>

          {/* Messages Stream Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-emerald-700 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-slate-200/60 rounded-tl-none markdown-container text-left'
                }`}>
                  {m.role === 'user' ? (
                    m.content
                  ) : (
                    <div className="prose prose-slate max-w-none break-words space-y-2">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white text-slate-400 border border-slate-200/60 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs italic animate-pulse">
                  Analyzing...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Submission Bar */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t flex gap-2 items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., Which uni has the lowest fee for CS?"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
            />
            <button type="submit" className="bg-emerald-800 text-white p-2 rounded-xl hover:bg-emerald-700 transition cursor-pointer">
              <svg className="w-4 h-4 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"/></svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}