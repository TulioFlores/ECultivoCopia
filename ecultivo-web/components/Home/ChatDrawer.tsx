"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Minus, Loader2, ImagePlus, Trash2, MessageSquare } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { csrfFetch } from '@/lib/csrf';

interface ImageAttachment {
  data: string;
  type: string;
  name: string;
  preview: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  images?: ImageAttachment[];
}

const renderSafeFormattedText = (content: string) => {
  const parts = content.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\n)/g);
  return parts.map((part, index) => {
    if (part === '\n') return <br key={index} />;
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*'))
      return <em key={index}>{part.slice(1, -1)}</em>;
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

const compressImage = (
  file: File,
  maxDim = 1024,
  quality = 0.8
): Promise<{ data: string; type: string; preview: string }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas no soportado'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const preview = canvas.toDataURL('image/jpeg', quality);
        resolve({ data: preview.split(',')[1], type: 'image/jpeg', preview });
      };
      img.onerror = () => reject(new Error('No se pudo procesar la imagen'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsDataURL(file);
  });

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChatDrawer = ({ isOpen, onClose }: ChatDrawerProps) => {
  const pathname = usePathname();
  const [isClosing, setIsClosing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingImages, setPendingImages] = useState<ImageAttachment[]>([]);
  const [initialized, setInitialized] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isLanding = pathname === '/';

  // Inicializar mensaje de bienvenida
  useEffect(() => {
    if (!initialized) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: isLanding
          ? '¡Bienvenido a ECultivo! 🌱 Soy BeeHelper. ¿Te gustaría saber cómo nuestra tecnología puede transformar tu jardín en un espacio inteligente?'
          : '¡Hola! Soy BeeHelper. ¿Cómo puedo ayudarte hoy con tus cultivos?',
        timestamp: new Date(),
      }]);
      setInitialized(true);
    }
  }, [isLanding, initialized]);

  // Scroll al fondo
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus input al abrir
  useEffect(() => {
    if (isOpen && !isClosing) {
      setTimeout(() => inputRef.current?.focus(), 400);
    }
  }, [isOpen, isClosing]);

  // Body padding transition
  useEffect(() => {
    if (isOpen) {
      document.body.style.transition = 'padding-right 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
      document.body.style.paddingRight = '400px';
    } else {
      document.body.style.transition = 'padding-right 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
      document.body.style.paddingRight = '';
    }
    return () => { document.body.style.paddingRight = ''; };
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 300);
  }, [onClose]);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const remaining = 3 - pendingImages.length;
    const toProcess = Array.from(files).slice(0, remaining);
    const processed = await Promise.all(toProcess.map((f) => compressImage(f)));
    setPendingImages(prev => [...prev, ...processed.map((p, i) => ({ ...p, name: toProcess[i].name }))]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePendingImage = (index: number) => {
    setPendingImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = typeof textOverride === 'string' ? textOverride : input;
    if ((!textToSend.trim() && pendingImages.length === 0) || isLoading) return;

    const imagesToSend = pendingImages.map(({ preview, ...rest }) => rest);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend || (imagesToSend.length > 0 ? 'Analiza esta imagen.' : ''),
      timestamp: new Date(),
      images: pendingImages.length > 0 ? [...pendingImages] : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    if (typeof textOverride !== 'string') setInput('');
    setPendingImages([]);
    setIsLoading(true);

    try {
      const response = await csrfFetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: textToSend || undefined,
          images: imagesToSend.length > 0 ? imagesToSend : undefined,
          context: { pathname },
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'Error al conectar con la IA');

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      }]);
    } catch (error: any) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: error.message || 'BeeHelper tuvo un problema. ¿Podemos intentar de nuevo? 🌿',
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const shouldRender = isOpen || isClosing;
  if (!shouldRender) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/20 z-40 transition-opacity duration-300 md:hidden ${isClosing ? 'opacity-0' : 'opacity-100'}`}
        onClick={handleClose}
      />

      {/* Drawer */}
      <aside
        className={`fixed top-0 right-0 h-screen w-full sm:w-[400px] z-50 bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isClosing ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-zinc-50 rounded-full flex items-center justify-center border border-zinc-100 p-1">
                <img src="/abeja.svg" alt="EBee" className="w-8 h-8 object-contain" />
              </div>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-800 text-base leading-tight">EBee</h3>
              <p className="text-[10px] text-zinc-400 font-medium">Asistente Agrónomo</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 rounded-lg transition-colors"
          >
            <Minus size={20} />
          </button>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {m.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-white flex-shrink-0 flex items-center justify-center border border-zinc-100 p-0.5 shadow-sm">
                  <img src="/abeja.svg" alt="AI" className="w-5 h-5 object-contain" />
                </div>
              )}
              <div className={`p-3 rounded-2xl text-sm leading-relaxed max-w-[80%] ${
                m.role === 'user'
                  ? 'bg-amber-50 text-amber-900 rounded-tr-sm border border-amber-100'
                  : 'bg-zinc-50 text-zinc-700 border border-zinc-100 rounded-tl-sm'
              }`}>
                {m.images && m.images.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {m.images.map((img, i) => (
                      <img key={i} src={img.preview} alt={img.name} className="w-16 h-16 object-cover rounded-lg border border-amber-100" />
                    ))}
                  </div>
                )}
                {m.role === 'user' ? m.content : <div>{renderSafeFormattedText(m.content)}</div>}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center border border-zinc-100 shadow-sm">
                <Loader2 size={14} className="animate-spin text-zinc-400" />
              </div>
              <div className="p-3 bg-zinc-50 border border-zinc-100 rounded-2xl rounded-tl-sm shadow-sm">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Preview imágenes */}
        {pendingImages.length > 0 && (
          <div className="px-5 pt-2 flex gap-2 overflow-x-auto flex-shrink-0">
            {pendingImages.map((img, i) => (
              <div key={i} className="relative flex-shrink-0 group">
                <img src={img.preview} alt={img.name} className="w-14 h-14 object-cover rounded-lg border border-zinc-200" />
                <button
                  onClick={() => removePendingImage(i)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="px-5 py-4 border-t border-zinc-100 bg-white flex-shrink-0">
          {/* Sugerencias */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-3 -mx-1 px-1 no-scrollbar">
            {isLanding ? (
              <>
                {['¿Cómo funciona ECultivo?', '¿Qué sensores incluye?', '¿Qué es el Cerebro Digital?', '¿Cuánto cuesta?', '¡Quiero mi Kit Pro!'].map((text, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(text)}
                    className="px-3 py-1.5 bg-amber-50 border border-amber-100 text-amber-800 rounded-full text-xs font-medium whitespace-nowrap hover:bg-amber-100 transition-colors flex-shrink-0"
                  >
                    {text}
                  </button>
                ))}
              </>
            ) : (
              <>
                {['¿Cómo va mi planta?', 'Consejos de riego'].map((text, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(text)}
                    className="px-3 py-1.5 bg-amber-50 border border-amber-100 text-amber-800 rounded-full text-xs font-medium whitespace-nowrap hover:bg-amber-100 transition-colors flex-shrink-0"
                  >
                    {text}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || pendingImages.length >= 3}
              className="p-2.5 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-colors disabled:opacity-30 flex-shrink-0"
              title="Adjuntar imagen"
            >
              <ImagePlus size={18} />
            </button>
            <input
              ref={inputRef}
              type="text"
              placeholder={pendingImages.length > 0 ? "Describe qué ver..." : "Escribe un mensaje..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              className="flex-1 px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder:text-zinc-400"
            />
            <button
              onClick={() => handleSend()}
              disabled={(!input.trim() && pendingImages.length === 0) || isLoading}
              className="p-2.5 bg-amber-400 text-white rounded-xl hover:bg-amber-500 active:scale-95 disabled:opacity-30 transition-all shadow-sm flex-shrink-0"
            >
              <Send size={16} fill="currentColor" />
            </button>
          </div>
          <p className="mt-2 text-[10px] text-center text-zinc-300">
            Impulsado por <span className="text-amber-500 font-bold">ECultivo AI</span>
          </p>
        </div>
      </aside>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
};
