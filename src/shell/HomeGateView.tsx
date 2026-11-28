import React from 'react';
import { ArrowRight, BookOpen, Briefcase, Check, Compass, Globe } from 'lucide-react';
import { TOOL_MODULES, ToolIconKey, ToolModuleId } from './modules';

interface HomeGateViewProps {
  onSelectTool: (toolId: ToolModuleId) => void;
}

function renderToolIcon(icon: ToolIconKey) {
  switch (icon) {
    case 'book':
      return <BookOpen className="w-5 h-5" aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className="w-5 h-5" aria-hidden="true" />;
    case 'compass':
      return <Compass className="w-5 h-5" aria-hidden="true" />;
    case 'globe':
      return <Globe className="w-5 h-5" aria-hidden="true" />;
  }
}

export const HomeGateView: React.FC<HomeGateViewProps> = ({ onSelectTool }) => {
  return (
    <main className="max-w-[1180px] mx-auto px-6 py-12">
      {/* Home Gate Hero */}
      <section className="max-w-3xl mb-10">
        <p className="text-xs font-medium text-slate-500 mb-2.5">
          수업설계 스튜디오 · AI 기반 교수·학습 자료 설계 도구
        </p>
        <h1 className="text-3xl md:text-[34px] font-bold tracking-tight text-slate-900 leading-[1.28] text-balance mb-3.5">
          만들고 싶은 자료를 하나 선택하세요
        </h1>
        <p className="text-[15px] text-slate-600 leading-relaxed">
          네 가지 도구는 서로 독립적으로 동작합니다. 한 도구에서 입력한 내용은 다른 도구에 섞이지 않으며, 각 도구의 작업 내용은 이 브라우저에 따로 저장됩니다.
        </p>
      </section>

      {/* 2x2 Independent Tool Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {TOOL_MODULES.map((tool) => (
          <article
            key={tool.id}
            onClick={() => onSelectTool(tool.id)}
            className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors flex flex-col justify-between p-7 cursor-pointer group"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: tool.accentSoftBg, color: tool.accentColor }}
                >
                  {renderToolIcon(tool.icon)}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap">
                  <span className="font-semibold" style={{ color: tool.accentColor }}>
                    {tool.toolNumberLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{tool.audienceLabel}</span>
                  {tool.status === 'coming_soon' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-500">준비 중</span>
                    </>
                  )}
                </div>
              </div>

              <h2 className="text-xl font-bold text-slate-900 mb-2">{tool.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 min-h-[44px] mb-5">
                {tool.description}
              </p>

              <div className="border-t border-slate-100 pt-4 mb-6">
                <ul className="space-y-2 text-[13px] text-slate-700">
                  {tool.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 mt-0.5 shrink-0"
                        style={{ color: tool.accentColor }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectTool(tool.id);
              }}
              style={{ backgroundColor: tool.accentColor }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg group-hover:opacity-95 transition-opacity cursor-pointer"
            >
              <span>시작하기</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </article>
        ))}
      </section>
    </main>
  );
};
