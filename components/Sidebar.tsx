import React from 'react';

export interface HistoryItem {
  id: string;
  title: string;
  mode: string;
  timestamp: number;
  nodes: any[];
  links: any[];
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onNewChat: () => void;
  onLoadHistory: (item: HistoryItem) => void;
  onDeleteHistory: (id: string) => void;
  onOpenSettings: () => void;
  currentLanguage: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  history,
  onNewChat,
  onLoadHistory,
  onDeleteHistory,
  onOpenSettings,
  currentLanguage
}) => {
  return (
    <>
      {/* Minimal Backdrop */}
      <div 
        className={`fixed inset-0 z-[90] transition-all duration-500 ${
          isOpen ? 'opacity-100 backdrop-blur-sm' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: isOpen ? 'rgba(5, 8, 20, 0.6)' : 'transparent'
        }}
        onClick={onClose}
      />

      {/* Sidebar - Deep Space Glass */}
      <div 
        className={`fixed left-0 top-0 h-full w-[22rem] z-[100] transition-all duration-700 ease-out ${
          isOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
        }`}
        style={{
          background: 'rgba(11, 16, 33, 0.7)',
          backdropFilter: 'blur(40px) saturate(120%)',
          WebkitBackdropFilter: 'blur(40px) saturate(120%)',
          borderRight: '1px solid rgba(186, 230, 253, 0.06)',
          boxShadow: `
            inset -1px 0 0 rgba(186, 230, 253, 0.04),
            8px 0 32px rgba(5, 8, 20, 0.8)
          `
        }}
      >
        {/* Subtle Ambient Glow - Very Minimal */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse at 20% 20%, rgba(186, 230, 253, 0.08) 0%, transparent 50%),
              radial-gradient(ellipse at 80% 80%, rgba(186, 230, 253, 0.04) 0%, transparent 50%)
            `
          }}
        />

        {/* Minimal Stardust - Only 15 particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white animate-pulse"
              style={{
                width: Math.random() * 1.5 + 0.5 + 'px',
                height: Math.random() * 1.5 + 0.5 + 'px',
                top: Math.random() * 100 + '%',
                left: Math.random() * 100 + '%',
                opacity: Math.random() * 0.3,
                animationDelay: Math.random() * 4 + 's',
                animationDuration: (Math.random() * 4 + 3) + 's'
              }}
            />
          ))}
        </div>

        {/* Content Container */}
        <div className="relative h-full flex flex-col">
          {/* Header */}
          <div className="px-8 pt-8 pb-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-extralight tracking-[0.2em] text-starlight-white/90 mb-1">
                  {currentLanguage === 'zh' ? '星想' : 'STELLAR'}
                </h2>
                <p className="text-[10px] tracking-[0.3em] text-white/30 uppercase font-light">
                  {currentLanguage === 'zh' ? '思维导航' : 'Mind Navigator'}
                </p>
              </div>
              
              <button 
                onClick={onClose}
                className="relative group w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(186, 230, 253, 0.1)',
                }}
              >
                <div 
                  className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: 'radial-gradient(circle, rgba(186, 230, 253, 0.08) 0%, transparent 70%)',
                  }}
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white/40 group-hover:text-starlight-cyan/60 transition-colors relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* New Chat Button - Subtle */}
            <button
              onClick={() => {
                onNewChat();
                onClose();
              }}
              className="relative w-full py-3.5 px-5 rounded-2xl overflow-hidden group transition-all duration-500 hover:scale-[1.01]"
              style={{
                background: 'rgba(186, 230, 253, 0.04)',
                border: '1px solid rgba(186, 230, 253, 0.1)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.03)'
              }}
            >
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: 'radial-gradient(circle at center, rgba(186, 230, 253, 0.06) 0%, transparent 70%)',
                }}
              />
              
              <div className="relative flex items-center gap-3 justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-starlight-cyan/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm font-light tracking-wide text-starlight-white/80">
                  {currentLanguage === 'zh' ? '新建星域' : 'New Galaxy'}
                </span>
              </div>
            </button>
          </div>

          {/* Subtle Divider */}
          <div className="h-px mx-6 mb-4" style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(186, 230, 253, 0.15) 50%, transparent 100%)'
          }} />

          {/* History List */}
          <div className="flex-1 overflow-y-auto px-6 py-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/5">
            <h3 className="text-[10px] uppercase tracking-[0.25em] text-white/25 mb-4 font-light px-2">
              {currentLanguage === 'zh' ? '时空记录' : 'Timeline'}
            </h3>
            
            {history.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center" style={{
                  background: 'radial-gradient(circle, rgba(186, 230, 253, 0.06) 0%, transparent 70%)'
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white/15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <p className="text-white/15 text-xs font-light leading-relaxed whitespace-pre-line">
                  {currentLanguage === 'zh' ? 'The cosmos awaits\nBegin your first journey' : 'The cosmos awaits\nBegin your first journey'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {history.map((item, index) => (
                  <div
                    key={item.id}
                    className="group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300"
                    onClick={() => {
                      onLoadHistory(item);
                      onClose();
                    }}
                    style={{
                      background: 'rgba(255, 255, 255, 0.015)',
                      border: '1px solid rgba(186, 230, 253, 0.04)',
                    }}
                  >
                    <div 
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{
                        background: 'rgba(186, 230, 253, 0.03)',
                      }}
                    />

                    <div className="relative p-4 flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        {/* Mode Badge - Very Subtle */}
                        <div className="flex items-center gap-2 mb-2">
                          <div 
                            className="w-1 h-1 rounded-full opacity-60"
                            style={{
                              background: item.mode === 'word' 
                                ? '#BAE6FD' 
                                : item.mode === 'knowledge'
                                ? '#A78BFA'
                                : '#FCD34D',
                              boxShadow: `0 0 4px ${item.mode === 'word' ? '#BAE6FD' : item.mode === 'knowledge' ? '#A78BFA' : '#FCD34D'}`
                            }}
                          />
                          <span className="text-[9px] uppercase tracking-widest text-white/30 font-light">
                            {item.mode}
                          </span>
                        </div>

                        <p className="text-starlight-100/70 text-sm font-light truncate mb-1 group-hover:text-starlight-white/90 transition-colors">
                          {item.title}
                        </p>
                        <p className="text-white/25 text-[10px] tracking-wide">
                          {new Date(item.timestamp).toLocaleDateString(currentLanguage === 'zh' ? 'zh-CN' : 'en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteHistory(item.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110"
                        style={{
                          background: 'rgba(239, 68, 68, 0.08)',
                          border: '1px solid rgba(239, 68, 68, 0.15)'
                        }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-red-400/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="h-px mx-6 my-4" style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(186, 230, 253, 0.15) 50%, transparent 100%)'
          }} />

          {/* Footer - User Profile */}
          <div className="px-6 pb-6">
            <button
              onClick={onOpenSettings}
              className="relative w-full rounded-2xl overflow-hidden group transition-all duration-500"
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(186, 230, 253, 0.08)',
              }}
            >
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: 'rgba(186, 230, 253, 0.03)',
                }}
              />

              <div className="relative p-4 flex items-center gap-4">
                {/* Avatar - Subtle Glow */}
                <div className="relative">
                  <div 
                    className="absolute inset-0 rounded-full blur-lg opacity-30"
                    style={{
                      background: 'linear-gradient(135deg, #BAE6FD, #A78BFA)',
                    }}
                  />
                  <div 
                    className="relative w-11 h-11 rounded-full flex items-center justify-center text-sm font-medium"
                    style={{
                      background: 'linear-gradient(135deg, #BAE6FD 0%, #A78BFA 100%)',
                      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.2)'
                    }}
                  >
                    <span style={{ color: '#0F172A' }}>YM</span>
                  </div>
                </div>

                <div className="flex-1 text-left">
                  <p className="text-starlight-100/80 text-sm font-light tracking-wide">Yohji Min</p>
                  <p className="text-white/30 text-xs tracking-wide mt-0.5">
                    {currentLanguage === 'zh' ? '查看设置' : 'View Settings'}
                  </p>
                </div>

                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white/25 group-hover:text-starlight-cyan/50 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .scrollbar-thin::-webkit-scrollbar {
          width: 3px;
        }
        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thumb-white\\/5::-webkit-scrollbar-thumb {
          background: rgba(186, 230, 253, 0.06);
          border-radius: 2px;
        }
        .scrollbar-thumb-white\\/5::-webkit-scrollbar-thumb:hover {
          background: rgba(186, 230, 253, 0.12);
        }
      `}</style>
    </>
  );
};

export default Sidebar;
