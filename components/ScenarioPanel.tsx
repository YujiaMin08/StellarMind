import React, { useState, useEffect } from 'react';

interface ScenarioPanelProps {
  scenario: string;
  initialData?: ScenarioData; // New prop
  onExpand: () => void;
  onFavorite: () => void;
  isExpanding: boolean;
  isFavorited: boolean;
  language: string;
}

interface ScenarioData {
  scenario_title_en: string;
  scenario_title_zh: string;
  scenario_description_en?: string;
  scenario_description_zh?: string;
  core_vocabulary: Array<{
    word: string;
    phonetic: string;
    definition_en: string;
    translation: string;
    category: string;
    example_en: string;
    example_zh: string;
    importance?: number;
  }>;
  dialogue: Array<{
    speaker: string;
    en: string;
    zh: string;
  }>;
  useful_phrases?: Array<{
    en: string;
    zh: string;
  }>;
}

const ScenarioPanel: React.FC<ScenarioPanelProps> = ({
  scenario,
  initialData,
  onExpand,
  onFavorite,
  isExpanding,
  isFavorited,
  language
}) => {
  const [scenarioData, setScenarioData] = useState<ScenarioData | null>(initialData || null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'words' | 'story' | 'chat'>('words');
  
  // Quiz State (now in Story Tab)
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  
  // Chat State
  const [chatMessages, setChatMessages] = useState<Array<{role: string; content: string}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);

  useEffect(() => {
    // If we have initialData and it matches current scenario (title match is good enough proxy, or just trust parent)
    // Actually if scenario changes, initialData might be stale if not updated by parent.
    // Parent passes specific data for this scenario.
    if (initialData) {
      setScenarioData(initialData);
    } else {
      loadScenarioData();
    }
    
    setActiveTab('words');
    setQuizQuestions([]);
    setQuizScore(0);
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
  }, [scenario, initialData]); // Depend on initialData too

  const loadScenarioData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/word/scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario })
      });
      const data = await response.json();
      
      if (data.scenario_data) {
        setScenarioData(data.scenario_data);
      } else {
        console.error('Scenario data format unexpected:', data);
      }
    } catch (error) {
      console.error('Failed to load scenario:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadQuiz = async () => {
    setQuizQuestions([
      {
        id: 1,
        question: "What did Anna order?",
        options: ["Espresso", "Latte", "Cappuccino", "Black coffee"],
        correct_index: 1,
        explanation: "Anna explicitly asked for a latte in the conversation."
      },
      {
        id: 2,
        question: "What does 'to go' mean?",
        options: ["Drink quickly", "Take away", "Go outside", "Sit down"],
        correct_index: 1,
        explanation: "'To go' means ordering food or drink for takeaway."
      },
      {
        id: 3,
        question: "Who is Tom?",
        options: ["A customer", "The manager", "The barista", "Anna's friend"],
        correct_index: 2,
        explanation: "Tom is serving the coffee, so he is the barista."
      }
    ]);
  };

  const playDialogue = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || isSendingChat) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsSendingChat(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: `You are an English learning assistant helping with the scenario: "${scenario}". Provide helpful, concise answers about vocabulary, phrases, and usage in this context.` },
            ...chatMessages,
            { role: 'user', content: userMessage }
          ]
        })
      });

      const data = await response.json();
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.response || 'Sorry, I couldn\'t generate a response.' }]);
    } catch (error) {
      console.error('Chat error:', error);
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, there was an error processing your request.' }]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleQuizOptionClick = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    setShowExplanation(true);
    if (index === quizQuestions[currentQuizIndex].correct_index) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-starlight-cyan border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-white/50">{language === 'zh' ? '探索场景中...' : 'Exploring scene...'}</p>
        </div>
      </div>
    );
  }

  if (!scenarioData) return null;

  return (
    <div className="h-full flex flex-col">
      {/* Header & Tabs */}
      <div className="mb-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-2xl font-normal text-starlight-white tracking-wide font-serif">
              {scenarioData.scenario_title_zh}
            </h3>
            <p className="text-sm text-starlight-cyan/60 mt-1">{scenarioData.scenario_title_en}</p>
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
          {(['words', 'story', 'chat'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                if (tab === 'story' && quizQuestions.length === 0) loadQuiz();
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-medium tracking-wide uppercase transition-all ${
                activeTab === tab 
                  ? 'bg-starlight-cyan/20 text-starlight-cyan shadow-lg' 
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              {tab === 'words' && (language === 'zh' ? '词汇' : 'Words')}
              {tab === 'story' && (language === 'zh' ? '对话' : 'Story')}
              {tab === 'chat' && (language === 'zh' ? '对话' : 'Chat')}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        
        {/* === WORDS TAB === */}
        {activeTab === 'words' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <p className="text-xs text-white/40 mb-4">
              {scenarioData.scenario_description_zh}
            </p>
            
            {/* Vocabulary Cards */}
            {scenarioData.core_vocabulary.map((vocab, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/8 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg text-starlight-white font-medium flex items-center gap-2">
                      {vocab.word}
                      <button 
                        onClick={() => playDialogue(vocab.word)}
                        className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center hover:border-starlight-cyan hover:text-starlight-cyan transition-all"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.414A2 2 0 006 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H6a2 2 0 00-1.414.586z" />
                        </svg>
                      </button>
                    </h4>
                    <p className="text-xs text-white/40">{vocab.phonetic}</p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded bg-starlight-cyan/10 text-starlight-cyan border border-starlight-cyan/20">
                    {vocab.category}
                  </span>
                </div>
                
                <p className="text-sm text-starlight-100/80 mb-1">{vocab.definition_en}</p>
                <p className="text-xs text-white/60 mb-3">{vocab.translation}</p>
                
                <div className="p-3 rounded-lg bg-black/20 border border-white/5">
                  <p className="text-xs text-white/70 mb-1 italic">"{vocab.example_en}"</p>
                  <p className="text-xs text-white/50">{vocab.example_zh}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* === STORY (DIALOGUE) TAB === */}
        {activeTab === 'story' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            
            {/* Video Player */}
            <div className="relative w-full rounded-xl overflow-hidden bg-black border border-white/10" style={{ paddingTop: '56.25%' }}>
              <video 
                className="absolute top-0 left-0 w-full h-full object-cover"
                controls
                poster="/api/placeholder/640/360"
              >
                <source 
                  src={scenario.toLowerCase().includes('coffee') 
                    ? '/static/demo/videos/coffee.mp4' 
                    : `/static/demo/videos/${scenario}.mp4`
                  } 
                  type="video/mp4" 
                />
                Your browser does not support video playback.
              </video>
              <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] text-starlight-cyan uppercase tracking-widest border border-white/10">
                Scenario Demo
              </div>
            </div>

            {/* Dialogue Section - Compressed */}
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm text-white/70 uppercase tracking-wider">
                {language === 'zh' ? '对话剧本' : 'Dialogue'}
              </h4>
              <button 
                onClick={() => {
                  scenarioData.dialogue.forEach((line, idx) => {
                    setTimeout(() => playDialogue(line.en), idx * 3000);
                  });
                }}
                className="w-8 h-8 rounded-full bg-starlight-cyan/10 flex items-center justify-center text-starlight-cyan hover:bg-starlight-cyan/20 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            {/* Dialogue List - Compact */}
            <div className="space-y-2">
              {scenarioData.dialogue.map((line, idx) => (
                <div key={idx} className={`p-3 rounded-lg ${
                  idx % 2 === 0 ? 'bg-starlight-cyan/5 border-l-2 border-starlight-cyan/30' : 'bg-white/5 border-l-2 border-white/10'
                }`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-starlight-cyan/70">
                      {line.speaker}
                    </span>
                    <button 
                      onClick={() => playDialogue(line.en)}
                      className="w-4 h-4 rounded-full border border-white/20 flex items-center justify-center hover:border-starlight-cyan hover:text-starlight-cyan transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-2 w-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072" />
                      </svg>
                    </button>
                  </div>
                  
                  <p className="text-xs text-white font-medium mb-0.5 leading-relaxed">
                    {line.en.split(/(\blatte\b|\bregular\b|\bto go\b|\bbarista\b)/gi).map((part, i) => 
                      /latte|regular|to go|barista/i.test(part) ? 
                        <span key={i} className="text-starlight-cyan font-bold">{part}</span> : part
                    )}
                  </p>
                  <p className="text-[10px] text-white/50">{line.zh}</p>
                </div>
              ))}
            </div>

            {/* Useful Phrases - Compact */}
            {scenarioData.useful_phrases && scenarioData.useful_phrases.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-[10px] text-white/30 mb-2 uppercase tracking-wider">
                  {language === 'zh' ? '实用表达' : 'Useful Phrases'}
                </p>
                <div className="space-y-1.5">
                  {scenarioData.useful_phrases.map((phrase, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-white/5 border border-white/10">
                      <p className="text-xs text-white font-medium">{phrase.en}</p>
                      <p className="text-[10px] text-white/50 mt-0.5">{phrase.zh}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quiz Section */}
            {quizQuestions.length > 0 && (
              <div className="mt-6 pt-4 border-t border-white/10">
                <div className="w-full bg-[#0f172a] rounded-2xl shadow-xl border border-white/10 overflow-hidden relative">
                  {/* Left Accent Bar */}
                  <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-starlight-gold"></div>
                  
                  {/* Progress Bar (Top) */}
                  <div className="absolute top-0 left-0 h-1 bg-starlight-gold/50 transition-all duration-500" style={{ width: `${((currentQuizIndex + 1) / quizQuestions.length) * 100}%` }}></div>
                  
                  <div className="p-6 pl-8">
                    {/* Question Header */}
                    <div className="mb-4">
                      <span className="text-[10px] text-starlight-gold font-bold tracking-widest uppercase mb-2 block opacity-80">
                        QUESTION {currentQuizIndex + 1} / {quizQuestions.length}
                      </span>
                      <h3 className="text-base font-medium text-white leading-relaxed">
                        {quizQuestions[currentQuizIndex].question}
                      </h3>
                    </div>

                    {/* Options List */}
                    <div className="space-y-2">
                      {quizQuestions[currentQuizIndex].options.map((option: string, idx: number) => {
                        let optionClass = "w-full text-left p-3 rounded-xl border transition-all duration-200 relative overflow-hidden group";
                        
                        // State Styles
                        if (selectedOption !== null) {
                          if (idx === quizQuestions[currentQuizIndex].correct_index) {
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
                              <span className="text-xs font-medium">{option}</span>
                              {selectedOption !== null && idx === quizQuestions[currentQuizIndex].correct_index && (
                                <div className="bg-green-500 rounded-full p-1 ml-2 flex-shrink-0">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-2 w-2 text-white" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                              {selectedOption !== null && idx === selectedOption && idx !== quizQuestions[currentQuizIndex].correct_index && (
                                <div className="bg-red-500 rounded-full p-1 ml-2 flex-shrink-0">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-2 w-2 text-white" viewBox="0 0 20 20" fill="currentColor">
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
                      <div className="mt-4 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-2">
                        <div className="bg-starlight-cyan/10 rounded-xl p-3 border border-starlight-cyan/20 mb-3">
                          <p className="text-xs font-bold text-starlight-cyan mb-1 flex items-center gap-2">
                            {selectedOption === quizQuestions[currentQuizIndex].correct_index ? '🎉 Correct!' : '💡 Insight'}
                          </p>
                          <p className="text-xs text-white/80 leading-relaxed">
                            {quizQuestions[currentQuizIndex].explanation}
                          </p>
                        </div>
                        
                        <div className="flex gap-2">
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setSelectedOption(null); 
                              setShowExplanation(false); 
                            }}
                            className="flex-1 py-2.5 rounded-xl bg-white/10 text-white text-xs font-medium hover:bg-white/20 transition-colors"
                          >
                            Retry
                          </button>
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              if (currentQuizIndex < quizQuestions.length - 1) {
                                handleNextQuestion(); 
                              } else {
                                // Reset / Finish
                                setQuizScore(0);
                                setCurrentQuizIndex(0);
                                setSelectedOption(null);
                                setShowExplanation(false);
                              }
                            }}
                            className="flex-1 py-2.5 rounded-xl bg-starlight-gold text-void-950 text-xs font-bold hover:bg-white transition-colors shadow-lg shadow-starlight-gold/20"
                          >
                            {currentQuizIndex < quizQuestions.length - 1 ? 'Next' : 'Restart'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* === CHAT TAB === */}
        {activeTab === 'chat' && (
          <div className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 custom-scrollbar pr-2">
              {chatMessages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-starlight-cyan/10 border border-starlight-cyan/20 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-starlight-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <p className="text-sm text-white/50">
                      {language === 'zh' ? '向 AI 助手提问关于此场景的任何问题' : 'Ask AI assistant anything about this scenario'}
                    </p>
                  </div>
                </div>
              ) : (
                chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-xl ${
                      msg.role === 'user' 
                        ? 'bg-starlight-cyan/20 border border-starlight-cyan/30 text-white' 
                        : 'bg-white/5 border border-white/10 text-starlight-100'
                    }`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))
              )}
              {isSendingChat && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-starlight-cyan/50 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 rounded-full bg-starlight-cyan/50 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 rounded-full bg-starlight-cyan/50 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="border-t border-white/10 pt-4">
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !isSendingChat && chatInput.trim()) {
                      handleSendChat();
                    }
                  }}
                  placeholder={language === 'zh' ? '输入你的问题...' : 'Type your question...'}
                  className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-starlight-cyan/50 focus:bg-white/8 transition-all"
                  disabled={isSendingChat}
                />
                <button 
                  onClick={handleSendChat}
                  disabled={isSendingChat || !chatInput.trim()}
                  className="px-6 py-3 rounded-xl bg-starlight-cyan/20 text-starlight-cyan border border-starlight-cyan/30 hover:bg-starlight-cyan/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                  <span className="text-sm font-medium">{language === 'zh' ? '发送' : 'Send'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expand Button */}
      {activeTab === 'words' && (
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
            {isExpanding ? (language === 'zh' ? '扩散中...' : 'Expanding...') : (language === 'zh' ? '扩散相关场景' : 'Expand Scenarios')}
          </button>
        </div>
      )}
    </div>
  );
};

export default ScenarioPanel;
