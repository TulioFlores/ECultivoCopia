"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Minus, User, Bot, Loader2, MessageSquare } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '¡Hola! Soy tu asistente virtual de ECultivo. ¿Cómo puedo ayudarte hoy con tus plantas?',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          history: messages.map(m => ({ role: m.role, content: m.content }))
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al conectar con la IA');
      }

      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Lo siento, ocurrió un error: ${error.message}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Ventana de Chat */}
      {isOpen && (
        <div className="mb-4 w-[350px] sm:w-[400px] h-[550px] bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden border border-zinc-100 animate-in fade-in slide-in-from-bottom-8 duration-500">
          
          {/* Header estilizado */}
          <div className="p-5 flex items-center justify-between border-b border-zinc-50">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center overflow-hidden border border-zinc-200">
                   <img 
                    src="https://cdn-icons-png.flaticon.com/512/4140/4140037.png" 
                    alt="Assistant" 
                    className="w-8 h-8 object-contain"
                  />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h3 className="font-bold text-zinc-800 text-lg leading-tight">Assistant</h3>
                <p className="text-xs text-zinc-400">Always here to help</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setIsOpen(false)} className="p-1.5 text-zinc-400 hover:bg-zinc-50 rounded-full transition-colors">
                <Minus size={18} />
              </button>
              <button onClick={() => setIsOpen(false)} className="p-1.5 text-zinc-400 hover:bg-zinc-50 rounded-full transition-colors">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Área de Mensajes */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white custom-scrollbar">
            {messages.map((m) => (
              <div 
                key={m.id} 
                className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-zinc-100 flex-shrink-0 flex items-center justify-center border border-zinc-200">
                    <img 
                      src="https://cdn-icons-png.flaticon.com/512/4140/4140037.png" 
                      alt="AI" 
                      className="w-5 h-5 opacity-80"
                    />
                  </div>
                )}
                <div className={`p-4 rounded-[1.5rem] text-[15px] leading-relaxed shadow-sm max-w-[80%] ${
                  m.role === 'user' 
                    ? 'bg-[#fff0f3] text-[#d66a7a] rounded-tr-none border border-[#ffe0e6]' 
                    : 'bg-white text-zinc-600 border border-zinc-200 rounded-tl-none'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center border border-zinc-200">
                  <Loader2 size={16} className="animate-spin text-zinc-400" />
                </div>
                <div className="p-4 bg-white border border-zinc-100 rounded-[1.5rem] rounded-tl-none shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer e Input */}
          <div className="p-6 pt-2 bg-white">
            {/* Botones sugeridos rápidos (estilo imagen) */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-1 no-scrollbar">
              <button className="px-4 py-2 bg-white border border-[#ffe0e6] text-[#d66a7a] rounded-full text-xs font-medium whitespace-nowrap hover:bg-[#fff0f3] transition-colors">
                ¿Cómo va mi planta?
              </button>
              <button className="px-4 py-2 bg-white border border-[#ffe0e6] text-[#d66a7a] rounded-full text-xs font-medium whitespace-nowrap hover:bg-[#fff0f3] transition-colors">
                Consejos de riego
              </button>
            </div>

            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                className="w-full px-6 py-4 bg-white border border-zinc-200 rounded-full text-sm focus:outline-none focus:border-[#f8b4bc] focus:ring-1 focus:ring-[#f8b4bc] transition-all placeholder:text-zinc-300 shadow-inner"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-2.5 bg-[#f8b4bc] text-white rounded-full hover:bg-[#f2a0a9] active:scale-95 disabled:opacity-30 transition-all shadow-md"
              >
                <Send size={18} fill="currentColor" className="mr-0.5" />
              </button>
            </div>
            
            <div className="mt-4 flex flex-col items-center gap-1">
              <div className="flex gap-4 text-[10px] text-zinc-300 uppercase tracking-widest font-semibold">
                <a href="#" className="hover:text-zinc-500">Privacy</a>
                <a href="#" className="hover:text-zinc-500">Help</a>
              </div>
              <p className="text-[10px] text-zinc-300">
                Powered by <span className="text-[#f8b4bc] font-bold">ECultivo Guidance</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Botón flotante inicial */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.15)] flex items-center justify-center transition-all duration-500 transform hover:scale-110 active:scale-95 ${
          isOpen 
            ? 'bg-white text-zinc-400 rotate-90' 
            : 'bg-[#f8b4bc] text-white'
        }`}
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} fill="currentColor" />}
      </button>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #f1f1f1; border-radius: 10px; }
      `}</style>
    </div>
  );
};
