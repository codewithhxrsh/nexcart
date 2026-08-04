'use client';

import { useState, useEffect, useRef } from 'react';
import { Bot, Sparkles, X, Send, ArrowRight, CornerDownLeft, Mic, MicOff, Volume2 } from 'lucide-react';
import { MOCK_PRODUCTS } from '../data/mockData';
import { formatPrice } from '../lib/utils';
import Image from 'next/image';
import Link from 'next/link';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  recommendedProducts?: typeof MOCK_PRODUCTS;
  timestamp: string;
}

interface AiAssistantWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AiAssistantWidget({ isOpen, onClose }: AiAssistantWidgetProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: "Hello! I'm your Voice & Text AI Shopping Assistant. Speak or type your request, like: 'I need wireless headphones' or 'Show my orders'!",
      timestamp: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API if supported
    if (typeof window !== 'undefined') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
          triggerSendWithText(transcript);
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  if (!isOpen) return null;

  const toggleVoiceListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {
          console.error(e);
        }
      } else {
        alert('Web Speech API is not supported in this browser. Please type your message.');
      }
    }
  };

  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const triggerSendWithText = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userText = textToSend.trim();
    const newMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const lower = userText.toLowerCase();

      const priceMatch = lower.match(/(?:under|below|less than|max)\s*\$?(\d+)/);
      const priceCap = priceMatch ? parseInt(priceMatch[1], 10) : null;

      const wants = {
        audio: lower.includes('headphone') || lower.includes('audio') || lower.includes('sound'),
        gaming: lower.includes('keyboard') || lower.includes('typing') || lower.includes('gaming'),
        wearables: lower.includes('watch') || lower.includes('health') || lower.includes('fitness'),
      };

      const queryWords = lower.replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter((w) => w.length > 2);

      const matched = MOCK_PRODUCTS.filter((p) => {
        const haystack = `${p.title} ${p.brand} ${p.category}`.toLowerCase();
        const sharesWord = queryWords.some((w) => haystack.includes(w));
        const categoryIntent =
          (wants.audio && p.category === 'Audio & Sound') ||
          (wants.gaming && p.category === 'Computing & Gaming') ||
          (wants.wearables && p.category === 'Wearables & Fitness');
        const withinBudget = priceCap === null || (p.discountPrice || p.price) <= priceCap;
        const explicitIntent = (wants.audio || wants.gaming || wants.wearables);
        return withinBudget && ((sharesWord && queryWords.length > 0) || (explicitIntent && categoryIntent));
      });

      let replyText = '';
      let replyMsg: Message;
      if (matched.length === 0) {
        replyText = `I couldn't find any products matching "${userText}". Try asking for wireless headphones or mechanical keyboards!`;
        replyMsg = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      } else {
        replyText = `Here are ${matched.length} top products matching your request!`;
        replyMsg = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          recommendedProducts: matched,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      }

      setMessages((prev) => [...prev, replyMsg]);
      setIsTyping(false);
      speakText(replyText);
    }, 1200);
  };

  const handleSend = () => {
    triggerSendWithText(input);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] glass-panel bg-slate-950/95 border-l border-surface-border shadow-2xl flex flex-col transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-surface-border flex items-center justify-between bg-slate-900/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center shadow-md">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              NexCart AI Assistant <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
            </h3>
            <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Online • OpenAI Engine
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg glass-card text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Chat Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-brand-600 text-white rounded-br-none'
                  : 'glass-card border border-white/10 text-slate-200 rounded-bl-none'
              }`}
            >
              <p>{msg.text}</p>

              {/* Recommended Product Cards inside AI Message */}
              {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                <div className="mt-3 space-y-2">
                  {msg.recommendedProducts.map((prod) => (
                    <Link
                      key={prod.id}
                      href={`/products/${prod.id}`}
                      onClick={onClose}
                      className="group flex items-center gap-3 p-2 rounded-xl bg-slate-900/80 border border-white/5 hover:border-brand-500/40 transition"
                    >
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-800">
                        <Image src={prod.images[0]} alt={prod.title} fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-white truncate group-hover:text-brand-500 transition">
                          {prod.title}
                        </h4>
                        <div className="flex items-center justify-between mt-1 text-[11px]">
                          <span className="font-bold text-accent-cyan">
                            {formatPrice(prod.discountPrice || prod.price)}
                          </span>
                          <span className="text-amber-400">★ {prod.rating}</span>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-400 glass-card p-3 rounded-2xl w-fit">
            <Sparkles className="w-3.5 h-3.5 text-accent-cyan animate-spin" />
            <span>AI is finding products matching your intent...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-surface-border bg-slate-900/50 space-y-2">
        {isListening && (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-accent-cyan/15 border border-accent-cyan/30 text-accent-cyan text-xs font-bold animate-pulse">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent-cyan animate-ping" /> Listening to your voice...
            </span>
            <button onClick={toggleVoiceListen} className="text-[10px] uppercase font-mono tracking-wider underline">Stop</button>
          </div>
        )}

        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isListening ? "Listening..." : "Speak or type your request..."}
            className="w-full pl-3 pr-16 py-2.5 rounded-xl glass-card text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
          />

          <button
            type="button"
            onClick={toggleVoiceListen}
            title={isListening ? "Stop Listening" : "Voice AI Search"}
            className={`absolute right-9 p-1.5 rounded-lg transition ${
              isListening
                ? 'bg-rose-500 text-white animate-bounce shadow-lg shadow-rose-500/50'
                : 'text-slate-400 hover:text-accent-cyan hover:bg-white/10'
            }`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="absolute right-1.5 p-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white disabled:opacity-40 transition"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="mt-2 text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
          <span>Press</span> <kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300">Enter ↵</kbd> <span>to send</span>
        </div>
      </div>
    </div>
  );
}
