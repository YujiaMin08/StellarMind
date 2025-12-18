import React from 'react';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  languageMode?: string;  // 新增：学习语言模式
  onLanguageModeChange?: (mode: string) => void;  // 新增
  onClearHistory: () => void;
}

const Settings: React.FC<SettingsProps> = ({
  isOpen,
  onClose,
  language,
  onLanguageChange,
  languageMode = 'Dual',
  onLanguageModeChange = () => {},
  onClearHistory
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Deep Space Backdrop */}
      <div 
        className="fixed inset-0 z-[110] transition-all duration-500 backdrop-blur-md"
        style={{
          background: 'rgba(5, 8, 20, 0.85)'
        }}
        onClick={onClose}
      />

      {/* Settings Modal - Deep Glass */}
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
        <div 
          className="w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-3xl animate-in fade-in zoom-in-95 duration-700"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'rgba(11, 16, 33, 0.8)',
            backdropFilter: 'blur(60px) saturate(120%)',
            WebkitBackdropFilter: 'blur(60px) saturate(120%)',
            border: '1px solid rgba(186, 230, 253, 0.08)',
            boxShadow: `
              inset 0 1px 0 rgba(255, 255, 255, 0.05),
              0 20px 60px rgba(5, 8, 20, 0.8)
            `
          }}
        >
          {/* Minimal Ambient Light */}
          <div 
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              background: `
                radial-gradient(ellipse at 30% 30%, rgba(186, 230, 253, 0.08) 0%, transparent 50%),
                radial-gradient(ellipse at 70% 70%, rgba(186, 230, 253, 0.04) 0%, transparent 50%)
              `
            }}
          />

          {/* Subtle Stardust */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-15">
            {[...Array(25)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white animate-pulse"
                style={{
                  width: Math.random() * 1.5 + 0.5 + 'px',
                  height: Math.random() * 1.5 + 0.5 + 'px',
                  top: Math.random() * 100 + '%',
                  left: Math.random() * 100 + '%',
                  opacity: Math.random() * 0.4,
                  animationDelay: Math.random() * 5 + 's',
                  animationDuration: (Math.random() * 5 + 3) + 's'
                }}
              />
            ))}
          </div>

          {/* Header */}
          <div 
            className="relative px-10 py-8 border-b"
            style={{
              borderColor: 'rgba(186, 230, 253, 0.08)',
              background: 'rgba(15, 23, 42, 0.3)'
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-extralight tracking-[0.2em] text-starlight-white/90 mb-2">
                  {language === 'zh' ? '控制中心' : 'CONTROL CENTER'}
                </h2>
                <p className="text-[10px] tracking-[0.3em] text-white/25 uppercase font-light">
                  {language === 'zh' ? '系统配置' : 'System Configuration'}
                </p>
              </div>
              
              <button 
                onClick={onClose}
                className="relative group w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-105"
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(186, 230, 253, 0.12)',
                }}
              >
                <div 
                  className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: 'radial-gradient(circle, rgba(186, 230, 253, 0.08) 0%, transparent 70%)',
                  }}
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white/40 group-hover:text-starlight-cyan/60 transition-colors relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content - Scrollable */}
          <div className="relative overflow-y-auto max-h-[calc(85vh-140px)] px-10 py-8 space-y-10 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/5">
            
            {/* User Profile Section */}
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-6 font-light">
                {language === 'zh' ? '个人信息' : 'User Profile'}
              </h3>
              <div 
                className="flex items-center gap-6 p-6 rounded-2xl"
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(186, 230, 253, 0.06)',
                }}
              >
                {/* Avatar */}
                <div className="relative">
                  <div 
                    className="absolute inset-0 rounded-full blur-lg opacity-25 animate-pulse"
                    style={{
                      background: 'linear-gradient(135deg, #BAE6FD, #A78BFA)',
                      animationDuration: '4s'
                    }}
                  />
                  <div 
                    className="relative w-20 h-20 rounded-full flex items-center justify-center text-xl font-medium"
                    style={{
                      background: 'linear-gradient(135deg, #BAE6FD 0%, #A78BFA 100%)',
                      boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.25)'
                    }}
                  >
                    <span style={{ color: '#0F172A' }}>YM</span>
                  </div>
                </div>

                <div>
                  <p className="text-starlight-white/85 text-xl font-light tracking-wide mb-1">Yohji Min</p>
                  <p className="text-white/40 text-sm tracking-wide">yohji@lingogalaxy.ai</p>
                  <p className="text-starlight-cyan/50 text-xs mt-2 tracking-wider uppercase">
                    {language === 'zh' ? '星际探索者' : 'Cosmic Explorer'}
                  </p>
                </div>
              </div>
            </div>

            {/* Subtle Divider */}
            <div className="h-px relative">
              <div className="absolute inset-0" style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(186, 230, 253, 0.2) 50%, transparent 100%)'
              }} />
              <div 
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(186, 230, 253, 0.4) 0%, transparent 70%)',
                  boxShadow: '0 0 8px rgba(186, 230, 253, 0.3)'
                }}
              />
            </div>

            {/* Language Settings */}
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-6 font-light">
                {language === 'zh' ? '界面语言' : 'Interface Language'}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { code: 'zh', label: '简体中文', flag: '🇨🇳' },
                  { code: 'en', label: 'English', flag: '🇺🇸' }
                ].map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => onLanguageChange(lang.code)}
                    className={`relative p-6 rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02]`}
                    style={{
                      background: language === lang.code 
                        ? 'rgba(186, 230, 253, 0.06)'
                        : 'rgba(255, 255, 255, 0.02)',
                      border: `1px solid ${language === lang.code ? 'rgba(186, 230, 253, 0.2)' : 'rgba(186, 230, 253, 0.06)'}`,
                      boxShadow: language === lang.code 
                        ? '0 0 20px rgba(186, 230, 253, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
                        : 'none'
                    }}
                  >
                    {language === lang.code && (
                      <div 
                        className="absolute inset-0 opacity-40"
                        style={{
                          background: 'radial-gradient(circle at top left, rgba(186, 230, 253, 0.08) 0%, transparent 70%)'
                        }}
                      />
                    )}
                    
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl opacity-80">{lang.flag}</span>
                        <span className="text-starlight-100/75 font-light tracking-wide">{lang.label}</span>
                      </div>
                      {language === lang.code && (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-starlight-cyan/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="h-px" style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(186, 230, 253, 0.2) 50%, transparent 100%)'
            }} />

            {/* Learning Mode Settings */}
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-6 font-light">
                {language === 'zh' ? '学习模式' : 'Learning Mode'}
              </h3>
              <div className="space-y-2">
                {['Dual', 'Native', 'Immersion'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => onLanguageModeChange(mode)}
                    className={`w-full p-4 rounded-2xl overflow-hidden transition-all ${
                      languageMode === mode ? 'bg-white/10 border-starlight-cyan' : ''
                    }`}
                    style={{
                      background: languageMode === mode 
                        ? 'rgba(186, 230, 253, 0.06)'
                        : 'rgba(255, 255, 255, 0.02)',
                      border: `1px solid ${languageMode === mode ? 'rgba(186, 230, 253, 0.2)' : 'rgba(186, 230, 253, 0.06)'}`
                    }}
                  >
                    <div className="relative flex items-center justify-between">
                      <div>
                        <span className="text-starlight-100/75 font-light tracking-wide">{mode}</span>
                        <p className="text-white/40 text-xs mt-1">
                          {mode === 'Dual' ? (language === 'zh' ? '双语显示' : 'Bilingual') :
                           mode === 'Native' ? (language === 'zh' ? '母语优先' : 'Native Priority') :
                           (language === 'zh' ? '沉浸模式' : 'Immersion Mode')}
                        </p>
                      </div>
                      {languageMode === mode && (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-starlight-cyan/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="h-px" style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(186, 230, 253, 0.2) 50%, transparent 100%)'
            }} />

            {/* Data Management */}
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-6 font-light">
                {language === 'zh' ? '数据管理' : 'Data Management'}
              </h3>
              <button
                onClick={() => {
                  if (window.confirm(language === 'zh' 
                    ? '⚠️ 确定要清除所有历史记录吗？\n\n此操作将永久删除您的探索记录，无法撤销。' 
                    : '⚠️ Are you sure you want to clear all history?\n\nThis will permanently delete your exploration records and cannot be undone.'
                  )) {
                    onClearHistory();
                  }
                }}
                className="relative w-full p-6 rounded-2xl overflow-hidden group transition-all duration-500 hover:scale-[1.01]"
                style={{
                  background: 'rgba(239, 68, 68, 0.05)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: 'radial-gradient(circle at center, rgba(239, 68, 68, 0.08) 0%, transparent 70%)'
                  }}
                />

                <div className="relative flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{
                      background: 'rgba(239, 68, 68, 0.08)',
                      border: '1px solid rgba(239, 68, 68, 0.2)'
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-400/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-red-400/80 font-light tracking-wide">
                      {language === 'zh' ? '清除所有历史记录' : 'Clear All History'}
                    </p>
                    <p className="text-white/30 text-xs mt-1 tracking-wide">
                      {language === 'zh' ? '永久删除所有探索记录' : 'Permanently delete all records'}
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Divider */}
            <div className="h-px" style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(186, 230, 253, 0.2) 50%, transparent 100%)'
            }} />

            {/* About Section */}
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-6 font-light">
                {language === 'zh' ? '关于' : 'About'}
              </h3>
              <div 
                className="p-8 rounded-2xl text-center"
                style={{
                  background: 'rgba(255, 255, 255, 0.015)',
                  border: '1px solid rgba(186, 230, 253, 0.06)',
                }}
              >
                {/* Icon */}
                <div 
                  className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center"
                  style={{
                    background: 'radial-gradient(circle, rgba(186, 230, 253, 0.08) 0%, transparent 70%)'
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-starlight-cyan/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>

                <h4 className="text-xl font-light tracking-wider text-starlight-white/80 mb-2">
                  {language === 'zh' ? '星想' : 'StellarMind'}
                </h4>
                <p className="text-white/40 text-sm font-light mb-4 leading-relaxed whitespace-pre-line">
                  {language === 'zh' 
                    ? '星际思维导航\n让知识像宇宙一样无限扩展' 
                    : 'Cosmic Mind Navigator\nExplore knowledge like exploring the cosmos'}
                </p>
                
                <div className="space-y-2 text-xs text-white/30 font-light">
                  <p>Version 1.0.0</p>
                  <p className="flex items-center justify-center gap-2">
                    <span>Powered by</span>
                    <span className="font-normal tracking-wide text-starlight-cyan/50">
                      Google Gemini 2.0
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes zoom-in-95 {
          from { transform: scale(0.95); }
          to { transform: scale(1); }
        }
        .animate-in {
          animation: fade-in 0.7s ease-out, zoom-in-95 0.7s ease-out;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thumb-white\\/5::-webkit-scrollbar-thumb {
          background: rgba(186, 230, 253, 0.08);
          border-radius: 2px;
        }
        .scrollbar-thumb-white\\/5::-webkit-scrollbar-thumb:hover {
          background: rgba(186, 230, 253, 0.15);
        }
      `}</style>
    </>
  );
};

export default Settings;
