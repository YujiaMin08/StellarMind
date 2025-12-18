import React, { useState, useRef } from 'react';

interface KnowledgePanelProps {
  node: {
    label: string;
    labelZh: string;
    type: string;
    description: string;
    descriptionZh: string;
  };
  animation: {
    htmlContent: string | null;
    loading: boolean;
    status: string;
  } | null;
  onExpand: () => void;
  onFavorite: () => void;
  isExpanding: boolean;
  isFavorited: boolean;
  language: string;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

const KnowledgePanel: React.FC<KnowledgePanelProps> = ({
  node,
  animation,
  onExpand,
  onFavorite,
  isExpanding,
  isFavorited,
  language
}) => {
  // Tabs
  const [activeTab, setActiveTab] = useState<'learn' | 'quiz'>('learn');

  // Learn Tab States
  const [chatMessages, setChatMessages] = useState<Array<{role: string; content: string}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [detailedExplanation, setDetailedExplanation] = useState<string>('');
  const [knowledgeImage, setKnowledgeImage] = useState<string>('');
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Demo Mode
  const [showAnimation, setShowAnimation] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const [displayedText, setDisplayedText] = useState('');

  // Quiz Tab States
  const [quizData, setQuizData] = useState<QuizQuestion[]>([]);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Initialize Learn Tab Content
  React.useEffect(() => {
    if (node) {
      // Reset Learn States
      setShowAnimation(false);
      setShowImage(false);
      setDetailedExplanation('');
      setKnowledgeImage('');
      setDisplayedText('');
      setChatMessages([]);
      
      // Reset Quiz States
      setActiveTab('learn');
      setQuizData([]);
      setQuizScore(0);
      setCurrentQuizIndex(0);
      setSelectedOption(null);
      setShowExplanation(false);
      
      // Start Loading Learn Content
      loadDetailedContent();
      
      // Demo delays
      const imageTimer = setTimeout(() => { setShowImage(true); }, 10000);
      const animationTimer = setTimeout(() => { setShowAnimation(true); }, 20000);
      
      return () => {
        clearTimeout(imageTimer);
        clearTimeout(animationTimer);
      };
    }
  }, [node.label]);

  const loadDetailedContent = async () => {
    setIsLoadingDetails(true);
    setDisplayedText('');
    
    try {
      const response = await fetch('http://localhost:8000/api/detailed-explanation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: node.label,
          context: node.description,
          language: language
        })
      });
      
