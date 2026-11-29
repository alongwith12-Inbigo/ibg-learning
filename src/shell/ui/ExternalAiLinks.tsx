import React from 'react';
import { ExternalLink } from 'lucide-react';
import { EXTERNAL_AI_SHORTCUTS } from '../prompt/collaborativePrompt';

interface ExternalAiLinksProps {
  onBeforeOpen?: () => void;
  disabled?: boolean;
  helperNote?: string;
}

export const ExternalAiLinks: React.FC<ExternalAiLinksProps> = ({
  onBeforeOpen,
  disabled = false,
  helperNote = '(새 탭에서 열리며 프롬프트도 자동 복사됩니다)',
}) => {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-medium text-slate-600">
        외부 생성형 AI 열기 {!disabled && helperNote}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {EXTERNAL_AI_SHORTCUTS.map((ai) =>
          disabled ? (
            <span
              key={ai.name}
              aria-disabled="true"
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-400 bg-slate-100 border border-slate-200 rounded-lg cursor-not-allowed whitespace-nowrap"
            >
              <span>{ai.name}</span>
              <ExternalLink className="w-3 h-3 text-slate-300 shrink-0" aria-hidden="true" />
            </span>
          ) : (
            <a
              key={ai.name}
              href={ai.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onBeforeOpen}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-colors whitespace-nowrap"
            >
              <span>{ai.name}</span>
              <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
            </a>
          )
        )}
      </div>
    </div>
  );
};
