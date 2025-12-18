import React, { useState } from 'react';
import { GalaxyMode } from '../types';

interface ExplorationUniverseProps {
  onSubmit: (input: string, mode: GalaxyMode) => void;
  language: string;
  showDialog?: boolean;
  dialogPosition?: { x: number; y: number };
  onCloseDialog?: () => void;
  currentMode: GalaxyMode;
  onModeChange: (mode: GalaxyMode) => void;
  selectedStarInfo?: { isSuggestion: boolean; id: number } | null;
}

const ExplorationUniverse: React.FC<ExplorationUniverseProps> = ({
  onSubmit,
  language,
  showDialog = false,
  dialogPosition = { x: 0, y: 0 },
  onCloseDialog,
  currentMode,
  onModeChange,
  selectedStarInfo
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);

  // Simple Suggestion Data
  const getSuggestionText = (id: number) => {
    const suggestions = {
      [GalaxyMode.WORD]: [
        'Serendipity', 'Ethereal', 'Petrichor', 'Luminous', 'Vellichor',
        'Sonder', 'Apricity', 'Ineffable', 'Hiraeth', 'Epiphany'
      ],
      [GalaxyMode.KNOWLEDGE]: [
        'Quantum Physics', 'The Renaissance', 'Photosynthesis', 'Black Holes', 'The Internet',
        'Human Brain', 'Ancient Egypt', 'Artificial Intelligence', 'Climate Change', 'Evolution'
      ],
      [GalaxyMode.LIBERAL_ARTS]: [
        'Philosophy of Mind', 'Art History', 'Critical Thinking', 'Ethics', 'Sociology',
        'World Literature', 'Political Science', 'Anthropology', 'Music Theory', 'Psychology'
      ]
    };
    
    const list = suggestions[currentMode] || suggestions[GalaxyMode.WORD];
    return list[id % list.length];
  };

  // Clear input when dialog opens (only for non-suggestions or when first opening)
  React.useEffect(() => {
    if (showDialog) {
      if (!selectedStarInfo?.isSuggestion) {
        setInput('');
      }
      // For suggestions, we keep input as is (or empty), 
      // user will see the suggestion on the card, not in the input box.
    }
  }, [showDialog, selectedStarInfo]);

  const handleVoiceInput = () => {
    setIsListening(true);
    
    // 使用浏览器 Speech Recognition API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'zh' ? 'zh-CN' : 'en-US';
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };
      
      recognition.onerror = () => {
        setIsListening(false);
      };
      
      recognition.start();
    } else {
      alert(language === 'zh' ? '浏览器不支持语音识别' : 'Speech recognition not supported');
      setIsListening(false);
    }
  };

  const handleSubmit = () => {
    if (input.trim()) {
      onSubmit(input, currentMode);
    }
  };

  const handleSuggestionSubmit = () => {
    if (selectedStarInfo) {
      const topic = getSuggestionText(selectedStarInfo.id);
      setInput(topic); // Fill input for visual feedback
      onSubmit(topic, currentMode);
      if (onCloseDialog) onCloseDialog();
    }
  };

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      {/* 底部输入栏 */}
      <div className="absolute bottom-0 left-0 right-0 p-8 flex justify-center pointer-events-none">
        <div className="text-center w-full max-w-xl animate-in fade-in duration-1000 zoom-in-95 pointer-events-auto">
          {/* 输入框 */}
          <div className="relative group mb-12">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={language === 'zh' ? '你想探索什么？' : 'What do you want to explore?'}
              className="w-full bg-transparent border-b border-white/20 text-center py-4 text-xl text-white placeholder-white/20 focus:outline-none focus:border-starlight-cyan/50 transition-colors font-light"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-px bg-starlight-cyan transition-all duration-700 group-hover:w-full group-focus-within:w-full opacity-50"></div>
          </div>

          {/* 模式切换 */}
          <div className="flex justify-center gap-8 mb-4">
            <button
              onClick={() => onModeChange(GalaxyMode.WORD)}
              className={`text-xs uppercase tracking-[0.2em] transition-all duration-500 ${
                currentMode === GalaxyMode.WORD ? 'text-starlight-cyan' : 'text-white/30 hover:text-white/60'
              }`}
            >
              {language === 'zh' ? '单词' : 'Word'}
            </button>
            <button
              onClick={() => onModeChange(GalaxyMode.KNOWLEDGE)}
              className={`text-xs uppercase tracking-[0.2em] transition-all duration-500 ${
                currentMode === GalaxyMode.KNOWLEDGE ? 'text-starlight-cyan' : 'text-white/30 hover:text-white/60'
              }`}
            >
              {language === 'zh' ? '百科' : 'Knowledge'}
            </button>
            <button
              onClick={() => onModeChange(GalaxyMode.LIBERAL_ARTS)}
              className={`text-xs uppercase tracking-[0.2em] transition-all duration-500 ${
                currentMode === GalaxyMode.LIBERAL_ARTS ? 'text-starlight-cyan' : 'text-white/30 hover:text-white/60'
              }`}
            >
              {language === 'zh' ? '通识' : 'Liberal Arts'}
            </button>
          </div>

          {/* TTS 按钮 */}
          <div className="flex justify-center items-center gap-4 mb-4">
            <button
              onClick={handleVoiceInput}
              className={`w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/40 transition-all ${
                isListening ? 'scale-110 border-starlight-cyan/50' : ''
              }`}
            >
              {isListening ? (
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-starlight-cyan rounded-full"
                      style={{
                        height: '16px',
                        animation: `waveform 1s ease-in-out ${i * 0.15}s infinite`
                      }}
                    />
                  ))}
                </div>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
            </button>
          </div>

          {/* 提交按钮 */}
          <button 
            onClick={handleSubmit}
            disabled={!input.trim()}
            className="text-xs font-mono text-white/20 hover:text-white transition-colors uppercase tracking-widest disabled:opacity-0"
          >
            {language === 'zh' ? '开始探索' : 'Begin Journey'}
          </button>
        </div>
      </div>

      {/* 浮动输入对话框 / 推荐卡片 */}
      {showDialog && (
        <div 
          className="fixed z-50 animate-in fade-in zoom-in-95 duration-300 pointer-events-auto"
          style={{
            left: `${dialogPosition.x}px`,
            top: `${dialogPosition.y}px`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div 
            className="p-6 rounded-2xl min-w-[400px]"
            style={{
              background: 'rgba(11, 16, 33, 0.95)',
              backdropFilter: 'blur(40px)',
              border: selectedStarInfo?.isSuggestion 
                ? '1px solid rgba(253, 224, 71, 0.3)' // Yellow border for suggestion
                : '1px solid rgba(186, 230, 253, 0.3)', // Blue for input
              boxShadow: selectedStarInfo?.isSuggestion
                ? '0 0 60px rgba(253, 224, 71, 0.2)'
                : '0 0 60px rgba(186, 230, 253, 0.4)'
            }}
          >
            {selectedStarInfo?.isSuggestion ? (
              // --- Suggestion Card ---
              <div className="flex flex-col gap-4 text-center">
                <h3 className="text-yellow-200/80 uppercase tracking-widest text-xs font-bold flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {language === 'zh' ? '灵感推荐' : 'Inspiration'}
                </h3>
                
                <p className="text-2xl font-light text-white my-2 font-serif italic">
                  {getSuggestionText(selectedStarInfo.id)}
                </p>
                
                <button 
                  onClick={handleSuggestionSubmit}
                  className="mt-2 w-full py-3 rounded-xl text-sm font-medium transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(253, 224, 71, 0.2), rgba(234, 179, 8, 0.2))',
                    border: '1px solid rgba(253, 224, 71, 0.4)',
                    color: '#FEF08A',
                    textShadow: '0 0 10px rgba(253, 224, 71, 0.5)'
                  }}
                >
                  {language === 'zh' ? '✨ 开始探索' : '✨ Explore Now'}
                </button>
              </div>
            ) : (
              // --- Default Input Card ---
              <>
                <p className="text-white/70 text-sm mb-4">
                  {language === 'zh' ? '你想探索什么？' : 'What do you want to explore?'}
                </p>
                <input
                  type="text"
                  autoFocus
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSubmit();
                      if (onCloseDialog) onCloseDialog();
                    } else if (e.key === 'Escape') {
                      if (onCloseDialog) onCloseDialog();
                    }
                  }}
                  className="w-full bg-transparent border-b border-white/20 py-2 text-white text-xl placeholder-white/20 focus:outline-none focus:border-starlight-cyan/50 transition-colors font-light"
                />
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes waveform {
          0%, 100% { height: 8px; }
          50% { height: 24px; }
        }
      `}</style>
    </div>
  );
};

export default ExplorationUniverse;
