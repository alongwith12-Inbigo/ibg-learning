import React from 'react';
import { MessageCircle } from 'lucide-react';
import {
  AiCreationMode,
  CollaborativeToolKind,
  DocumentOutputTargetMode,
  getCollaborativeUsageGuide,
} from '../prompt/collaborativePrompt';

interface AiUsageGuideBoxProps {
  toolKind: CollaborativeToolKind;
  creationMode: AiCreationMode;
  outputMode?: DocumentOutputTargetMode;
  accentColor: string;
  softBg?: string;
}

export const AiUsageGuideBox: React.FC<AiUsageGuideBoxProps> = ({
  toolKind,
  creationMode,
  outputMode = 'studio_json',
  accentColor,
  softBg,
}) => {
  const guide = getCollaborativeUsageGuide(toolKind, creationMode, outputMode);
  const tintBg = softBg ?? `${accentColor}0F`;

  return (
    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
        {creationMode === 'collaborative' && (
          <MessageCircle
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
        )}
        <span>{guide.title}</span>
      </div>

      <ol className="space-y-1 text-[11px] text-slate-700 leading-relaxed list-decimal pl-4">
        {guide.steps.map((step, idx) => (
          <li key={idx}>{step}</li>
        ))}
      </ol>

      {guide.encouragementNote && (
        <div
          className="p-2.5 rounded-md border text-[11px] text-slate-700 leading-relaxed"
          style={{ borderColor: `${accentColor}33`, backgroundColor: tintBg }}
        >
          {guide.encouragementNote}
        </div>
      )}
    </div>
  );
};
