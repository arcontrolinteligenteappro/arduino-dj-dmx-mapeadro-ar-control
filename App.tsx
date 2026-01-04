
import React, { useState, useRef, useEffect } from 'react';
import { 
  Zap, 
  Code2, 
  MessageSquare, 
  Music, 
  Lightbulb, 
  Cpu, 
  Send, 
  Terminal,
  Layers,
  BookOpen,
  Package,
  ExternalLink,
  Globe
} from 'lucide-react';
import { Message, ArduinoProject, DMXChannel } from './types';
import { TEMPLATES } from './constants';
import { streamArduinoResponse } from './services/geminiService';
import CodeEditor from './components/CodeEditor';
import Visualizer from './components/Visualizer';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentCode, setCurrentCode] = useState(TEMPLATES[0].code);
  const [currentManual, setCurrentManual] = useState<string>("Ready to assist with your next stage project.");
  const [currentMaterials, setCurrentMaterials] = useState<string>("List will appear here based on your request.");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'manual' | 'materials' | 'preview'>('editor');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [dmxData, setDmxData] = useState<DMXChannel[]>(
    Array.from({ length: 16 }, (_, i) => ({
      channel: i + 1,
      value: 0,
      label: `Ch ${i + 1}`
    }))
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const parseResponseParts = (text: string) => {
    // Extract Code
    const codeMatch = text.match(/\[CODE\][\s\S]*?```(?:cpp|arduino|ino)?\n([\s\S]*?)```/i) || text.match(/```(?:cpp|arduino|ino)?\n([\s\S]*?)```/i);
    if (codeMatch && codeMatch[1]) {
      setCurrentCode(codeMatch[1].trim());
    }

    // Extract Materials
    const materialsMatch = text.match(/\[MATERIALS\]([\s\S]*?)(?:\[MANUAL\]|$)/i);
    if (materialsMatch) {
      setCurrentMaterials(materialsMatch[1].trim());
    }

    // Extract Manual
    const manualMatch = text.match(/\[MANUAL\]([\s\S]*?)(?:\[MATERIALS\]|$)/i);
    if (manualMatch) {
      setCurrentManual(manualMatch[1].trim());
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      await streamArduinoResponse(input, (text) => {
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last?.role === 'assistant') {
            return [...prev.slice(0, -1), { role: 'assistant', content: text }];
          } else {
            return [...prev, { role: 'assistant', content: text }];
          }
        });
        parseResponseParts(text);
      });
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "Error: No se pudo conectar con el asistente de IA." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden text-zinc-100 bg-[#0a0a0b] selection:bg-cyan-500/30">
      {/* Header */}
      <header className="h-16 border-b border-zinc-800 bg-black flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-cyan-600 to-blue-700 p-2 rounded-lg shadow-lg">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">ARDUINO <span className="text-cyan-500 italic">DMX-PRO</span></h1>
            <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.3em]">Smart Control Interface</p>
          </div>
        </div>

        <div className="hidden md:flex flex-col items-end">
          <span className="text-[10px] font-bold text-zinc-400">DESARROLLADO POR <span className="text-cyan-400">CHRISREY91</span></span>
          <a href="https://www.arcontrolinteligente.com" target="_blank" rel="noopener noreferrer" className="text-[9px] text-zinc-600 hover:text-cyan-500 flex items-center gap-1 transition-colors">
            www.arcontrolinteligente.com <ExternalLink className="w-2 h-2" />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar - Navigation & Credits */}
        <aside className="w-72 border-r border-zinc-800 bg-[#0a0a0b] flex flex-col shrink-0">
          <div className="p-6 border-b border-zinc-800">
            <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">Plantillas Rápidas</h2>
            <div className="space-y-2">
              {TEMPLATES.map(template => (
                <button
                  key={template.id}
                  onClick={() => { setCurrentCode(template.code); setActiveTab('editor'); }}
                  className="w-full text-left p-3 rounded-xl border border-zinc-800/50 bg-zinc-900/30 hover:bg-zinc-800 transition-all group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    {template.category === 'DMX' ? <Lightbulb className="w-3 h-3 text-cyan-500" /> : <Music className="w-3 h-3 text-pink-500" />}
                    <span className="text-xs font-bold text-zinc-300 group-hover:text-white">{template.name}</span>
                  </div>
                  <p className="text-[10px] text-zinc-600 line-clamp-1 italic">{template.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 space-y-6">
            <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50">
              <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Globe className="w-3 h-3" /> ArControl Inteligente
              </h2>
              <p className="text-[11px] text-zinc-400 leading-relaxed mb-4">
                Especialistas en domótica y control inteligente para espectáculos y audio profesional.
              </p>
              <div className="space-y-2">
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="w-3/4 h-full bg-cyan-500"></div>
                </div>
                <div className="flex justify-between text-[9px] text-zinc-500 font-bold">
                  <span>SYSTEM STATUS</span>
                  <span className="text-cyan-500">OPTIMIZED</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 mt-auto border-t border-zinc-800 bg-black/40">
             <div className="text-center">
                <p className="text-[10px] text-zinc-500 mb-1">© 2025 Chrisrey91</p>
                <p className="text-[8px] text-zinc-700 tracking-tighter">Powered by Gemini-3-Pro & DMX-Simple</p>
             </div>
          </div>
        </aside>

        {/* Center - Multifunction Panel */}
        <section className="flex-1 flex flex-col bg-[#050505] overflow-hidden">
          <div className="flex items-center gap-4 px-6 h-12 bg-zinc-900/80 border-b border-zinc-800 sticky top-0 z-10">
            <button onClick={() => setActiveTab('editor')} className={`text-[10px] font-black transition-all flex items-center gap-2 border-b-2 h-full px-4 ${activeTab === 'editor' ? 'text-white border-cyan-500' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}>
              <Code2 className="w-3.5 h-3.5" /> CÓDIGO
            </button>
            <button onClick={() => setActiveTab('materials')} className={`text-[10px] font-black transition-all flex items-center gap-2 border-b-2 h-full px-4 ${activeTab === 'materials' ? 'text-white border-cyan-500' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}>
              <Package className="w-3.5 h-3.5" /> MATERIALES
            </button>
            <button onClick={() => setActiveTab('manual')} className={`text-[10px] font-black transition-all flex items-center gap-2 border-b-2 h-full px-4 ${activeTab === 'manual' ? 'text-white border-cyan-500' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}>
              <BookOpen className="w-3.5 h-3.5" /> MANUAL
            </button>
            <button onClick={() => setActiveTab('preview')} className={`text-[10px] font-black transition-all flex items-center gap-2 border-b-2 h-full px-4 ${activeTab === 'preview' ? 'text-white border-cyan-500' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}>
              <Layers className="w-3.5 h-3.5" /> UNIVERSO
            </button>
          </div>

          <div className="flex-1 p-6 overflow-hidden">
            {activeTab === 'editor' && <CodeEditor code={currentCode} />}
            {activeTab === 'materials' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 h-full overflow-y-auto">
                <h3 className="text-xl font-bold mb-6 text-cyan-500 flex items-center gap-3">
                  <Package className="w-6 h-6" /> Lista de Materiales Requeridos
                </h3>
                <div className="prose prose-invert max-w-none prose-sm text-zinc-300">
                   <div className="whitespace-pre-wrap leading-relaxed">{currentMaterials}</div>
                </div>
              </div>
            )}
            {activeTab === 'manual' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 h-full overflow-y-auto">
                <h3 className="text-xl font-bold mb-6 text-cyan-500 flex items-center gap-3">
                  <BookOpen className="w-6 h-6" /> Manual de Implementación Técnica
                </h3>
                <div className="prose prose-invert max-w-none prose-sm text-zinc-300">
                   <div className="whitespace-pre-wrap leading-relaxed">{currentManual}</div>
                </div>
              </div>
            )}
            {activeTab === 'preview' && (
              <div className="flex flex-col gap-6 h-full">
                <Visualizer channels={dmxData} />
                <div className="grid grid-cols-2 gap-6 flex-1">
                  <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                    <h4 className="text-[10px] font-black text-zinc-500 uppercase mb-4 flex items-center gap-2">
                      <Terminal className="w-3 h-3" /> Pinout de Hardware
                    </h4>
                    <div className="space-y-3 text-xs font-mono text-zinc-400">
                      {[
                        { pin: 'Pin 0 (RX)', label: 'Serial Comms / MIDI' },
                        { pin: 'Pin 1 (TX)', label: 'Serial Comms / MIDI' },
                        { pin: 'Pin 3 (PWM)', label: 'DMX DATA SIGNAL' },
                        { pin: 'GND / 5V', label: 'Common Rail' }
                      ].map((item, i) => (
                        <div key={i} className="flex justify-between border-b border-zinc-800/50 pb-2">
                          <span>{item.pin}</span>
                          <span className="text-cyan-500">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full border-2 border-cyan-500/20 flex items-center justify-center mb-4">
                      <Zap className="w-8 h-8 text-cyan-500 animate-pulse" />
                    </div>
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Signal Locked & Syncing</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Sidebar - Chat */}
        <section className="w-[420px] border-l border-zinc-800 bg-[#0a0a0b] flex flex-col shrink-0">
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-black/40">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-500" />
              <h2 className="text-sm font-bold">ASISTENTE IA</h2>
            </div>
            <span className="px-2 py-0.5 bg-zinc-800 text-[9px] font-black rounded text-zinc-400 uppercase">Automático</span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-12 space-y-4">
                 <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-xl mx-auto flex items-center justify-center">
                    <Zap className="w-6 h-6 text-cyan-500" />
                 </div>
                 <p className="text-xs text-zinc-500 max-w-[200px] mx-auto">Solicita una mejora o un nuevo sistema de luces/audio para comenzar.</p>
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-4 rounded-2xl text-[11px] leading-relaxed ${
                  msg.role === 'user' ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-bl-none'
                }`}>
                  {msg.content.includes('[CODE]') || msg.content.includes('[MATERIALS]') ? (
                    <p>Procesando sistema completo... Revisa las pestañas de CÓDIGO, MATERIALES y MANUAL.</p>
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl rounded-bl-none">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-6 border-t border-zinc-800">
            <div className="relative group">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
                placeholder="Ej: Crea un chase DMX de 4 pasos..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-4 pl-4 pr-12 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all min-h-[100px] resize-none"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-3 bottom-3 p-2 bg-cyan-600 rounded-lg hover:bg-cyan-500 transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
            <p className="mt-4 text-[9px] text-zinc-600 text-center uppercase font-bold tracking-widest">
              Desarrollado por Chrisrey91
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
