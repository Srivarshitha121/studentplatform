import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2, Maximize2, Sparkles } from 'lucide-react';

const BOT_RESPONSES = {
  greet: [
    "Hello! 👋 I'm your AI learning assistant. How can I help you today?",
    "Hi there! I'm here to help with any coding or course questions. What's on your mind?"
  ],
  react: [
    "React is a JavaScript library for building user interfaces. Key concepts include:\n\n• **Components** – Reusable UI pieces\n• **State** – Dynamic data managed within a component\n• **Props** – Data passed from parent to child\n• **Hooks** – Like useState, useEffect for functional components\n\nWhat specific React topic are you struggling with?",
  ],
  python: [
    "Python is a versatile, beginner-friendly language! Common topics include:\n\n• **Variables & Data Types** – int, str, list, dict\n• **Control Flow** – if/else, loops\n• **Functions** – def keyword, *args, **kwargs\n• **OOP** – Classes, inheritance\n\nWhich concept would you like me to explain in more detail?",
  ],
  sql: [
    "SQL (Structured Query Language) is used to manage relational databases. Key commands:\n\n• **SELECT** – Retrieve data\n• **JOIN** – Combine tables (INNER, LEFT, RIGHT)\n• **WHERE** – Filter records\n• **GROUP BY** – Aggregate data\n• **INDEX** – Speed up queries\n\nDo you have a specific query you're trying to write?",
  ],
  pointer: [
    "Pointers in C++ are variables that store memory addresses. Here's a quick breakdown:\n\n```cpp\nint x = 10;\nint* ptr = &x; // ptr holds address of x\ncout << *ptr;   // Dereference: prints 10\n```\n\nThe `*` operator dereferences a pointer, and `&` gets the address of a variable. Are you getting a specific error?",
  ],
  algorithm: [
    "Great question on algorithms! Common categories:\n\n• **Sorting** – Bubble, Merge, Quick Sort\n• **Searching** – Binary Search, BFS, DFS\n• **Dynamic Programming** – Memoization, Tabulation\n• **Greedy** – Optimal local choices\n\nTime complexity matters a lot – Big O notation helps you compare efficiency. Which algorithm type are you studying?",
  ],
  default: [
    "That's an interesting question! I can help with:\n\n• **Programming concepts** (Python, JavaScript, C++, Java)\n• **Web development** (React, Node.js, APIs)\n• **Databases** (SQL, MongoDB)\n• **Algorithms & Data Structures**\n• **Cloud & DevOps** (AWS, Docker)\n\nCould you be more specific about what you'd like to learn?",
    "I'm not sure I have a perfect answer for that yet, but I'm always learning! Meanwhile, you could check the **Doubt Forum** where your teachers and peers can help with detailed questions. 🎓",
  ]
};

const getResponse = (input) => {
  const lower = input.toLowerCase();
  if (lower.match(/\b(hi|hello|hey|greet)\b/)) return BOT_RESPONSES.greet;
  if (lower.match(/\b(react|jsx|hook|component|state|prop)\b/)) return BOT_RESPONSES.react;
  if (lower.match(/\b(python|pandas|flask|pip)\b/)) return BOT_RESPONSES.python;
  if (lower.match(/\b(sql|database|query|join|select)\b/)) return BOT_RESPONSES.sql;
  if (lower.match(/\b(pointer|memory|address|cpp|c\+\+)\b/)) return BOT_RESPONSES.pointer;
  if (lower.match(/\b(algorithm|sort|search|complexity|big o)\b/)) return BOT_RESPONSES.algorithm;
  return BOT_RESPONSES.default;
};

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, role: 'bot', text: "Hello! 👋 I'm **AdaptiveAI**, your personal learning assistant. Ask me anything about your courses, coding problems, or algorithms!", time: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), role: 'user', text: input, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate network delay for realism
    await new Promise(r => setTimeout(r, 600 + Math.random() * 800));

    const responses = getResponse(input);
    const botReply = responses[Math.floor(Math.random() * responses.length)];
    setIsTyping(false);
    setMessages(prev => [...prev, { id: Date.now() + 1, role: 'bot', text: botReply, time: new Date() }]);
  };

  const formatTime = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const renderText = (text) => {
    // Simple markdown-style bold rendering
    return text.split('\n').map((line, i) => (
      <span key={i} className="block">
        {line.split(/\*\*(.*?)\*\*/g).map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
      </span>
    ));
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-300 dark:shadow-none transition hover:scale-110 group"
          title="Chat with AI Tutor"
        >
          <Bot size={28} className="group-hover:scale-110 transition" />
          <span className="absolute -top-2 -right-2 flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-5 w-5 bg-rose-500 text-[9px] text-white items-center justify-center font-black">AI</span>
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed bottom-8 right-8 z-50 w-96 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden transition-all duration-300 ${isMinimized ? 'h-16' : 'h-[550px]'}`}>
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-indigo-600 text-white flex-shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-black text-sm">AdaptiveAI Tutor</h3>
                <div className="flex items-center space-x-1 text-[10px] text-white/80">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span>Online • Ready to help</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 hover:bg-white/20 rounded-lg transition">
                {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
              </button>
              <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/20 rounded-lg transition">
                <X size={16} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Quick Topics Banner */}
              <div className="flex gap-2 p-3 bg-indigo-50 dark:bg-gray-800 overflow-x-auto scrollbar-hide border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
                {['React Hooks', 'SQL Joins', 'C++ Pointers', 'Algorithms'].map(topic => (
                  <button
                    key={topic}
                    onClick={() => setInput(`Explain ${topic}`)}
                    className="flex-shrink-0 flex items-center px-3 py-1.5 bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold border border-indigo-100 dark:border-gray-600 rounded-lg hover:bg-indigo-50 transition"
                  >
                    <Sparkles size={10} className="mr-1" /> {topic}
                  </button>
                ))}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex items-start space-x-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-indigo-600'}`}>
                        {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                      </div>
                      <div>
                        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm'}`}>
                          {renderText(msg.text)}
                        </div>
                        <p className={`text-[10px] text-gray-400 mt-1 ${msg.role === 'user' ? 'text-right' : ''}`}>
                          {formatTime(msg.time)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex items-start space-x-2">
                    <div className="w-7 h-7 rounded-xl bg-gray-100 dark:bg-gray-700 text-indigo-600 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot size={14} />
                    </div>
                    <div className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm">
                      <div className="flex space-x-1">
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-4 border-t border-gray-100 dark:border-gray-700 flex gap-3 items-center flex-shrink-0">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl outline-none text-sm font-medium text-gray-800 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 transition"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="w-10 h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default AIChatbot;
