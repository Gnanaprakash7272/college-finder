import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Bot, Send, User, Sparkles, Loader2, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AICounselor() {
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      text: token
        ? "Hello! I am your Agentic AI Admission Counselor 🚀\n\nI am directly connected to the TNEA SQLite database with real cutoff records. Tell me your cutoff marks, preferred branch, or district and I will query the real data to find the best colleges for you!\n\nExample: \"I have a 180 cutoff, looking for CSE in Coimbatore\""
        : "⚠️ Please login first to use the AI Counselor. The AI needs your community/profile information to give personalized real-data recommendations.",
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    if (!token) {
      navigate('/login');
      return;
    }

    const userMessage = { id: Date.now(), type: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await axios.post(
        'http://localhost:8000/api/v1/recommendations/chat',
        { message: userMessage.text },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const aiMessage = { id: Date.now() + 1, type: 'ai', text: response.data.reply };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      const errorMsg = {
        id: Date.now() + 1,
        type: 'ai',
        text: '⚠️ Could not connect to the AI backend. Please ensure the server is running at http://localhost:8000.',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 flex flex-col h-[calc(100vh-64px)]">
      {/* Header */}
      <div className="bg-slate-900 rounded-t-2xl p-6 flex items-center justify-between shadow-lg relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              Agentic AI Assistant <Sparkles size={18} className="text-amber-400" />
            </h1>
            <p className="text-slate-300 text-sm">Powered by Advanced Machine Learning Data Access</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold border border-emerald-500/30">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          AI Online
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white border-x border-slate-200 overflow-y-auto p-6 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex w-full ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex gap-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              {/* Avatar */}
              <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                message.type === 'user' ? 'bg-slate-200' : 'bg-indigo-100'
              }`}>
                {message.type === 'user' ? (
                  <User size={20} className="text-slate-600" />
                ) : (
                  <Bot size={20} className="text-indigo-600" />
                )}
              </div>

              {/* Message Bubble */}
              <div className={`px-5 py-3.5 rounded-2xl whitespace-pre-wrap ${
                message.type === 'user' 
                  ? 'bg-slate-900 text-white rounded-tr-none' 
                  : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none'
              }`}>
                <p className="text-sm leading-relaxed">{message.text}</p>
              </div>
            </div>
          </div>
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex w-full justify-start">
            <div className="flex gap-3 max-w-[80%] flex-row">
              <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-indigo-100">
                <Bot size={20} className="text-indigo-600" />
              </div>
              <div className="px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 rounded-tl-none flex items-center gap-1">
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border text-center border-slate-200 rounded-b-2xl p-4 shrink-0 shadow-sm">
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="E.g., Which is the best college for CSE in Coimbatore with a 180 cutoff?"
            disabled={isTyping}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isTyping || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center transition-colors shadow-sm"
          >
            {isTyping ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
}
