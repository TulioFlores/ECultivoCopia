"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Minus, User, Bot, Loader2, MessageSquare } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { csrfFetch } from '@/lib/csrf';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const renderSafeFormattedText = (content: string) => {
  const parts = content.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\n)/g);

  return parts.map((part, index) => {
    if (part === '\n') {
      return <br key={index} />;
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

export const Chatbot = () => {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    const handleScroll = () => {
      setIsScrolling(true);
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false);
      }, 600);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);
  
  // Limitar visibilidad a rutas específicas
  const allowedPaths = ['/', '/home', '/planta', '/analytics'];
  const isAllowed = allowedPaths.some(path => 
    pathname === path || pathname.startsWith(path + '/')
  );



  const isLanding = pathname === '/';



  const [viewState, setViewState] = useState<'closed' | 'minimized' | 'open'>(
    isLanding ? 'minimized' : 'closed'
  );

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: isLanding 
        ? '¡Bienvenido a ECultivo! 🌱 Soy BeeHelper. ¿Te gustaría saber cómo nuestra tecnología puede transformar tu jardín en un espacio inteligente?'
        : '¡Hola! Soy BeeHelper. ¿Cómo puedo ayudarte hoy con tus cultivos?',
      timestamp: new Date(),
    }
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const landingSuggestionsList = [
    { id: 1, text: '¿Cómo funciona ECultivo?', label: '¿Cómo funciona?' },
    { id: 2, text: '¿Qué mide el Kit Pro?', label: '¿Qué sensores incluye?' },
    { id: 3, text: '¿Qué es el Cerebro Digital?', label: '¿Cerebro Digital?' },
    { id: 4, text: '¿Cuánto cuesta?', label: 'Ver Precios' },
    { id: 5, text: 'Quiero comprar el Kit Pro ahora', label: '¡Quiero mi Kit Pro!' },
  ];
  const [landingSuggestionIndex, setLandingSuggestionIndex] = useState(0);

  const currentLandingSuggestions = landingSuggestionsList.slice(
    landingSuggestionIndex, 
    Math.min(landingSuggestionIndex + 2, landingSuggestionsList.length)
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };


  // EL RETURN CONDICIONAL DEBE IR AQUÍ, DESPUÉS DE TODOS LOS HOOKS
  if (!mounted || !isAllowed) return null;


  const handleSend = async (textOverride?: string) => {
    const textToSend = typeof textOverride === 'string' ? textOverride : input;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    if (typeof textOverride !== 'string') setInput('');
    setIsLoading(true);

    try {
      const response = await csrfFetch('/api/ai/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          message: textToSend,
          context: {
            pathname: pathname,
          },
          history: messages.map(m => ({ role: m.role, content: m.content }))
        }),
      });


      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || 'Error al conectar con la IA');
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
        content: error.message || 'BeeHelper tuvo un problema. ¿Podemos intentar de nuevo en un momento? 🌿',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {

      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 font-sans flex flex-col items-end gap-4 pointer-events-none">

      {/* 1. ESTADO: ABIERTO (Panel Completo) */}
      {viewState === 'open' && (
        <div className="w-[calc(100vw-2rem)] sm:w-[400px] h-[75vh] sm:h-[550px] max-h-[550px] bg-white/95 backdrop-blur-sm rounded-[1.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden border border-zinc-100 animate-in fade-in slide-in-from-bottom-4 duration-300 pointer-events-auto">

          {/* Header del Widget */}
          <div className="p-4 flex items-center justify-between border-b border-zinc-50 bg-white/50">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-zinc-50 rounded-full flex items-center justify-center overflow-hidden border border-zinc-100 p-1">
                  <img
                    src="/abeja.svg"
                    alt="Assistant"
                    className="w-8 h-8 object-contain"
                  />
                </div>
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h3 className="font-bold text-zinc-800 text-base leading-tight">EBee</h3>
                <p className="text-[10px] text-zinc-400 font-medium">Asistente Agrónomo</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); setViewState('minimized'); }}
                className="p-1.5 text-zinc-400 hover:bg-zinc-100 rounded-lg transition-colors"
                title="Minimizar"
              >
                <Minus size={18} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setViewState('closed'); }}
                className="p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-400 rounded-lg transition-colors"
                title="Cerrar"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Área de Conversación */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-white/30 custom-scrollbar">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-white flex-shrink-0 flex items-center justify-center border border-zinc-100 p-0.5 shadow-sm">
                    <img
                      src="/abeja.svg"
                      alt="AI"
                      className="w-5 h-5 object-contain"
                    />
                  </div>
                )}
                <div className={`p-3.5 rounded-[1.2rem] text-[14px] leading-relaxed shadow-sm max-w-[85%] ${m.role === 'user'
                    ? 'bg-[#fef9c3] text-[#854d0e] rounded-tr-none border border-[#fef08a]'
                    : 'bg-white text-zinc-600 border border-zinc-100 rounded-tl-none'
                  }`}>
                  {m.role === 'user' ? (
                    m.content
                  ) : (
                    <div>{renderSafeFormattedText(m.content)}</div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center border border-zinc-100 shadow-sm">
                  <Loader2 size={14} className="animate-spin text-zinc-400" />
                </div>
                <div className="p-4 bg-white/80 border border-zinc-50 rounded-[1.2rem] rounded-tl-none shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-1 h-1 bg-zinc-300 rounded-full animate-bounce"></span>
                    <span className="w-1 h-1 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1 h-1 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input del Widget */}
          <div className="p-5 pt-0 bg-white/50">
            <div className="flex gap-2 mb-4 overflow-x-auto pb-1 no-scrollbar">
              {isLanding ? (
                <>
                  {currentLandingSuggestions.map(s => (
                    <button 
                      key={s.id}
                      onClick={() => {
                        handleSend(s.text);
                        // Avanzamos el índice para descartar todas las preguntas hasta la que se hizo clic
                        const clickedIndex = landingSuggestionsList.findIndex(item => item.id === s.id);
                        if (clickedIndex >= landingSuggestionIndex && clickedIndex < landingSuggestionsList.length - 1) {
                          setLandingSuggestionIndex(clickedIndex + 1);
                        }
                      }}
                      className="px-3 py-1.5 bg-white border border-[#fef08a] text-[#854d0e] rounded-full text-[11px] font-medium whitespace-nowrap hover:bg-[#fef9c3] transition-colors shadow-sm"
                    >
                      {s.label}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <button 
                    onClick={() => handleSend('¿Cómo va mi planta?')}
                    className="px-3 py-1.5 bg-white border border-[#fef08a] text-[#854d0e] rounded-full text-[11px] font-medium whitespace-nowrap hover:bg-[#fef9c3] transition-colors shadow-sm"
                  >
                    ¿Cómo va mi planta?
                  </button>
                  <button 
                    onClick={() => handleSend('Consejos de riego')}
                    className="px-3 py-1.5 bg-white border border-[#fef08a] text-[#854d0e] rounded-full text-[11px] font-medium whitespace-nowrap hover:bg-[#fef9c3] transition-colors shadow-sm"
                  >
                    Consejos de riego
                  </button>
                </>
              )}
            </div>


            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Escribe un mensaje..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                className="w-full px-5 py-3.5 bg-white border border-zinc-100 rounded-2xl text-[14px] focus:outline-none focus:border-[#fbbf10] focus:ring-2 focus:ring-[#fbbf10]/10 transition-all placeholder:text-zinc-300 shadow-sm"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-2 bg-[#fbbf10] text-white rounded-xl hover:bg-[#f2ac09] active:scale-95 disabled:opacity-30 transition-all shadow-md"
              >
                <Send size={16} fill="currentColor" />
              </button>
            </div>

            <p className="mt-3 text-[10px] text-center text-zinc-300">
              Impulsado por <span className="text-[#fbbf10] font-bold">ECultivo AI</span>
            </p>
          </div>
        </div>
      )}

      {/* 2. ESTADO: MINIMIZADO (Barra inferior) */}
      {viewState === 'minimized' && (
        <div
          onClick={() => setViewState('open')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setViewState('open')}
          className={`w-[calc(100vw-2rem)] sm:w-[300px] bg-white/95 backdrop-blur-sm border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.06)] rounded-xl p-3 flex items-center justify-between hover:bg-zinc-50 transition-all duration-300 animate-in slide-in-from-bottom-2 pointer-events-auto group cursor-pointer ${
            isScrolling ? 'opacity-30' : 'opacity-100'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-zinc-50 rounded-full flex items-center justify-center border border-zinc-100 p-1">
              <img src="/abeja.svg" alt="Bee" className="w-6 h-6 object-contain" />
            </div>
            <span className="text-sm font-bold text-zinc-700">BeeHelper — ¿Necesitas ayuda?</span>
          </div>
          <div className="flex gap-1">
            <div className="p-1 text-zinc-400 group-hover:text-[#fbbf10] transition-colors">
              <MessageSquare size={16} fill="currentColor" />
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setViewState('closed'); }}
              className="p-1 text-zinc-300 hover:text-red-400 rounded transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* 3. ESTADO: CERRADO (Launcher) */}
      {viewState === 'closed' && (
        <button
          onClick={() => setViewState('open')}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#fbbf10] text-white shadow-[0_8px_25px_rgba(251,191,16,0.3)] flex items-center justify-center transition-all duration-300 transform hover:scale-105 active:scale-95 animate-in fade-in zoom-in pointer-events-auto relative group ${
            isScrolling ? 'opacity-25 md:opacity-40' : 'opacity-100'
          }`}
        >
          <img src="/abeja.svg" alt="Bee" className="w-6 h-6 md:w-8 md:h-8 object-contain group-hover:rotate-12 transition-transform" />
          <div className="absolute -top-0.5 -right-0.5 md:-top-1 md:-right-1 w-3 h-3 md:w-4 md:h-4 bg-red-500 border-2 border-white rounded-full animate-bounce"></div>
        </button>
      )}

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
