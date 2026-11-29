import React from 'react';
import { MessagesSquare, Zap } from 'lucide-react';
import {
  AI_CREATION_MODE_OPTIONS,
  AiCreationMode,
} from '../prompt/collaborativePrompt';

interface AiCreationModeSelectorProps {
  mode: AiCreationMode;
  onChange: (mode: AiCreationMode) => void;
  accentColor: string;
  softBg?: string;
}

export const AiCreationModeSelector: React.FC<AiCreationModeSelectorProps> = ({
  mode,
  onChange,
  accentColor,
  softBg,
}) => {
  const activeBg = softBg ?? `${accentColor}12`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800">AI 자료 제작 방식</span>
        <span className="text-[11px] text-slate-500">
          {mode === 'collaborative' ? '설계안 협의 후 생성' : '조건 기반 즉시 생성'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {AI_CREATION_MODE_OPTIONS.map((opt) => {
          const active = mode === opt.id;
          const Icon = opt.id === 'collaborative' ? MessagesSquare : Zap;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              aria-pressed={active}
              style={
                active
                  ? { borderColor: accentColor, backgroundColor: activeBg }
                  : undefined
              }
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'text-slate-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div
                  className="flex items-center gap-1.5 text-xs font-bold leading-snug"
                  style={active ? { color: accentColor } : undefined}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{opt.title}</span>
                </div>
                {opt.badge && (
                  <span
                    className="px-1.5 py-0.5 text-[10px] font-bold rounded"
                    style={{
                      backgroundColor: active ? accentColor : '#E2E8F0',
                      color: active ? '#FFFFFF' : '#334155',
                    }}
                  >
                    {opt.badge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                {opt.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
