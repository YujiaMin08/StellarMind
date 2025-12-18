import React from 'react';
import { SupernovaContent, MediaType } from '../types';

interface SupernovaPanelProps {
  content: SupernovaContent | null;
  onClose: () => void;
}

const SupernovaPanel: React.FC<SupernovaPanelProps> = ({ content, onClose }) => {
  if (!content) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-700">
      <div className="glass-panel rounded-none w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col relative">
        
        {/* Minimal Header */}
        <div className="p-8 pb-4 flex justify-between items-start relative">
          <div className="space-y-2">
             <h2 className="text-4xl font-light tracking-wide text-starlight-white font-serif">
              {content.title}
            </h2>
            {content.subtitle && (
              <h3 className="text-xl font-light text-starlight-200 font-sans opacity-70">
                {content.subtitle}
              </h3>
            )}
          </div>
          
          <button 
            onClick={onClose}
            className="text-white/30 hover:text-white transition-colors p-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content Body */}
        <div className="px-8 pb-10 pt-4 overflow-y-auto space-y-8">
          
          {content.loading ? (
             <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-2 h-2 bg-starlight-white rounded-full animate-ping"></div>
                <div className="font-sans text-xs text-starlight-200 uppercase tracking-widest opacity-50">
                  Synthesizing...
                </div>
             </div>
          ) : (
            <>
              {/* Text Content */}
              <div className="flex gap-6">
                 {/* Visual Anchor Line */}
                 <div className="w-px bg-gradient-to-b from-starlight-white/40 to-transparent flex-shrink-0"></div>
                 
                 <div className="prose prose-invert max-w-none">
                   <p className="text-lg font-normal leading-loose text-starlight-100 font-serif whitespace-pre-line">
                     {content.content}
                   </p>
                 </div>
              </div>

              {/* Media Content */}
              {content.mediaType === MediaType.VIDEO && content.mediaUrl && (
                <div className="mt-6 rounded-sm overflow-hidden shadow-2xl bg-black">
                  <video src={content.mediaUrl} controls autoPlay loop className="w-full opacity-90 hover:opacity-100 transition-opacity duration-1000" />
                </div>
              )}

              {content.mediaType === MediaType.IMAGE && content.mediaUrl && (
                <div className="mt-6 rounded-sm overflow-hidden shadow-2xl">
                  <img src={content.mediaUrl} alt="Generated visual" className="w-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-1000" />
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default SupernovaPanel;