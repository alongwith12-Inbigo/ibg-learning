import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ClipboardCopy,
  ExternalLink,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CopyActionButton } from '../../shell/ui/CopyActionButton';
import { parseQuestOnAiResult } from './parser';
import { buildQuestOnPrompt } from './promptBuilder';
import {
  QuestOnAiPromptOptions,
  QuestOnLesson,
  QuestOnMaterialComposition,
  QuestOnStudentLevel,
} from './types';

interface QuestOnAiTabProps {
  lesson: QuestOnLesson;
  aiOptions: QuestOnAiPromptOptions;
  accentColor: string;
  onChangeAiOptions: (updated: QuestOnAiPromptOptions) => void;
  onApplyParsedLesson: (lesson: QuestOnLesson) => void;
  onSwitchToManual?: () => void;
  onFocusTopic?: () => void;
}

const CARD_COUNT_CHOICES = [2, 3, 4, 5, 6];

const STUDENT_LEVEL_OPTIONS: { value: QuestOnStudentLevel; label: string }[] = [
  { value: 'basic', label: '기초' },
  { value: 'standard', label: '보통' },
  { value: 'advanced', label: '심화' },
];

const COMPOSITION_OPTIONS: {
  value: QuestOnMaterialComposition;
  label: string;
  desc: string;
}[] = [
  {
    value: 'auto',
    label: '주제 적합 자동 구성',
    desc: '주제에 맞춰 AI가 최적 조합',
  },
  {
    value: 'real_only',
    label: '검증 가능한 실제 자료',
    desc: '확인 가능한 출처·통계 중심',
  },
  {
    value: 'virtual_only',
    label: '교육용 가상 사례',
    desc: '수업용 가상 사례·상황 중심',
  },
  {
    value: 'mixed',
    label: '실제·가상 혼합',
    desc: '실제 배경과 가상 사례 조합',
  },
];

const EXTERNAL_AI_LINKS = [
  { name: 'ChatGPT 열기', url: 'https://chatgpt.com/' },
  { name: 'Gemini 열기', url: 'https://gemini.google.com/' },
  { name: 'Claude 열기', url: 'https://claude.ai/' },
];

