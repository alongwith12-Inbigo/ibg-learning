import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { ToolModuleDefinition } from './modules';

interface TopNavBarProps {
  activeTool: ToolModuleDefinition | null;
  onGoHome: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({ activeTool, onGoHome }) => {
  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Left: Studio Wordmark (clicks to home) */}
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-baseline gap-2.5 tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
        >
          <span className="text-[17px] font-bold text-[#1E3A5F]">수업설계 스튜디오</span>
        </button>

        {/* Right: When inside a tool, show ONLY current tool badge + "대문으로" button */}
        {activeTool && (
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <span
              className="px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap truncate max-w-[220px] sm:max-w-none"
              style={{
                color: activeTool.accentColor,
                backgroundColor: activeTool.accentSoftBg,
                borderColor: `${activeTool.accentColor}33`,
              }}
            >
              {activeTool.title}
            </span>

            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>대문으로</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
