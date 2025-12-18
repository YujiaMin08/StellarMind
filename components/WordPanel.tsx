import React, { useState, useEffect, useRef } from 'react';

interface WordPanelProps {
  word: string;
  onExpand: () => void;
  onFavorite: () => void;
  isExpanding: boolean;
  isFavorited: boolean;
  language: string;
}

interface WordData {
  word: string;
  phonetic_uk: string;
  phonetic_us: string;
  translations: string[];
  definitions: Array<{
    en: string;
    zh: string;
    part_of_speech: string;
  }>;
  examples: Array<{
    en: string;
    zh: string;
  }>;
  etymology?: {
    root: string;
    meaning?: string;
    explanation: string;
    cognates?: string[];
  };
  usage_tips?: string;
  related_words: Array<{
    word: string;
    relation: string;
    translation: string;
  }>;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

interface StoryData {
  title: string;
  title_translation: string;
  content_en: string;
  content_translation: string;
  highlight_sentence: string;
  highlight_translation: string;
  quiz?: QuizQuestion[]; // Added quiz
}

const WordPanel: React.FC<WordPanelProps> = ({
  word,
  onExpand,
  onFavorite,
  isExpanding,
  isFavorited,
  language
}) => {
  const [wordData, setWordData] = useState<WordData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [displayedDefinition, setDisplayedDefinition] = useState('');
  const [currentPhonetic, setCurrentPhonetic] = useState<'uk' | 'us'>('us');
  
  // Tabs: Learn, Context (Story+Quiz), Chat
  const [activeTab, setActiveTab] = useState<'learn' | 'context' | 'chat'>('learn');

  // Story & Quiz State (Unified)
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  const [isStoryLoading, setIsStoryLoading] = useState(false);
  
  // Quiz State
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  
  // Media
  const [wordImage, setWordImage] = useState<string>('');
  const [wordVideo, setWordVideo] = useState<string>('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  
  // AI Chat
  const [chatMessages, setChatMessages] = useState<Array<{role: string; content: string}>>([]);
  const [chatInput, setChatInput] = useState('');

  // Caching for performance
  const wordDataCache = useRef<Map<string, WordData>>(new Map());
  const storyDataCache = useRef<Map<string, StoryData>>(new Map());

  // 加载单词数据
  useEffect(() => {
    // Check cache first
    if (wordDataCache.current.has(word)) {
      const cached = wordDataCache.current.get(word)!;
      setWordData(cached);
      if (cached.definitions && cached.definitions.length > 0) {
        startTypewriter(cached.definitions[0].zh);
      }
      setIsLoading(false); // Important: bypass loading
    } else {
      loadWordData();
    }

    // Check story cache if switching back
    if (storyDataCache.current.has(word)) {
      setStoryData(storyDataCache.current.get(word)!);
    } else {
      setStoryData(null);
    }

    // Reset states on word change
    setActiveTab('learn');
    resetQuiz();
    setChatMessages([]);
    
    // Media delay logic
    const imageTimer = setTimeout(() => {
      if (!wordImage) loadImageFromDemo();
    }, 5000);
    const videoTimer = setTimeout(() => {
      if (!wordVideo) loadVideoFromDemo();
    }, 10000);
    
    return () => {
      clearTimeout(imageTimer);
      clearTimeout(videoTimer);
    };
  }, [word]);
  
  const resetQuiz = () => {
    setQuizScore(0);
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
  };

  const loadImageFromDemo = () => {
    const demoImageUrl = `/static/demo/images/${word}.png`;
    setWordImage(demoImageUrl);
  };
  
  const loadVideoFromDemo = () => {
    const demoVideoUrl = `/static/demo/videos/${word}.mp4`;
    setWordVideo(demoVideoUrl);
  };

  const loadWordData = async () => {
    setIsLoading(true);
    setDisplayedDefinition('');
    setWordImage('');
    setWordVideo('');

    try {
      const response = await fetch('http://localhost:8000/api/word/learn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word })
      });

      const data = await response.json();
      
      if (data.word_data) {
        setWordData(data.word_data);
        wordDataCache.current.set(word, data.word_data); // Cache for future
        if (data.word_data.definitions && data.word_data.definitions.length > 0) {
          startTypewriter(data.word_data.definitions[0].zh);
        }
        generateImage();
      }
    } catch (error) {
      console.error('Failed to load word:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStory = async () => {
    // Check cache first
    if (storyDataCache.current.has(word)) {
      setStoryData(storyDataCache.current.get(word)!);
      return;
    }

    setIsStoryLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/word/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, language })
      });
      const data = await response.json();
      setStoryData(data);
      storyDataCache.current.set(word, data); // Cache for future
      // Reset quiz when new story loads
      resetQuiz();
    } catch (e) {
      console.error(e);
      // Fallback
      setStoryData({
        title: "Story Generation Failed",
        title_translation: "故事生成失败",
        content_en: "Sorry, we couldn't generate a story at this moment.",
        content_translation: "抱歉，暂时无法生成故事。",
        highlight_sentence: "",
        highlight_translation: "",
        quiz: []
      });
    } finally {
      setIsStoryLoading(false);
    }
  };

  const startTypewriter = (text: string) => {
    let index = 0;
    setDisplayedDefinition('');
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedDefinition(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 30);
  };

  const generateImage = async () => {
    setIsGeneratingImage(true);
    try {
      const response = await fetch('http://localhost:8000/api/detailed-explanation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: word,
          context: `A visual representation of the word ${word}`,
          language: language
        })
      });
      const data = await response.json();
      setWordImage(data.image_url);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const generateVideo = async () => {
    setIsGeneratingVideo(true);
    try {
      const response = await fetch('http://localhost:8000/api/generate-animation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: `${word} - word learning`,
          language: language,
          output_format: 'html'
        })
      });
      const data = await response.json();
      if (data.html_content) {
        setWordVideo(data.html_content);
      }
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const playPronunciation = (text: string = word) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentPhonetic === 'uk' ? 'en-GB' : 'en-US';
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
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
          topic: word,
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
    if (storyData?.quiz && index === storyData.quiz[currentQuizIndex].correct_index) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (storyData?.quiz && currentQuizIndex < storyData.quiz.length - 1) {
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
          <p className="text-sm text-white/50">{language === 'zh' ? '探索中...' : 'Exploring...'}</p>
        </div>
      </div>
    );
  }

  if (!wordData) return null;

  return (
    <div className="h-full flex flex-col">
      {/* Header & Tabs */}
      <div className="mb-4">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-3xl font-normal text-starlight-white tracking-wide font-serif">
            {wordData.word}
          </h3>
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

        {/* Tab Navigation */}
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
          {(['learn', 'context', 'chat'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                if (tab === 'context') loadStory();
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-medium tracking-wide uppercase transition-all ${
                activeTab === tab 
                  ? 'bg-starlight-cyan/20 text-starlight-cyan shadow-lg' 
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              {tab === 'learn' && (language === 'zh' ? '学习' : 'Learn')}
              {tab === 'context' && (language === 'zh' ? '语境' : 'Context')}
              {tab === 'chat' && (language === 'zh' ? '对话' : 'Chat')}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
        
        {/* === LEARN TAB === */}
        {activeTab === 'learn' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Pronunciation */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setCurrentPhonetic('us')}
                className={`text-sm ${currentPhonetic === 'us' ? 'text-starlight-cyan' : 'text-white/40'} transition-colors`}
              >
                US: {wordData.phonetic_us}
              </button>
              <button
                onClick={() => setCurrentPhonetic('uk')}
                className={`text-sm ${currentPhonetic === 'uk' ? 'text-starlight-cyan' : 'text-white/40'} transition-colors`}
              >
                UK: {wordData.phonetic_uk}
              </button>
              <button
                onClick={() => playPronunciation()}
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center hover:border-starlight-cyan hover:text-starlight-cyan transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.414A2 2 0 006 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H6a2 2 0 00-1.414.586z" />
                </svg>
              </button>
            </div>

            {/* Definitions */}
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                {wordData.translations.map((trans, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-lg text-sm bg-starlight-cyan/10 border border-starlight-cyan/20 text-starlight-cyan/80">
                    {trans}
                  </span>
                ))}
              </div>
              <p className="text-starlight-100/80 text-sm leading-7 font-light">
                {displayedDefinition}
              </p>
            </div>

            {/* Media */}
            <div>
              {!wordImage ? (
                <div className="w-full aspect-video rounded-xl bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
                  <p className="text-xs text-white/30">{language === 'zh' ? '生成视觉记忆...' : 'Generating visual...'}</p>
                </div>
              ) : (
                <img src={wordImage} alt={word} className="w-full rounded-xl border border-white/10 shadow-lg" />
              )}
            </div>

            {/* Examples */}
            <div>
              <p className="text-xs text-white/30 mb-3 uppercase tracking-wider">{language === 'zh' ? '例句' : 'Examples'}</p>
              <div className="space-y-3">
                {wordData.examples.map((example, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-starlight-100/90 text-sm mb-1">{example.en}</p>
                    <p className="text-white/60 text-xs">{example.zh}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Etymology */}
            {wordData.etymology && (
              <div>
                <p className="text-xs text-white/30 mb-2 uppercase tracking-wider">
                  {language === 'zh' ? '词源探索' : 'Etymology Exploration'}
                </p>
                <div className="p-5 rounded-xl border border-white/10 bg-white/5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1 rounded bg-starlight-cyan/20 text-starlight-cyan text-sm font-mono">
                      {wordData.etymology.root}
                    </div>
                    {wordData.etymology.meaning && (
                      <>
                        <span className="text-white/30">→</span>
                        <span className="text-white/80 italic">{wordData.etymology.meaning}</span>
                      </>
                    )}
                  </div>
                  
                  <p className="text-white/70 text-sm leading-relaxed">
                    {wordData.etymology.explanation}
                  </p>

                  {wordData.etymology.cognates && wordData.etymology.cognates.length > 0 && (
                    <div className="pt-3 border-t border-white/10">
                      <span className="text-xs text-white/40 mr-2">Cognates:</span>
                      <div className="inline-flex flex-wrap gap-2">
                        {wordData.etymology.cognates.map((cog, idx) => (
                          <span key={idx} className="text-xs text-starlight-cyan/80 bg-starlight-cyan/10 px-2 py-0.5 rounded">
                            {cog}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* === CONTEXT TAB (STORY + QUIZ) === */}
        {activeTab === 'context' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {isStoryLoading ? (
              <div className="flex justify-center py-10">
                <div className="w-8 h-8 border-2 border-starlight-cyan border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : storyData ? (
              <>
                {/* Story Section */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-xl text-starlight-white font-serif">{storyData.title}</h4>
                      <p className="text-sm text-white/50">{storyData.title_translation}</p>
                    </div>
                    <button 
                      onClick={() => playPronunciation(storyData.content_en)}
                      className="w-10 h-10 rounded-full bg-starlight-cyan/10 flex items-center justify-center text-starlight-cyan hover:bg-starlight-cyan/20 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>

                  {/* Story Video Placeholder */}
                  <div className="w-full aspect-video rounded-xl bg-black overflow-hidden mb-6 border border-white/10 shadow-lg relative">
                     <video 
                       src={`/static/demo/videos/${word}.mp4`} 
                       controls 
                       loop
                       className="w-full h-full object-cover"
                       onError={(e) => {
                         // Fallback
                         e.currentTarget.src = '/static/demo/videos/apple.mp4'; 
                       }}
                     />
                     <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-md px-2 py-1 rounded text-[10px] text-white/70 uppercase tracking-widest border border-white/10">
                        Story Scene
                     </div>
                  </div>
                  
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 leading-relaxed space-y-4">
                    <p className="text-starlight-100 font-serif text-lg">
                      {storyData.content_en.split(new RegExp(`(${word})`, 'gi')).map((part, i) => 
                        part.toLowerCase() === word.toLowerCase() ? <span key={i} className="text-starlight-cyan font-bold">{part}</span> : part
                      )}
                    </p>
                    <div className="h-px bg-white/10 w-full my-4"></div>
                    <p className="text-white/60 text-sm">{storyData.content_translation}</p>
                  </div>

                  <div className="bg-starlight-gold/10 border border-starlight-gold/30 p-4 rounded-xl">
                    <p className="text-xs text-starlight-gold uppercase tracking-wider mb-2">Key Sentence</p>
                    <p className="text-white font-medium mb-1">{storyData.highlight_sentence}</p>
                    <p className="text-white/50 text-xs">{storyData.highlight_translation}</p>
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent w-full"></div>

                {/* Quiz Section (Modern Card Style) */}
                <div className="space-y-4">
                  {storyData.quiz && storyData.quiz.length > 0 ? (
                    <div className="w-full bg-[#0f172a] rounded-2xl shadow-xl border border-white/10 overflow-hidden relative">
                      {/* Left Accent Bar */}
                      <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-starlight-cyan"></div>
                      
                      {/* Progress Bar (Top) */}
                      <div className="absolute top-0 left-0 h-1 bg-starlight-cyan/50 transition-all duration-500" style={{ width: `${((currentQuizIndex + 1) / storyData.quiz.length) * 100}%` }}></div>
                      
                      <div className="p-8 pl-10">
                        {/* Question Header */}
                        <div className="mb-6">
                          <span className="text-xs text-starlight-cyan font-bold tracking-widest uppercase mb-2 block opacity-80">
                            QUESTION {currentQuizIndex + 1}
                          </span>
                          <h3 className="text-xl font-medium text-white leading-relaxed">
                            {storyData.quiz[currentQuizIndex].question}
                          </h3>
                        </div>

                        {/* Options List */}
                        <div className="space-y-3">
                          {storyData.quiz[currentQuizIndex].options.map((option, idx) => {
                            let optionClass = "w-full text-left p-4 rounded-xl border transition-all duration-200 relative overflow-hidden group";
                            
                            // State Styles
                            if (selectedOption !== null) {
                              if (idx === storyData.quiz![currentQuizIndex].correct_index) {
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
                                onClick={(e) => { e.stopPropagation(); handleQuizOptionClick(idx); }}
                                disabled={selectedOption !== null}
                                className={optionClass}
                              >
                                <div className="flex items-center justify-between relative z-10">
                                  <span className="text-sm font-medium">{option}</span>
                                  {selectedOption !== null && idx === storyData.quiz![currentQuizIndex].correct_index && (
                                    <div className="bg-green-500 rounded-full p-1 ml-2 flex-shrink-0">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  {selectedOption !== null && idx === selectedOption && idx !== storyData.quiz![currentQuizIndex].correct_index && (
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
                                {selectedOption === storyData.quiz![currentQuizIndex].correct_index ? '🎉 Correct!' : '💡 Insight'}
                              </p>
                              <p className="text-sm text-white/80 leading-relaxed">
                                {storyData.quiz![currentQuizIndex].explanation}
                              </p>
                            </div>
                            
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                if (currentQuizIndex < storyData.quiz!.length - 1) {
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
                              {currentQuizIndex < storyData.quiz!.length - 1 ? 'Next Question' : 'Start Over'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-white/50 py-10">Quiz data unavailable for this story.</div>
                  )}
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* === CHAT TAB (FULL SCREEN) === */}
        {activeTab === 'chat' && (
          <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Chat History */}
            <div className="flex-1 overflow-y-auto space-y-4 p-4 custom-scrollbar">
              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-white/30 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <p className="text-sm">Start a conversation about "{word}"</p>
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div 
                    className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-starlight-cyan text-void-950 rounded-br-none' 
                        : 'bg-white/10 text-white rounded-bl-none border border-white/5'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-white/10 bg-void-950/50 backdrop-blur-md">
              <form onSubmit={handleChatSubmit} className="relative">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={language === 'zh' ? '询问关于此单词的问题...' : 'Ask about this word...'}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-12 py-4 text-sm text-white placeholder-white/30 focus:outline-none focus:border-starlight-cyan/50 focus:bg-white/10 transition-all"
                />
                <button 
                  type="submit" 
                  disabled={!chatInput.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-starlight-cyan text-void-950 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        )}

      </div>

      {/* Expand Button (Bottom) - Only on Learn Tab */}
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
            {isExpanding ? (language === 'zh' ? '扩散中...' : 'Expanding...') : (language === 'zh' ? '扩散相关词汇' : 'Expand Vocabulary')}
          </button>
        </div>
      )}
    </div>
  );
};

export default WordPanel;