export const QuestOnAiTab: React.FC<QuestOnAiTabProps> = ({
  lesson,
  aiOptions,
  accentColor,
  onChangeAiOptions,
  onApplyParsedLesson,
  onSwitchToManual,
  onFocusTopic,
}) => {
  const [copied, setCopied] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState<string | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
    warning?: string;
  } | null>(null);

  const hasTopic = lesson.topic.trim().length > 0;

  const autoPrompt = useMemo(
    () => buildQuestOnPrompt(lesson, aiOptions),
    [lesson, aiOptions]
  );

  const activePrompt = editedPrompt ?? autoPrompt;

  const handleCopyPrompt = async () => {
    if (!hasTopic) return;
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setFeedback({
        kind: 'error',
        text: '클립보드 자동 복사가 제한되었습니다. 아래 프롬프트 영역을 직접 선택해 복사해 주세요.',
      });
    }
  };

  const handleOpenExternalAi = () => {
    if (!hasTopic) return;
    try {
      void navigator.clipboard?.writeText(activePrompt).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    } catch {
      // Ignore clipboard rejection; link opens normally
    }
  };

  const handleApplyPaste = () => {
    const result = parseQuestOnAiResult(pasteText);
    if (!result.ok || !result.lesson) {
      setFeedback({
        kind: 'error',
        text: result.error || 'AI 결과를 해석하지 못했습니다.',
      });
      return;
    }

    onApplyParsedLesson(result.lesson);
    setFeedback({
      kind: 'success',
      text: `"${result.lesson.title}" 수업과 자료 카드 ${result.lesson.cards.length}장을 반영했습니다. 오른쪽 미리보기에서 바로 확인하세요.`,
      warning: result.warning,
    });
  };

  return (
    <div className="space-y-5 pt-1">
      {/* Linked Lesson Info Banner (No Duplicate Inputs) */}
      {!hasTopic ? (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <div className="leading-relaxed">
              위 <strong>01. 탐구 수업 기본 정보</strong>의 <strong>탐구 주제(핵심 질문)</strong>를 먼저 입력해야 프롬프트를 생성·복사할 수 있습니다. (필수)
            </div>
          </div>
          {onFocusTopic && (
            <button
              type="button"
              onClick={onFocusTopic}
              style={{ color: accentColor }}
              className="pl-6 text-xs font-semibold hover:underline cursor-pointer"
            >
              탐구 주제 입력칸으로 이동 →
            </button>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-lg bg-[#EBF5F6] border border-[#176A72]/25 text-xs space-y-1">
          <div className="font-semibold text-slate-900">
            연동된 탐구 주제: <span style={{ color: accentColor }}>{lesson.topic}</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            위에서 입력한 수업 제목·탐구 주제·상황 설명이 프롬프트에 자동 반영됩니다.
          </p>
        </div>
      )}

      {/* Prompt Options (Non-duplicated inputs only) */}
      <section className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="qo-subject" className="block text-xs font-medium text-slate-700 mb-1">
              교과
            </label>
            <input
              id="qo-subject"
              type="text"
              value={aiOptions.subject}
              onChange={(e) => onChangeAiOptions({ ...aiOptions, subject: e.target.value })}
              placeholder="예: 사회, 국어, 통합과학"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
            />
          </div>

          <div>
            <label htmlFor="qo-grade" className="block text-xs font-medium text-slate-700 mb-1">
              대상 학년
            </label>
            <input
              id="qo-grade"
              type="text"
              value={aiOptions.grade}
              onChange={(e) => onChangeAiOptions({ ...aiOptions, grade: e.target.value })}
              placeholder="예: 고등학교 1학년"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="qo-goal" className="block text-xs font-medium text-slate-700 mb-1">
            수업 목표 또는 탐구 방향 <span className="text-slate-400 font-normal">(선택)</span>
          </label>
          <input
            id="qo-goal"
            type="text"
            value={aiOptions.learningGoal}
            onChange={(e) => onChangeAiOptions({ ...aiOptions, learningGoal: e.target.value })}
            placeholder="예: 여러 입장의 근거를 비교해 나만의 판단 기준 세우기"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">학생 수준</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {STUDENT_LEVEL_OPTIONS.map((lv) => {
                const active = aiOptions.studentLevel === lv.value;
                return (
                  <button
                    key={lv.value}
                    type="button"
                    onClick={() => onChangeAiOptions({ ...aiOptions, studentLevel: lv.value })}
                    style={active ? { color: accentColor } : undefined}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lv.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">자료 카드 수</span>
            <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-lg">
              {CARD_COUNT_CHOICES.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => onChangeAiOptions({ ...aiOptions, cardCount: cnt })}
                  style={aiOptions.cardCount === cnt ? { color: accentColor } : undefined}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    aiOptions.cardCount === cnt
                      ? 'bg-white font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cnt}장
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-medium text-slate-700">자료 구성 방식</span>
            <span className="text-[11px] text-slate-500">카드 유형은 AI가 자동 조합</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {COMPOSITION_OPTIONS.map((opt) => {
              const active = aiOptions.materialComposition === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onChangeAiOptions({ ...aiOptions, materialComposition: opt.value })
                  }
                  style={
                    active
                      ? { borderColor: accentColor, backgroundColor: '#EBF5F6' }
                      : undefined
                  }
                  className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div
                    className="text-xs font-bold leading-snug"
                    style={active ? { color: accentColor } : undefined}
                  >
                    {opt.label}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="qo-ref" className="block text-xs font-medium text-slate-700 mb-1">
            교사 제공 참고 자료 <span className="text-slate-400 font-normal">(선택)</span>
          </label>
          <textarea
            id="qo-ref"
            rows={2}
            value={aiOptions.referenceText}
            onChange={(e) => onChangeAiOptions({ ...aiOptions, referenceText: e.target.value })}
            placeholder="기사 요약, 교과서 지문, 통계 등 꼭 반영할 자료가 있으면 붙여넣으세요."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72] leading-relaxed"
          />
        </div>

        <div>
          <label htmlFor="qo-extra" className="block text-xs font-medium text-slate-700 mb-1">
            추가 요구사항 <span className="text-slate-400 font-normal">(선택)</span>
          </label>
          <input
            id="qo-extra"
            type="text"
            value={aiOptions.extraRequest}
            onChange={(e) => onChangeAiOptions({ ...aiOptions, extraRequest: e.target.value })}
            placeholder="예: 지역 사회 사례 위주로, 이해관계자 입장이 다양하게 드러나게 구성"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>
      </section>

      {/* Editable Prompt Preview & External AI Launch */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
              1단계. 생성된 프롬프트 확인·수정 및 복사
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              프롬프트 내용을 바로 확인하고 필요하면 직접 다듬을 수 있습니다.
            </p>
          </div>
          {editedPrompt !== null && (
            <button
              type="button"
              onClick={() => setEditedPrompt(null)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>입력 조건대로 되돌리기</span>
            </button>
          )}
        </div>

        <textarea
          rows={8}
          value={activePrompt}
          onChange={(e) => setEditedPrompt(e.target.value)}
          aria-label="QUEST ON 탐구 자료 제작 프롬프트 미리보기 및 수정"
          className="w-full p-3 text-[11px] font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#176A72]"
        />

        {hasTopic ? (
          <CopyActionButton
            copied={copied}
            label="프롬프트 복사"
            copiedLabel="복사 완료! 아래 AI에서 붙여넣어 실행하세요"
            onClick={handleCopyPrompt}
            accentColor={accentColor}
          />
        ) : (
          <button
            type="button"
            disabled
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-300 rounded-lg cursor-not-allowed"
          >
            <ClipboardCopy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>탐구 주제(필수) 입력 후 프롬프트 복사 가능</span>
          </button>
        )}

        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-600">
            외부 생성형 AI 바로 열기 {hasTopic && '(클릭 시 프롬프트도 자동 복사)'}
          </div>
          <div className="grid grid-cols-3 gap-2">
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
      </section>

      {/* Paste AI JSON Result */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
            2단계. AI가 만든 JSON 결과 붙여넣기
          </h3>
          {pasteText.trim() && (
            <button
              type="button"
              onClick={() => {
                setPasteText('');
                setFeedback(null);
              }}
              className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              입력 비우기
            </button>
          )}
        </div>

        <textarea
          rows={6}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder='AI가 생성한 ```json { "title": ..., "cards": [...] } ``` 응답을 여기에 붙여넣으세요.'
          className="w-full p-3 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72] leading-relaxed"
        />

        <button
          type="button"
          onClick={handleApplyPaste}
          disabled={!pasteText.trim()}
          style={pasteText.trim() ? { backgroundColor: accentColor } : undefined}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:bg-slate-300 disabled:cursor-not-allowed transition-opacity cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>수업 내용에 반영하기</span>
        </button>

        {feedback && (
          <div
            className={`p-3 rounded-lg border text-xs leading-relaxed space-y-1.5 ${
              feedback.kind === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-2">
              {feedback.kind === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
            {feedback.warning && (
              <p className="pl-6 text-[11px] text-amber-800">{feedback.warning}</p>
            )}
            {feedback.kind === 'success' && onSwitchToManual && (
              <div className="pl-6 pt-0.5">
                <button
                  type="button"
                  onClick={onSwitchToManual}
                  style={{ color: accentColor }}
                  className="text-[11px] font-semibold hover:underline cursor-pointer"
                >
                  반영된 자료 카드 직접 확인·수정하기 →
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
