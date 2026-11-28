import React from 'react';
import { ArrowLeft, BookOpen, Briefcase, Compass, Globe } from 'lucide-react';
import { ToolIconKey, ToolModuleDefinition } from '../modules';

interface ComingSoonPanelProps {
  tool: ToolModuleDefinition;
  plannedNotes: string[];
  onGoHome: () => void;
}

function renderToolIcon(icon: ToolIconKey) {
  switch (icon) {
    case 'book':
      return <BookOpen className="w-6 h-6" aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className="w-6 h-6" aria-hidden="true" />;
    case 'compass':
      return <Compass className="w-6 h-6" aria-hidden="true" />;
    case 'globe':
      return <Globe className="w-6 h-6" aria-hidden="true" />;
  }
}

export const ComingSoonPanel: React.FC<ComingSoonPanelProps> = ({
  tool,
  plannedNotes,
  onGoHome,
}) => {
  return (
    <main className="max-w-[820px] mx-auto px-6 py-14">
      <section className="bg-white border border-slate-200 rounded-xl p-8 md:p-10 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: tool.accentSoftBg, color: tool.accentColor }}
            >
              {renderToolIcon(tool.icon)}
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                <span>{tool.toolNumberLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{tool.audienceLabel}</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{tool.title}</h1>
            </div>
          </div>

          <span
            className="px-2.5 py-1 text-xs font-semibold rounded-md border shrink-0 whitespace-nowrap"
            style={{
              color: tool.accentColor,
              backgroundColor: tool.accentSoftBg,
              borderColor: `${tool.accentColor}30`,
            }}
          >
            준비 중
          </span>
        </div>

        <p className="text-[15px] text-slate-700 leading-relaxed">{tool.description}</p>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-2.5">
          <h2 className="text-xs font-semibold text-slate-800">이 도구에서 지원할 주요 기능</h2>
          <ul className="space-y-2 text-sm text-slate-700">
            {plannedNotes.map((line, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className="font-semibold text-xs tabular-nums mt-0.5 shrink-0"
                  style={{ color: tool.accentColor }}
                >
                  0{idx + 1}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2">
          <span className="text-xs text-slate-500">
            현재 단계에서는 준비 중 안내 화면만 제공되며, 다른 도구의 작업 내용에 영향을 주지 않습니다.
          </span>
          <button
            type="button"
            onClick={onGoHome}
            style={{ backgroundColor: tool.accentColor }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>대문으로 돌아가기</span>
          </button>
        </div>
      </section>
    </main>
  );
};
