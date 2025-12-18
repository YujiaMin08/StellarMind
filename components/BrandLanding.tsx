import React, { useState } from 'react';
import StarField from './StarField';

interface BrandLandingProps {
  onEnter: () => void;
  language: string;
}

const BrandLanding: React.FC<BrandLandingProps> = ({ onEnter, language }) => {
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handlePlanetClick = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      onEnter();
    }, 1200); // 动画持续 1.2 秒后进入
    // 同时也让背景的 StarField 知道要加速或扩散（如果需要的话，目前通过 CSS 动画控制 UI 消失）
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-all duration-1000 ${
      isTransitioning ? 'scale-150 opacity-0' : 'scale-100 opacity-100'
    }`}>
      {/* 使用原来的 StarField 背景 */}
      <StarField />

      {/* 品牌内容 */}
      <div className="relative z-10 text-center animate-in fade-in duration-2000">
        {/* 品牌名称 */}
        <h1 className="text-5xl md:text-7xl font-thin mb-8 text-starlight-white tracking-wider font-serif">
          {language === 'zh' ? '星想' : 'StellarMind'}
        </h1>

        {/* Slogan */}
        <p className="text-xl font-light text-white/70 mb-20 tracking-wide">
          {language === 'zh' ? '灵光一闪汇成星光' : 'Light Up Your Learning Universe'}
        </p>

        {/* 互动星光 (取代原来的星球) */}
        <div className="flex flex-col items-center">
          <button
            onClick={handlePlanetClick}
            className="relative group cursor-pointer p-10" // 增加点击区域
            disabled={isTransitioning}
          >
            <svg
              width="160"
              height="160"
              viewBox="0 0 200 200"
              className={`transition-all duration-700 ${isTransitioning ? 'scale-[5] opacity-0' : 'scale-100 opacity-100'} group-hover:scale-110`}
            >
              <defs>
                {/* 核心光晕 */}
                <radialGradient id="mainStarGlow">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="20%" stopColor="#E0F2FE" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="rgba(186, 230, 253, 0.4)" />
                  <stop offset="100%" stopColor="rgba(139, 92, 246, 0)" />
                </radialGradient>
                
                {/* 柔和滤镜 */}
                <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* 背景大光晕 - 呼吸效果 */}
              <circle
                cx="100"
                cy="100"
                r="60"
                fill="url(#mainStarGlow)"
                opacity="0.5"
                style={{ animation: 'starPulse 3s ease-in-out infinite' }}
              />

              {/* 十字星光主体 (简约大气) */}
              <g className="origin-center" style={{ animation: isTransitioning ? 'spinFast 1s linear infinite' : 'none' }}>
                {/* 垂直光束 */}
                <path
                  d="M100 20 C100 20 105 85 115 100 C105 115 100 180 100 180 C100 180 95 115 85 100 C95 85 100 20 100 20 Z"
                  fill="#FFFFFF"
                  filter="url(#softGlow)"
                  opacity="0.9"
                />
                {/* 水平光束 (稍短) */}
                <path
                  d="M20 100 C20 100 85 95 100 85 C115 95 180 100 180 100 C180 100 115 105 100 115 C85 105 20 100 20 100 Z"
                  fill="#FFFFFF"
                  filter="url(#softGlow)"
                  opacity="0.9"
                />
              </g>

              {/* 核心极亮点 */}
              <circle cx="100" cy="100" r="8" fill="#FFFFFF" filter="url(#softGlow)" />
            </svg>
          </button>

          {/* 提示文案 - 修改后的 */}
          <p className="mt-8 text-xs font-light text-white/40 group-hover:text-white/80 transition-colors tracking-[0.2em] uppercase">
            {language === 'zh' ? '点击星光 开启旅程' : 'Click the Starlight to Begin'}
          </p>
        </div>
      </div>

      {/* CSS 动画 */}
      <style>{`
        @keyframes starPulse {
          0%, 100% { opacity: 0.4; transform: scale(0.95); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
        @keyframes spinFast {
          from { transform: rotate(0deg) scale(1); }
          to { transform: rotate(180deg) scale(3); }
        }
      `}</style>
    </div>
  );
};

export default BrandLanding;
