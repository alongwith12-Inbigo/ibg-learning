import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FileUp,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { AiCreationModeSelector } from '../../../shell/ui/AiCreationModeSelector';
import { AiUsageGuideBox } from '../../../shell/ui/AiUsageGuideBox';
import { CopyActionButton } from '../../../shell/ui/CopyActionButton';
import { ExternalAiLinks } from '../../../shell/ui/ExternalAiLinks';
import {
  DIFFICULTY_DETAIL_LABELS,
  DocumentPromptOptions,
  DocumentType,
  LESSON_MODE_LABELS,
  LessonDocumentPayload,
  PrintableOutputMode,
  ProjectSectionVisibility,
  PromptLevel,
  ReadingSectionVisibility,
} from '../types/document';
import { resolveDifficultyLevel } from '../utils/docBlocks';
import { parseAiPasteToDocument, parseImportedJsonFile } from '../utils/documentAdapter';
import { buildAiGenerationPrompt } from '../utils/promptBuilder';

interface PromptPastePanelProps {
  documentType: DocumentType;
  accentColor?: string;
  activeDocument: LessonDocumentPayload;
  promptOptions: DocumentPromptOptions;
  readingVisibility: ReadingSectionVisibility;
  projectVisibility: ProjectSectionVisibility;
  onChangePromptOptions: (updated: DocumentPromptOptions) => void;
  onApplyDocument: (updated: LessonDocumentPayload) => void;
  onOpenBodyEditor: () => void;
}

const PROMPT_LEVEL_OPTIONS: { value: PromptLevel; label: string; desc: string }[] = [
  {
    value: 'detailed',
    label: '상세형',
    desc: '세부 활동·평가·검증 기준 포함',
  },
  {
    value: 'basic',
    label: '기본형',
    desc: '핵심 조건 위주의 간결한 설계',
  },
];

const OUTPUT_MODE_OPTIONS: { value: PrintableOutputMode; label: string; desc: string }[] = [
  {
    value: 'studio_json',
    label: '스튜디오에서 편집·인쇄 (JSON)',
    desc: 'JSON을 가져와 A4 자동 조판',
  },
  {
    value: 'direct_ai',
    label: '외부 AI에서 바로 문서 출력',
    desc: '문서 형태로 받아 HWP·워드 복사',
  },
];

