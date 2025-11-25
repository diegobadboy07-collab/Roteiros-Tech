import React, { useState, useEffect, useCallback } from 'react';
import { generateScript } from './services/geminiService';
import { GeneratedContent, ScriptData } from './types';
import { 
  CopyIcon, 
  CheckIcon, 
  HistoryIcon, 
  SparklesIcon, 
  YoutubeIcon, 
  FileTextIcon, 
  ZapIcon,
  LoaderIcon,
  LinkIcon
} from './components/Icons';

// --- Helper Components ---

const CopyButton = ({ text, className = "" }: { text: string, className?: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
        copied 
          ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
          : 'bg-tech-700/30 text-tech-300 hover:bg-tech-600/50 hover:text-white'
      } ${className}`}
      title="Copiar para área de transferência"
    >
      {copied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
      {copied ? 'Copiado!' : 'Copiar'}
    </button>
  );
};

const SectionHeader = ({ title, icon: Icon, onCopy, textToCopy }: { title: string, icon: any, onCopy?: () => void, textToCopy?: string }) => (
  <div className="flex items-center justify-between mb-4 border-b border-tech-800 pb-2">
    <div className="flex items-center gap-2 text-lg font-semibold text-tech-100">
      <Icon className="w-5 h-5 text-tech-400" />
      <h3>{title}</h3>
    </div>
    {textToCopy && <CopyButton text={textToCopy} />}
  </div>
);

const SourceLink: React.FC<{ title?: string; uri?: string }> = ({ title, uri }) => (
  <a 
    href={uri} 
    target="_blank" 
    rel="noopener noreferrer" 
    className="flex items-center gap-2 text-xs text-tech-400 hover:text-tech-200 transition-colors bg-dark-bg px-2 py-1 rounded border border-dark-border truncate max-w-full"
  >
    <LinkIcon className="w-3 h-3 flex-shrink-0" />
    <span className="truncate">{title || uri}</span>
  </a>
);

// --- Main App Component ---

function App() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentContent, setCurrentContent] = useState<GeneratedContent | null>(null);
  const [history, setHistory] = useState<GeneratedContent[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [activeTab, setActiveTab] = useState<'long' | 'short' | 'meta'>('long');

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem('script_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history on change
  useEffect(() => {
    localStorage.setItem('script_history', JSON.stringify(history));
  }, [history]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsLoading(true);
    setError(null);
    setCurrentContent(null);
    setActiveTab('long'); // Reset tab

    try {
      const { data, sources } = await generateScript(input);
      const newContent: GeneratedContent = {
        ...data,
        id: crypto.randomUUID(),
        query: input,
        timestamp: Date.now(),
        sources
      };

      setCurrentContent(newContent);
      setHistory(prev => [newContent, ...prev]);
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro ao gerar o roteiro.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromHistory = (item: GeneratedContent) => {
    setCurrentContent(item);
    setShowHistory(false);
    setActiveTab('long');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 font-sans selection:bg-tech-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-dark-bg/90 backdrop-blur-md border-b border-tech-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-tech-500 p-2 rounded-lg">
              <YoutubeIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white hidden sm:block">
              Gerador de Roteiro <span className="text-tech-400">Tech</span>
            </h1>
          </div>
          
          <button 
            onClick={() => setShowHistory(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-dark-surface hover:bg-tech-900/50 border border-dark-border hover:border-tech-700 transition-all text-sm font-medium"
          >
            <HistoryIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Histórico</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Input Section */}
        <div className="max-w-2xl mx-auto mb-12 text-center">
          <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-white to-tech-300 bg-clip-text text-transparent">
            Crie conteúdo tech viral em segundos
          </h2>
          <p className="text-gray-400 mb-8">
            Digite o nome do produto ou tema e nossa IA buscará os dados técnicos para criar roteiros completos.
          </p>

          <form onSubmit={handleGenerate} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-tech-600 to-purple-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex shadow-2xl">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ex: iPhone 15 Pro, Review Galaxy S24 Ultra..."
                className="w-full bg-dark-surface text-white p-4 pl-6 rounded-l-lg border border-dark-border focus:border-tech-500 focus:outline-none focus:ring-1 focus:ring-tech-500 transition-all placeholder-gray-500"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-tech-600 hover:bg-tech-500 text-white font-semibold py-4 px-8 rounded-r-lg transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <LoaderIcon className="w-5 h-5 animate-spin" />
                ) : (
                  <SparklesIcon className="w-5 h-5" />
                )}
                <span>Gerar</span>
              </button>
            </div>
          </form>
          
          {error && (
            <div className="mt-4 p-4 bg-red-900/20 border border-red-800 text-red-200 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        {currentContent && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
            
            {/* Navigation Tabs (Sticky on Desktop) */}
            <div className="lg:col-span-3 lg:sticky lg:top-24 h-fit space-y-2">
              <button 
                onClick={() => setActiveTab('long')}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all ${activeTab === 'long' ? 'bg-tech-600 text-white shadow-lg shadow-tech-900/50' : 'bg-dark-surface text-gray-400 hover:bg-dark-surface/80 hover:text-white'}`}
              >
                <FileTextIcon className="w-5 h-5" />
                <span className="font-medium">Roteiro Completo</span>
              </button>
              <button 
                onClick={() => setActiveTab('short')}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all ${activeTab === 'short' ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50' : 'bg-dark-surface text-gray-400 hover:bg-dark-surface/80 hover:text-white'}`}
              >
                <ZapIcon className="w-5 h-5" />
                <span className="font-medium">Shorts / Reels</span>
              </button>
              <button 
                onClick={() => setActiveTab('meta')}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all ${activeTab === 'meta' ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/50' : 'bg-dark-surface text-gray-400 hover:bg-dark-surface/80 hover:text-white'}`}
              >
                <YoutubeIcon className="w-5 h-5" />
                <span className="font-medium">SEO & Títulos</span>
              </button>
              
              {/* Sources Section */}
               {currentContent.sources && currentContent.sources.length > 0 && (
                <div className="mt-8 p-4 bg-dark-surface rounded-lg border border-dark-border">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Fontes da Pesquisa</h4>
                  <div className="flex flex-col gap-2">
                    {currentContent.sources.map((source, idx) => (
                      <SourceLink key={idx} title={source.title} uri={source.uri} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Content Display */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* Long Script */}
              {activeTab === 'long' && (
                <div className="bg-dark-surface border border-dark-border rounded-xl p-6 md:p-8 shadow-xl">
                  <SectionHeader 
                    title="Roteiro Principal (7 Min)" 
                    icon={FileTextIcon} 
                    textToCopy={currentContent.longScript} 
                  />
                  <div className="prose prose-invert prose-headings:text-tech-200 prose-p:text-gray-300 prose-strong:text-tech-400 max-w-none whitespace-pre-line leading-relaxed">
                    {currentContent.longScript}
                  </div>
                </div>
              )}

              {/* Short Script */}
              {activeTab === 'short' && (
                <div className="bg-dark-surface border border-dark-border rounded-xl p-6 md:p-8 shadow-xl">
                  <SectionHeader 
                    title="Roteiro Shorts / TikTok" 
                    icon={ZapIcon} 
                    textToCopy={currentContent.shortScript} 
                  />
                   <div className="bg-black/30 p-4 rounded-lg border-l-4 border-purple-500 mb-6">
                      <p className="text-sm text-gray-400 italic">Dica: Fale rápido, faça cortes dinâmicos e coloque legendas grandes.</p>
                   </div>
                  <div className="prose prose-invert prose-p:text-gray-300 prose-strong:text-purple-400 max-w-none whitespace-pre-line leading-relaxed">
                    {currentContent.shortScript}
                  </div>
                </div>
              )}

              {/* Metadata */}
              {activeTab === 'meta' && (
                <div className="space-y-6">
                  {/* Titles */}
                  <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-xl">
                    <SectionHeader title="10 Sugestões de Títulos Virais" icon={YoutubeIcon} />
                    <div className="grid gap-3">
                      {currentContent.titles.map((title, idx) => (
                        <div key={idx} className="group flex items-center justify-between bg-dark-bg p-3 rounded-lg border border-dark-border hover:border-tech-600 transition-colors">
                          <span className="text-gray-200 font-medium">{title}</span>
                          <CopyButton text={title} className="opacity-0 group-hover:opacity-100 focus:opacity-100" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-xl">
                    <SectionHeader title="Descrição SEO" icon={FileTextIcon} textToCopy={currentContent.description} />
                    <div className="bg-dark-bg p-4 rounded-lg border border-dark-border text-gray-300 text-sm whitespace-pre-line">
                      {currentContent.description}
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-xl">
                    <SectionHeader title="Tags do YouTube" icon={SparklesIcon} textToCopy={currentContent.tags} />
                    <div className="flex flex-wrap gap-2">
                      {currentContent.tags.split(',').map((tag, idx) => (
                        <span key={idx} className="px-3 py-1 bg-tech-900/30 border border-tech-800 text-tech-300 rounded-full text-sm">
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </main>

      {/* History Sidebar/Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowHistory(false)}></div>
          <div className="relative w-full max-w-md bg-dark-surface border-l border-dark-border h-full shadow-2xl flex flex-col animate-slide-in-right">
            <div className="p-4 border-b border-dark-border flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <HistoryIcon className="w-5 h-5 text-tech-400" />
                Histórico
              </h3>
              <button onClick={() => setShowHistory(false)} className="text-gray-400 hover:text-white p-2">
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {history.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">Nenhum roteiro gerado ainda.</div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => loadFromHistory(item)}
                    className="p-4 rounded-lg bg-dark-bg border border-dark-border hover:border-tech-600 cursor-pointer group transition-all"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-200 line-clamp-1">{item.query}</h4>
                      <button 
                        onClick={(e) => deleteHistoryItem(item.id, e)}
                        className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remover"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-xs text-gray-500">
                      {new Date(item.timestamp).toLocaleDateString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;