      const data = await response.json();
      setDetailedExplanation(data.explanation);
      setKnowledgeImage(data.image_url);
      startTypewriter(data.explanation);
    } catch (error) {
      console.error('Failed to load details:', error);
      setDetailedExplanation(node.description);
      setDisplayedText(node.description);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const loadQuiz = async () => {
    if (quizData.length > 0) return;
    setIsQuizLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/knowledge/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: node.label, language })
      });
      const data = await response.json();
      setQuizData(data.questions || []);
    } catch (e) {
      console.error(e);
      setQuizData([]);
    } finally {
      setIsQuizLoading(false);
    }
  };

  const startTypewriter = (text: string) => {
    let index = 0;
    setDisplayedText('');
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 30);
    return () => clearInterval(timer);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMessage = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    try {
      const response = await fetch('http://localhost:8000/api/chat-about-knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: node.label,
          question: userMessage,
          language: language
        })
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, error occurred.' }]);
    }
  };

  // Quiz Interaction
  const handleQuizOptionClick = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    setShowExplanation(true);
    if (index === quizData[currentQuizIndex].correct_index) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuizIndex < quizData.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-2xl font-normal text-starlight-white tracking-wide font-serif">
              {node.label}
            </h3>
            <span className="text-xs uppercase tracking-widest text-starlight-cyan/50 mt-2 block">
              {node.type}
            </span>
          </div>
          <button
            onClick={onFavorite}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              isFavorited ? 'bg-starlight-gold/10 border-starlight-gold/40' : 'bg-white/5 border-white/10'
            } border`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isFavorited ? 'fill-starlight-gold text-starlight-gold' : 'text-white/40'}`} viewBox="0 0 24 24" fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
          {(['learn', 'quiz'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                if (tab === 'quiz') loadQuiz();
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-medium tracking-wide uppercase transition-all ${
                activeTab === tab 
                  ? 'bg-starlight-cyan/20 text-starlight-cyan shadow-lg' 
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              {tab === 'learn' && (language === 'zh' ? '学习' : 'Learn')}
              {tab === 'quiz' && (language === 'zh' ? '测验' : 'Quiz')}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
        
        {/* === LEARN TAB === */}
        {activeTab === 'learn' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* 1. Animation Player */}
            {(animation?.loading || !showAnimation) ? (
              <div className="aspect-video rounded-xl flex items-center justify-center bg-white/5 border border-white/10">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 border-4 border-starlight-cyan border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-white/50">{language === 'zh' ? '生成动画中...' : 'Generating Animation...'}</p>
                </div>
              </div>
            ) : animation?.htmlContent && showAnimation ? (
              <div className="relative w-full rounded-xl overflow-hidden group" style={{ paddingTop: '56.25%', maxHeight: '400px' }}>
                <iframe 
                  ref={iframeRef}
                  key={`animation-${animationKey}`}
                  className="absolute top-0 left-0 w-full h-full"
                  srcDoc={animation.htmlContent}
                  sandbox="allow-scripts allow-same-origin"
                  scrolling="no"
                  style={{ background: '#fff', border: 'none' }}
                />
                <div className="absolute bottom-2 left-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setAnimationKey(p => p + 1)} className="flex-1 px-3 py-2 rounded bg-black/80 text-xs text-white hover:bg-black">Replay</button>
                </div>
              </div>
            ) : null}

            {/* 2. Illustration */}
            <div>
              <p className="text-xs text-white/30 mb-2 uppercase tracking-wider">{language === 'zh' ? '知识配图' : 'Illustration'}</p>
              {isLoadingDetails || !knowledgeImage || !showImage ? (
                <div className="w-full aspect-video rounded-xl bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
                  <p className="text-xs text-white/30">{language === 'zh' ? '加载中...' : 'Loading...'}</p>
                </div>
              ) : (
                <img src={knowledgeImage} alt={node.label} className="w-full rounded-xl border border-white/10 shadow-lg" />
              )}
            </div>

            {/* 3. Detailed Explanation */}
            <div>
              <p className="text-xs text-white/30 mb-2 uppercase tracking-wider">{language === 'zh' ? '详细讲解' : 'Explanation'}</p>
              <p className="text-starlight-100/80 text-sm leading-7 font-light tracking-wide whitespace-pre-line">
                {displayedText || detailedExplanation}
              </p>
            </div>

            {/* 4. AI Chat */}
            <div className="border-t border-white/10 pt-6">
              <p className="text-xs text-white/30 mb-3 uppercase tracking-wider">{language === 'zh' ? 'AI 助手' : 'AI Assistant'}</p>
              <form onSubmit={handleChatSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={language === 'zh' ? '提问...' : 'Ask...'}
                  className="flex-1 bg-transparent border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-starlight-cyan/50 focus:outline-none"
                />
                <button type="submit" className="px-4 py-2 rounded-lg text-xs bg-white/5 border border-white/15 text-starlight-cyan hover:text-white">Send</button>
              </form>
              {chatMessages.length > 0 && (
                <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`text-xs p-3 rounded-lg ${msg.role === 'user' ? 'bg-starlight-cyan/10 ml-4' : 'bg-white/5 mr-4'}`}>
                      {msg.content}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* === QUIZ TAB === */}
        {activeTab === 'quiz' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 h-full flex flex-col justify-center">
            {isQuizLoading ? (
              <div className="flex justify-center py-10">
                <div className="w-8 h-8 border-2 border-starlight-cyan border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : quizData.length > 0 ? (
              <div className="w-full bg-[#0f172a] rounded-2xl shadow-xl border border-white/10 overflow-hidden relative">
                {/* Left Accent Bar */}
                <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-starlight-cyan"></div>
                
                {/* Progress Bar (Top) */}
                <div className="absolute top-0 left-0 h-1 bg-starlight-cyan/50 transition-all duration-500" style={{ width: `${((currentQuizIndex + 1) / quizData.length) * 100}%` }}></div>
                
                <div className="p-8 pl-10">
                  {/* Question Header */}
                  <div className="mb-6">
                    <span className="text-xs text-starlight-cyan font-bold tracking-widest uppercase mb-2 block opacity-80">
                      QUESTION {currentQuizIndex + 1}
                    </span>
                    <h3 className="text-xl font-medium text-white leading-relaxed">
                      {quizData[currentQuizIndex].question}
                    </h3>
                  </div>

                  {/* Options List */}
                  <div className="space-y-3">
                    {quizData[currentQuizIndex].options.map((option, idx) => {
                      let optionClass = "w-full text-left p-4 rounded-xl border transition-all duration-200 relative overflow-hidden group";
                      
                      // State Styles
                      if (selectedOption !== null) {
                        if (idx === quizData[currentQuizIndex].correct_index) {
                          // Correct Answer
                          optionClass += " bg-green-500/20 border-green-500 text-white";
                        } else if (idx === selectedOption) {
                          // Wrong Selected
                          optionClass += " bg-red-500/20 border-red-500 text-white";
                        } else {
                          // Others
                          optionClass += " bg-white/5 border-white/10 opacity-40";
                        }
                      } else {
                        // Default
                        optionClass += " bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30 text-starlight-100";
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (selectedOption === null) {
                              handleQuizOptionClick(idx);
                            }
                          }}
                          disabled={selectedOption !== null}
                          className={optionClass}
                        >
                          <div className="flex items-center justify-between relative z-10">
                            <span className="text-sm font-medium">{option}</span>
                            {selectedOption !== null && idx === quizData[currentQuizIndex].correct_index && (
                              <div className="bg-green-500 rounded-full p-1 ml-2 flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                            {selectedOption !== null && idx === selectedOption && idx !== quizData[currentQuizIndex].correct_index && (
                              <div className="bg-red-500 rounded-full p-1 ml-2 flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation & Next */}
                  {showExplanation && (
                    <div className="mt-6 pt-6 border-t border-white/10 animate-in fade-in slide-in-from-top-2">
                      <div className="bg-starlight-cyan/10 rounded-xl p-4 border border-starlight-cyan/20 mb-4">
                        <p className="text-sm font-bold text-starlight-cyan mb-1 flex items-center gap-2">
                          {selectedOption === quizData[currentQuizIndex].correct_index ? '🎉 Correct!' : '💡 Insight'}
                        </p>
                        <p className="text-sm text-white/80 leading-relaxed">
                          {quizData[currentQuizIndex].explanation}
                        </p>
                      </div>
                      
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          if (currentQuizIndex < quizData.length - 1) {
                            handleNextQuestion(); 
                          } else {
                            // Reset / Finish
                            setQuizScore(0);
                            setCurrentQuizIndex(0);
                            setSelectedOption(null);
                            setShowExplanation(false);
                          }
                        }}
                        className="w-full py-3 rounded-xl bg-starlight-cyan text-void-950 font-bold hover:bg-white transition-colors shadow-lg shadow-starlight-cyan/20"
                      >
                        {currentQuizIndex < quizData.length - 1 ? 'Next Question' : 'Restart Quiz'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center text-white/50 py-10">No quiz available.</div>
            )}
          </div>
        )}
      </div>

      {/* Expand Button */}
      {activeTab === 'learn' && (
        <div className="pt-4 border-t border-white/5 mt-4">
          <button 
            onClick={onExpand}
            disabled={isExpanding}
            className="w-full py-3 px-4 rounded-xl text-xs font-mono uppercase tracking-widest text-starlight-cyan hover:text-white transition-all disabled:opacity-50"
            style={{
              background: 'rgba(186, 230, 253, 0.08)',
              border: '1px solid rgba(186, 230, 253, 0.2)'
            }}
          >
            {isExpanding ? (language === 'zh' ? '扩散中...' : 'Expanding...') : (language === 'zh' ? '扩散相关知识' : 'Expand Knowledge')}
          </button>
        </div>
      )}
    </div>
  );
};

export default KnowledgePanel;
