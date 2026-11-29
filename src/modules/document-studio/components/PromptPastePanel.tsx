import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileUp,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  DIFFICULTY_DETAIL_LABELS,
  DocumentType,
  LESSON_MODE_LABELS,
  LessonDocumentPayload,
  ProjectSectionVisibility,
  ReadingSectionVisibility,
} from '../types/document';
import { buildAiGenerationPrompt } from '../utils/promptBuilder';
import { parseAiPasteToDocument, parseImportedJsonFile } from '../utils/documentAdapter';
import { resolveDifficultyLevel } from '../utils/docBlocks';
import { CopyActionButton } from '../../../shell/ui/CopyActionButton';

interface PromptPastePanelProps {
  documentType: DocumentType;
  accentColor?: string;
  activeDocument: LessonDocumentPayload;
  readingVisibility: ReadingSectionVisibility;
  projectVisibility: ProjectSectionVisibility;
  onApplyDocument: (updated: LessonDocumentPayload) => void;
  onOpenBodyEditor: () => void;
}

const EXTERNAL_AI_LINKS = [
  { name: 'ChatGPT 열기', url: 'https://chatgpt.com/' },
  { name: 'Gemini 열기', url: 'https://gemini.google.com/' },
  { name: 'Google AI Studio 열기', url: 'https://aistudio.google.com/' },
];

