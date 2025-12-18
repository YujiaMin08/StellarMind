import React, { useState, useEffect, useRef } from 'react';

interface LiberalArtsPanelProps {
  topic: string;
  onExpand: () => void;
  onFavorite: () => void;
  isExpanding: boolean;
  isFavorited: boolean;
  language: string;
}

interface Perspective {
  id: string;
  discipline: string;
  discipline_zh: string;
  full_analysis_en: string;
  full_analysis_zh: string;
  key_concepts: string[];
  key_concepts_zh?: string[];
  discipline_data?: any; // New structure
}

const LiberalArtsPanel: React.FC<LiberalArtsPanelProps> = ({
  topic,
  onExpand,
  onFavorite,
  isExpanding,
  isFavorited,
  language
}) => {
  const [perspectives, setPerspectives] = useState<Perspective[]>([]);
  const [sceneData, setSceneData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'visualize' | 'disciplines' | 'chat'>('visualize');
  
  // Visualize Tab
  const [animationHtml, setAnimationHtml] = useState<string | null>(null);
  const [isAnimationLoading, setIsAnimationLoading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Disciplines Tab
  const [selectedPerspective, setSelectedPerspective] = useState<Perspective | null>(null);
  const [displayedText, setDisplayedText] = useState('');
  
  // Chat Tab
  const [chatMessages, setChatMessages] = useState<Array<{role: string; content: string}>>([]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    loadPerspectives();
    loadAnimation();
    setActiveTab('visualize');
    setChatMessages([]);
  }, [topic]);

  const loadPerspectives = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/liberal-arts/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });
      
      const data = await response.json();
      
      // Handle both old and new data structures
      const perps = data.perspectives_data || [];
      setPerspectives(perps);
      setSceneData(data.scene_data); // New structure
      
      if (perps.length > 0) {
        setSelectedPerspective(perps[0]);
        startTypewriter(perps[0].analysis_zh || perps[0].descriptionZh);
      }
    } catch (error) {
      console.error('Failed to load perspectives:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAnimation = async () => {
    setIsAnimationLoading(true);
    try {
      // Reuse knowledge video API for visualization
      const response = await fetch('http://localhost:8000/api/generate-animation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: `${topic} - phenomenon explanation`,
          language: language,
          output_format: 'html'
        })
      });
      const data = await response.json();
      if (data.html_content) {
        setAnimationHtml(data.html_content);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnimationLoading(false);
    }
  };

  const startTypewriter = (text: string) => {
    if (!text) return;
    let index = 0;
    setDisplayedText('');
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 20);
    return () => clearInterval(timer);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMessage = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    
    // Context aware chat
    const context = activeTab === 'disciplines' && selectedPerspective 
      ? `Context: ${selectedPerspective.discipline_zh} perspective on ${topic}.`
      : `Context: General discussion on ${topic}.`;

    try {
      const response = await fetch('http://localhost:8000/api/chat-about-knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic,
          question: `${context} ${userMessage}`,
          language: language
        })
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, error occurred.' }]);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-starlight-cyan border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-white/50">{language === 'zh' ? '探索现象中...' : 'Analyzing Phenomenon...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-2xl font-normal text-starlight-white tracking-wide font-serif">
              {topic}
            </h3>
            {sceneData?.core_question && (
              <p className="text-xs text-starlight-cyan/80 mt-1 italic">
                "{sceneData.core_question}"
              </p>
            )}
          </div>
          <button
            onClick={onFavorite}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              isFavorited ? 'bg-starlight-gold/10 border-starlight-gold/40' : 'bg-white/5 border-white/10'
            } border`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isFavorited ? 'fill-starlight-gold text-starlight-gold' : 'text-white/40'}`} viewBox="0 0 24 24" fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
            </svg>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
          {(['visualize', 'disciplines', 'chat'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium tracking-wide uppercase transition-all ${
                activeTab === tab 
                  ? 'bg-starlight-cyan/20 text-starlight-cyan shadow-lg' 
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              {tab === 'visualize' && (language === 'zh' ? '可视化' : 'Visualize')}
              {tab === 'disciplines' && (language === 'zh' ? '学科视角' : 'Disciplines')}
              {tab === 'chat' && (language === 'zh' ? '对话' : 'Chat')}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
        
        {/* === VISUALIZE TAB === */}
        {activeTab === 'visualize' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* HTML Animation Card */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#F9F9F7] shadow-lg border border-white/5" style={{ paddingTop: '56.25%', maxHeight: '400px' }}>
              {isAnimationLoading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-starlight-cyan border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : animationHtml ? (
                <iframe 
                  ref={iframeRef}
                  className="absolute top-0 left-0 w-full h-full"
                  srcDoc={animationHtml}
                  sandbox="allow-scripts allow-same-origin"
                  scrolling="no"
                  style={{ background: 'transparent', border: 'none' }}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-black/30 text-xs">
                  Animation unavailable
                </div>
              )}
            </div>

            {/* Core Explanation */}
            {sceneData?.visual_explanation && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h4 className="text-sm text-white font-medium mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-starlight-gold" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  核心机制解析
                </h4>
                <p className="text-starlight-100/90 text-sm leading-relaxed mb-4">
                  {sceneData.visual_explanation.summary}
                </p>
                {sceneData.visual_explanation.steps && (
                  <div className="space-y-2">
                    {sceneData.visual_explanation.steps.map((step: string, i: number) => (
                      <div key={i} className="flex items-start gap-3 text-xs text-white/70">
                        <span className="bg-white/10 text-white/50 px-1.5 rounded text-[10px] mt-0.5">{i + 1}</span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* === DISCIPLINES TAB === */}
        {activeTab === 'disciplines' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Discipline Tags */}
            <div className="flex flex-wrap gap-2">
              {perspectives.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPerspective(p);
                    startTypewriter(p.analysis_zh || p.descriptionZh);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                    selectedPerspective?.id === p.id
                      ? 'bg-starlight-cyan/20 text-starlight-cyan border-starlight-cyan/30'
                      : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'
                  } border`}
                >
                  {p.discipline_zh}
                </button>
              ))}
            </div>

            {/* Selected Content */}
            {selectedPerspective && (
              <div className="bg-[#0f172a] rounded-2xl border border-white/10 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-starlight-cyan/50"></div>
                
                <h4 className="text-lg text-white font-serif mb-4 flex items-center gap-2">
                  {selectedPerspective.discipline_zh} 
                  <span className="text-xs font-sans text-white/30 uppercase tracking-wider border border-white/10 px-2 py-0.5 rounded">
                    {selectedPerspective.discipline}
                  </span>
                </h4>

                <div className="space-y-4">
                  <p className="text-starlight-100/90 text-sm leading-7 font-light">
                    {displayedText}
                  </p>

                  {/* Learning Card / Key Concepts */}
                  {selectedPerspective.discipline_data ? (
                    <div className="bg-white/5 rounded-xl p-4 border border-white/5 mt-4">
                      <p className="text-xs text-starlight-cyan font-bold uppercase tracking-wider mb-2">
                        {selectedPerspective.discipline_data.core_concept}
                      </p>
                      <p className="text-xs text-white/60 italic border-l-2 border-white/20 pl-3">
                        {selectedPerspective.discipline_data.key_formula_or_fact}
                      </p>
                    </div>
                  ) : selectedPerspective.key_concepts_zh && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {selectedPerspective.key_concepts_zh.map((concept, idx) => (
                        <span key={idx} className="text-xs text-starlight-cyan/70 bg-starlight-cyan/10 px-2 py-1 rounded border border-starlight-cyan/10">
                          {concept}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* === CHAT TAB === */}
        {activeTab === 'chat' && (
          <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex-1 overflow-y-auto space-y-4 p-4 custom-scrollbar">
              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-white/30 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <p className="text-sm">探讨关于 "{topic}" 的问题</p>
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' ? 'bg-starlight-cyan text-void-950' : 'bg-white/10 text-white'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-white/10 bg-void-950/50 backdrop-blur-md">
              <form onSubmit={handleChatSubmit} className="relative">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask anything..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-12 py-4 text-sm text-white focus:outline-none focus:border-starlight-cyan/50"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-starlight-cyan text-void-950 hover:scale-105 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        )}

      </div>

      {/* Expand Button (Only for Visualize/Disciplines) */}
      {activeTab !== 'chat' && (
        <div className="pt-4 border-t border-white/5 mt-4">
          <button 
            onClick={onExpand}
            disabled={isExpanding}
            className="w-full py-3 px-4 rounded-xl text-xs font-mono uppercase tracking-widest text-starlight-cyan hover:text-white transition-all disabled:opacity-50"
            style={{ background: 'rgba(186, 230, 253, 0.08)', border: '1px solid rgba(186, 230, 253, 0.2)' }}
          >
            {isExpanding ? 'EXPANDING...' : 'EXPAND PERSPECTIVES'}
          </button>
        </div>
      )}
    </div>
  );
};

export default LiberalArtsPanel;