export const PromptPastePanel: React.FC<PromptPastePanelProps> = ({
  documentType,
  accentColor = '#1E3A5F',
  activeDocument,
  promptOptions,
  readingVisibility,
  projectVisibility,
  onChangePromptOptions,
  onApplyDocument,
  onOpenBodyEditor,
}) => {
  const [showPromptText, setShowPromptText] = useState(true);
  const [editedPrompt, setEditedPrompt] = useState<string | null>(null);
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
        projectVisibility,
        promptOptions
      ),
    [documentType, activeDocument.input, readingVisibility, projectVisibility, promptOptions]
  );

  const activePrompt = editedPrompt ?? generatedPrompt;
  const diff = resolveDifficultyLevel(activeDocument.input);

  const updatePromptOptions = (patch: Partial<DocumentPromptOptions>) => {
    setEditedPrompt(null);
    onChangePromptOptions({
      ...promptOptions,
      ...patch,
    });
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activePrompt);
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
      void navigator.clipboard?.writeText(activePrompt).then(() => {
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
          API 비용이나 로그인 없이, 외부 생성형 AI와 수업 설계를 협의하거나 완성 자료를 만들어 A4 문서로 자동 조판합니다.
        </p>
      </div>

      {/* Step 1: Creation Options & Prompt Generation */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
            1단계. 프롬프트 설정 및 복사
          </h3>
          <span className="text-[11px] text-slate-500">
            {LESSON_MODE_LABELS[activeDocument.input.lessonMode]} · {DIFFICULTY_DETAIL_LABELS[diff].short}
          </span>
        </div>

        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-xs text-slate-700">
          <div className="font-semibold text-slate-900 truncate">
            주제: {activeDocument.input.topic || '(수업 주제를 먼저 입력해 주세요)'}
          </div>
          <div className="text-[11px] text-slate-600">
            {activeDocument.input.department} · {activeDocument.input.grade} · {activeDocument.input.subject} · {activeDocument.input.sessions}
          </div>
        </div>

        {/* Setting 1: Creation Mode (Collaborative vs Direct) */}
        <AiCreationModeSelector
          mode={promptOptions.creationMode}
          onChange={(creationMode) => updatePromptOptions({ creationMode })}
          accentColor={accentColor}
        />

        {/* Setting 2 & 3: Prompt Detail Level + Output Mode (Clearly Separated) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-slate-700">
              프롬프트 상세 수준
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {PROMPT_LEVEL_OPTIONS.map((opt) => {
                const active = promptOptions.promptLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updatePromptOptions({ promptLevel: opt.value })}
                    title={opt.desc}
                    style={active ? { color: accentColor } : undefined}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500 leading-snug">
              {PROMPT_LEVEL_OPTIONS.find((o) => o.value === promptOptions.promptLevel)?.desc}
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-slate-700">
              결과물 출력 방식
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {OUTPUT_MODE_OPTIONS.map((opt) => {
                const active = promptOptions.outputMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updatePromptOptions({ outputMode: opt.value })}
                    title={opt.desc}
                    style={active ? { color: accentColor } : undefined}
                    className={`py-1.5 px-2 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.value === 'studio_json' ? '스튜디오 조판' : '바로 문서 출력'}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500 leading-snug">
              {OUTPUT_MODE_OPTIONS.find((o) => o.value === promptOptions.outputMode)?.desc}
            </p>
          </div>
        </div>

        {/* Editable Prompt Preview */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowPromptText((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              <span>생성된 프롬프트 미리보기 · 직접 수정</span>
              {showPromptText ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            {editedPrompt !== null && (
              <button
                type="button"
                onClick={() => setEditedPrompt(null)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>기본 프롬프트로 복원</span>
              </button>
            )}
          </div>

          {showPromptText && (
            <textarea
              rows={7}
              value={activePrompt}
              onChange={(e) => setEditedPrompt(e.target.value)}
              aria-label="생성된 프롬프트 미리보기 및 수정"
              className="w-full p-3 text-[11px] font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#1E3A5F]"
            />
          )}
        </div>

        <CopyActionButton
          copied={copied}
          label={
            promptOptions.creationMode === 'collaborative'
              ? '협의형 AI 프롬프트 복사하기'
              : '바로 제작 AI 프롬프트 복사하기'
          }
          copiedLabel="프롬프트 복사 완료! 아래 외부 AI에 붙여넣으세요"
          onClick={handleCopyPrompt}
          accentColor={accentColor}
        />

        <ExternalAiLinks onBeforeOpen={handleOpenExternalAi} />

        <AiUsageGuideBox
          toolKind={documentType}
          creationMode={promptOptions.creationMode}
          outputMode={promptOptions.outputMode}
          accentColor={accentColor}
        />
      </section>

      {/* Step 2: Paste AI Output */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
            2단계. 외부 AI 최종 JSON 결과 붙여넣기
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

        {promptOptions.outputMode === 'direct_ai' && (
          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
            현재 <strong>외부 AI에서 바로 문서 출력</strong> 방식이 선택되어 있습니다. 스튜디오 A4 조판을 쓰시려면 위 출력 방식을 <strong>스튜디오 조판</strong>으로 바꾼 뒤 JSON을 생성해 붙여넣으세요.
          </div>
        )}

        <textarea
          rows={7}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder='AI와 협의 후 최종 생성된 ```json { ... } ``` 응답 전체를 여기에 그대로 붙여넣으세요.'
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
                  className="text-[11px] font-semibold hover:underline cursor-pointer"
                  style={{ color: accentColor }}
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
          <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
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