export const PromptPastePanel: React.FC<PromptPastePanelProps> = ({
  documentType,
  accentColor = '#1E3A5F',
  activeDocument,
  readingVisibility,
  projectVisibility,
  onApplyDocument,
  onOpenBodyEditor,
}) => {
  const [showPromptText, setShowPromptText] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
    warnings?: string[];
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const generatedPrompt = useMemo(
    () =>
      buildAiGenerationPrompt(
        documentType,
        activeDocument.input,
        readingVisibility,
        projectVisibility
      ),
    [documentType, activeDocument.input, readingVisibility, projectVisibility]
  );

  const diff = resolveDifficultyLevel(activeDocument.input);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setShowPromptText(true);
      setStatusMessage({
        kind: 'error',
        text: '자동 복사가 제한된 환경입니다. 아래 프롬프트 영역을 직접 전체 선택(Ctrl+A) 후 복사해 주세요.',
      });
    }
  };

  const handleOpenExternalAi = () => {
    try {
      void navigator.clipboard?.writeText(generatedPrompt).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    } catch {
      // Ignore clipboard rejection; link opens normally
    }
  };

  const handleApplyPastedAiResult = () => {
    const result = parseAiPasteToDocument(pasteText, activeDocument);
    if (!result.ok || !result.document) {
      setStatusMessage({
        kind: 'error',
        text: result.errors[0] || '결과를 변환하지 못했습니다.',
      });
      return;
    }

    onApplyDocument(result.document);
    setStatusMessage({
      kind: 'success',
      text: '새 수업 자료를 A4 문서로 구성했습니다. 오른쪽 미리보기에서 확인하고 필요하면 본문을 직접 수정하세요.',
      warnings: result.warnings,
    });
  };

  const handleExportJson = () => {
    const safeTopic = (activeDocument.input.topic || '수업자료')
      .replace(/[\\/:*?"<>|]/g, '_')
      .slice(0, 32);
    const filename = `${safeTopic}_${activeDocument.documentType === 'reading_worksheet' ? '활동지' : '실무프로젝트'}.json`;
    const blob = new Blob([JSON.stringify(activeDocument, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseImportedJsonFile(text, activeDocument);
      if (!result.ok || !result.document) {
        setStatusMessage({
          kind: 'error',
          text: result.errors[0] || 'JSON 파일을 불러오지 못했습니다.',
        });
      } else {
        onApplyDocument(result.document);
        setStatusMessage({
          kind: 'success',
          text: `"${file.name}" 파일에서 문서 내용을 불러왔습니다.`,
        });
      }
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">
          AI 프롬프트 생성 · 결과 가져오기
        </h2>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          API 비용이나 로그인 없이, 입력하신 주제·조건에 맞는 프롬프트를 복사해 ChatGPT 또는 Gemini에서 실행한 뒤 결과를 붙여넣으면 A4 문서로 자동 조판됩니다.
        </p>
      </div>

      {/* Step 1: Prompt Generation & Copy */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[#1E3A5F]">
            1단계. 입력 조건 기반 프롬프트 복사
          </h3>
          <span className="text-[11px] text-slate-500">
            {LESSON_MODE_LABELS[activeDocument.input.lessonMode]} · {DIFFICULTY_DETAIL_LABELS[diff].short}
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
          <div className="font-semibold text-slate-900 truncate">
            주제: {activeDocument.input.topic || '(수업 주제를 먼저 입력해 주세요)'}
          </div>
          <div className="text-[11px] text-slate-600">
            {activeDocument.input.department} · {activeDocument.input.grade} · {activeDocument.input.subject} · {activeDocument.input.sessions}
          </div>
        </div>

        <CopyActionButton
          copied={copied}
          label="맞춤형 AI 프롬프트 복사하기"
          copiedLabel="프롬프트 복사 완료! 아래 외부 AI에 붙여넣으세요"
          onClick={handleCopyPrompt}
          accentColor={accentColor}
        />

        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-600">
            외부 생성형 AI 열기 (새 탭에서 열리며 프롬프트도 자동 복사됩니다)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1.35fr] gap-2">
            {EXTERNAL_AI_LINKS.map((ai) => (
              <a
                key={ai.name}
                href={ai.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenExternalAi}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-colors whitespace-nowrap"
              >
                <span>{ai.name}</span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPromptText((prev) => !prev)}
          className="w-full flex items-center justify-between py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <span>생성된 프롬프트 내용 확인 (수동 복사 시 펼치기)</span>
          {showPromptText ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        {showPromptText && (
          <textarea
            readOnly
            rows={10}
            value={generatedPrompt}
            onFocus={(e) => e.target.select()}
            className="w-full p-3 text-[11px] font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-700 leading-relaxed focus:outline-none"
          />
        )}
      </section>

      {/* Step 2: Paste AI Output */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[#1E3A5F]">
            2단계. ChatGPT · Gemini 응답 붙여넣기
          </h3>
          {pasteText.trim() && (
            <button
              type="button"
              onClick={() => {
                setPasteText('');
                setStatusMessage(null);
              }}
              className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              입력 비우기
            </button>
          )}
        </div>

        <textarea
          rows={8}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder='ChatGPT나 Gemini가 생성한 ```json { ... } ``` 응답 전체를 여기에 그대로 붙여넣으세요.'
          className="w-full p-3 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
        />

        <button
          type="button"
          onClick={handleApplyPastedAiResult}
          disabled={!pasteText.trim()}
          style={pasteText.trim() ? { backgroundColor: accentColor } : undefined}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:bg-slate-300 disabled:cursor-not-allowed transition-opacity cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>붙여넣은 결과로 A4 문서 구성하기</span>
        </button>

        {statusMessage && (
          <div
            className={`p-3 rounded-lg border text-xs leading-relaxed space-y-1.5 ${
              statusMessage.kind === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-2">
              {statusMessage.kind === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            {statusMessage.warnings && statusMessage.warnings.length > 0 && (
              <ul className="list-disc pl-5 text-[11px] text-amber-800 space-y-0.5">
                {statusMessage.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            )}
            {statusMessage.kind === 'success' && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenBodyEditor}
                  className="text-[11px] font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
                >
                  본문 직접 수정 탭으로 이동해 세부 문구 다듬기 →
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Step 3: JSON Export / Import */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[#1E3A5F]">
            자료 보관 (JSON 내보내기 · 불러오기)
          </h3>
          <span className="text-[11px] text-slate-500">브라우저 자동 저장 중</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>JSON 파일 저장</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>JSON 불러오기</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </section>
    </div>
  );
};
