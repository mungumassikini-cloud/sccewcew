
import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../supabase';
import { aiService } from '../services/aiService';
import { Message, UserProfile } from '../types';

interface ChatInterfaceProps {
  user: UserProfile;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user }) => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: `Système **OMNIGENIUS AI** initialisé. Bienvenue, **${user.username}**. Je suis propulsé par le moteur de Benit Madimba. Comment puis-je vous aider ?`, 
      timestamp: Date.now() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // On envoie l'historique complet pour maintenir le contexte et le raisonnement
      const result = await aiService.generateResponse([...messages, userMessage]);
      
      const aiMessage: Message = {
        role: 'assistant',
        content: result.content,
        reasoning_details: result.reasoning,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      console.error("Erreur Interface:", error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `**ERREUR SYSTÈME OMNIGENIUS :**\n\n${error.message || "Impossible de joindre le serveur OpenRouter."}\n\nVeuillez vérifier votre clé API ou réessayer.`,
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="flex h-screen w-full bg-[#030712] text-gray-100 overflow-hidden font-sans">
      {/* Sidebar Desktop */}
      <div className="hidden md:flex flex-col w-72 bg-black/40 border-r border-white/5 backdrop-blur-xl">
        <div className="p-8">
          <h1 className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-blue-400 via-indigo-400 to-purple-500">
            OMNIGENIUS
          </h1>
          <p className="text-[9px] text-indigo-500 uppercase font-bold tracking-[0.3em] mt-2">
            OPENROUTER ENGINE | 2025
          </p>
        </div>
        
        <div className="flex-1 px-4">
          <button 
            onClick={() => window.location.reload()}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-semibold"
          >
            Nouveau Chat
          </button>
        </div>

        <div className="p-6">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">{user.username}</p>
                <p className="text-[10px] text-gray-500">Benit Madimba User</p>
              </div>
            </div>
            <button onClick={handleLogout} className="w-full py-2 text-xs font-bold text-gray-400 hover:text-red-400 border border-white/5 rounded-lg transition-all">
              DÉCONNEXION
            </button>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col relative bg-gradient-to-b from-gray-950 to-black">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-12">
          <div className="max-w-4xl mx-auto space-y-8">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`flex gap-4 max-w-[90%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shadow-xl ${msg.role === 'user' ? 'bg-indigo-600' : 'bg-gray-900 border border-white/10'}`}>
                    {msg.role === 'user' ? user.username.charAt(0).toUpperCase() : 'Ω'}
                  </div>
                  <div className="space-y-3">
                    {msg.reasoning_details && (
                      <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4 text-[12px] text-blue-400/80 italic">
                        <div className="font-bold uppercase tracking-widest text-[10px] mb-2 text-blue-500">Processus de raisonnement :</div>
                        {msg.reasoning_details}
                      </div>
                    )}
                    <div className={`p-5 rounded-2xl leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600/20 border border-indigo-500/30 text-white' 
                        : 'bg-white/5 border border-white/10 text-gray-200 shadow-2xl'
                    }`}>
                      <div className="prose prose-invert prose-sm md:prose-base max-w-none whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-9 h-9 rounded-xl bg-gray-900 border border-white/10 flex items-center justify-center font-bold text-xs animate-pulse">Ω</div>
                <div className="flex gap-2 p-5 bg-white/5 border border-white/10 rounded-2xl">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Form */}
        <div className="p-6 md:p-10 bg-gradient-to-t from-black to-transparent">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSendMessage} className="relative flex items-center gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Questionnez l'intelligence OMNIGENIUS..."
                disabled={isTyping}
                className="w-full bg-gray-900/80 border border-white/10 rounded-2xl px-6 py-5 focus:outline-none focus:border-blue-500/50 transition-all text-lg shadow-2xl"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="w-16 h-16 shrink-0 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50 shadow-xl shadow-blue-600/20"
              >
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </button>
            </form>
            <div className="mt-4 flex justify-between items-center px-4">
               <p className="text-[10px] text-gray-700 uppercase font-bold tracking-widest">Site créé par Benit Madimba | 2025</p>
               <p className="text-[10px] text-blue-900 font-bold tracking-widest uppercase">OpenRouter GPT-OSS Engine</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
