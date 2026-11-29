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
import { parseQuestOnAiResult, QuestOnParsedPayload } from './parser';
import { buildQuestOnPrompt } from './promptBuilder';
import {
  getEffectiveAllowedInquiryTypes,
  LESSON_FORMAT_LABELS,
  QuestOnAiPromptOptions,
  QuestOnLesson,
  QuestOnMaterialComposition,
  STUDENT_LEVEL_LABELS,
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

const COMPOSITION_OPTIONS: {
  value: QuestOnMaterialComposition;
  label: string;
  desc: string;
}[] = [
  {
    value: 'auto',
    label: '주제에 적합한 자료 자동 구성',
    desc: '탐구 주제와 방향에 맞춰 최적 조합 (기본값)',
  },
  {
    value: 'real_only',
    label: '검증 가능한 실제 자료 중심',
    desc: '확인 가능한 공신력 있는 출처·통계 중심',
  },
  {
    value: 'virtual_only',
    label: '교육용 가상 사례 중심',
    desc: '수업 탐구용 가상 사례·상황·인터뷰 중심',
  },
  {
    value: 'mixed',
    label: '실제 자료와 가상 사례 혼합',
    desc: '실제 배경지식과 가상 사례를 균형 조합',
  },
];

const EXTERNAL_AI_LINKS = [
  { name: 'ChatGPT 열기', url: 'https://chatgpt.com/' },
  { name: 'Gemini 열기', url: 'https://gemini.google.com/' },
  { name: 'Google AI Studio 열기', url: 'https://aistudio.google.com/' },
];

const USAGE_STEPS = [
  '① 탐구 주제와 수업 조건을 입력합니다.',
  '② 탐구 방향을 설정합니다.',
  '③ 탐구 자료 제작 프롬프트를 생성하고 복사합니다.',
  '④ 외부 생성형 AI에 붙여넣어 탐구 자료를 생성합니다.',
  '⑤ 생성된 결과를 가져온 후 자료를 검토하고 수정합니다.',
  '⑥ 학생용 QUEST ON 탐구활동지를 완성합니다.',
];

interface PendingImportConfirm {
  payload: QuestOnParsedPayload;
  warning?: string;
  applyTitle: boolean;
  applyTopic: boolean;
  applyContext: boolean;
  hasExistingCards: boolean;
  topicDiffers: boolean;
  contextDiffers: boolean;
}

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
  const [pendingConfirm, setPendingConfirm] = useState<PendingImportConfirm | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
    warning?: string;
  } | null>(null);

  const hasTopic = lesson.topic.trim().length > 0;
  const allowedTypes = useMemo(() => getEffectiveAllowedInquiryTypes(lesson), [lesson]);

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
        text: '클립보드 자동 복사가 제한되었습니다. 위 프롬프트 영역을 직접 선택해 복사해 주세요.',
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

  const applyPayloadToLesson = (
    payload: QuestOnParsedPayload,
    opts: { applyTitle: boolean; applyTopic: boolean; applyContext: boolean },
    warning?: string
  ) => {
    const nextLesson: QuestOnLesson = {
      ...lesson,
      title: opts.applyTitle && payload.title ? payload.title : lesson.title || payload.title,
      topic: opts.applyTopic && payload.topic ? payload.topic : lesson.topic || payload.topic,
      context:
        opts.applyContext && payload.context
          ? payload.context
          : lesson.context || payload.context,
      virtualNotice: payload.virtualNotice,
      cards: payload.cards,
    };

    onApplyParsedLesson(nextLesson);
    setPendingConfirm(null);
    setFeedback({
      kind: 'success',
      text: `자료 카드 ${payload.cards.length}장을 반영했습니다. 사실관계와 출처, 학생 수준 적합성을 확인한 뒤 필요하면 직접 수정하세요.`,
      warning,
    });
  };

  const handleRequestImport = () => {
    const result = parseQuestOnAiResult(pasteText);
    if (!result.ok || !result.payload) {
      setPendingConfirm(null);
      setFeedback({
        kind: 'error',
        text: result.error || 'AI 결과를 해석하지 못했습니다.',
      });
      return;
    }

    const payload = result.payload;
    const hasExistingCards = lesson.cards.some(
      (c) => c.title.trim().length > 0 || c.text.trim().length > 0
    );
    const topicDiffers =
      lesson.topic.trim().length > 0 &&
      payload.topic.length > 0 &&
      lesson.topic.trim() !== payload.topic;
    const contextDiffers =
      lesson.context.trim().length > 0 &&
      payload.context.length > 0 &&
      lesson.context.trim() !== payload.context;
    const titleDiffers =
      lesson.title.trim().length > 0 &&
      payload.title.length > 0 &&
      lesson.title.trim() !== payload.title;

    if (hasExistingCards || topicDiffers || contextDiffers || titleDiffers) {
      setFeedback(null);
      setPendingConfirm({
        payload,
        warning: result.warning,
        applyTitle: !lesson.title.trim(),
        applyTopic: !topicDiffers,
        applyContext: !lesson.context.trim(),
        hasExistingCards,
        topicDiffers,
        contextDiffers,
      });
      return;
    }

    applyPayloadToLesson(
      payload,
      { applyTitle: true, applyTopic: true, applyContext: true },
      result.warning
    );
  };

  return (
    <div className="space-y-5 pt-1">
      {/* Linked Lesson & Direction Summary */}
      {!hasTopic ? (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <div className="leading-relaxed">
              위 <strong>01. 수업 기본 정보</strong>의 <strong>탐구 주제</strong>를 먼저 입력해야 프롬프트를 생성·복사할 수 있습니다. (필수)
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
        <div className="p-3 rounded-lg bg-[#EBF5F6] border border-[#176A72]/25 text-xs space-y-1.5">
          <div className="font-semibold text-slate-900">
            자동 연동 주제: <span style={{ color: accentColor }}>{lesson.topic}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600">
            {lesson.subject.trim() && <span>{lesson.subject.trim()}</span>}
            {lesson.grade.trim() && <span>· {lesson.grade.trim()}</span>}
            <span>· 수준: {STUDENT_LEVEL_LABELS[lesson.studentLevel]}</span>
            <span>· 수업: {LESSON_FORMAT_LABELS[lesson.lessonFormat]}</span>
            <span>· 탐구: {allowedTypes.join(' / ')}</span>
          </div>
        </div>
      )}

      {/* AI Material Options */}
      <section className="space-y-3.5">
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">
            자료 카드 수 (기본값 4장)
          </span>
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

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-medium text-slate-700">자료 구성 방식</span>
            <span className="text-[11px] text-slate-500">카드 유형은 AI가 자동 선택</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
            placeholder="기사 요약, 교과서 지문, 통계 등 우선 반영할 자료가 있으면 붙여넣으세요."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72] leading-relaxed"
          />
        </div>
      </section>

      {/* Editable Prompt Preview & External AI Launch */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
              탐구 자료 제작 프롬프트 (미리보기 · 직접 수정 가능)
            </h3>
          </div>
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

        <textarea
          rows={8}
          value={activePrompt}
          onChange={(e) => setEditedPrompt(e.target.value)}
          aria-label="탐구 자료 제작 프롬프트 미리보기 및 수정"
          className="w-full p-3 text-[11px] font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#176A72]"
        />

        {hasTopic ? (
          <CopyActionButton
            copied={copied}
            label="프롬프트 복사"
            copiedLabel="복사 완료! 아래 외부 AI에서 붙여넣으세요"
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
            <span>탐구 주제 입력 후 프롬프트 복사 가능</span>
          </button>
        )}

        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-600">
            외부 생성형 AI 열기 {hasTopic && '(새 탭에서 열리며 프롬프트도 자동 복사됩니다)'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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

        {/* 6-step Guide */}
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
          <div className="text-[11px] font-bold text-slate-700">활용 순서 안내</div>
          <ol className="space-y-0.5 text-[11px] text-slate-600 leading-relaxed">
            {USAGE_STEPS.map((st) => (
              <li key={st}>{st}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* JSON Import */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
            AI 생성 결과 붙여넣기 (JSON 가져오기)
          </h3>
          {pasteText.trim() && (
            <button
              type="button"
              onClick={() => {
                setPasteText('');
                setPendingConfirm(null);
                setFeedback(null);
              }}
              className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              입력 비우기
            </button>
          )}
        </div>

        <textarea
          rows={5}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder='AI가 생성한 ```json { "title": ..., "cards": [...] } ``` 응답 전체를 여기에 붙여넣으세요.'
          className="w-full p-3 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72] leading-relaxed"
        />

        <button
          type="button"
          onClick={handleRequestImport}
          disabled={!pasteText.trim()}
          style={pasteText.trim() ? { backgroundColor: accentColor } : undefined}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:bg-slate-300 disabled:cursor-not-allowed transition-opacity cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>JSON 가져오기</span>
        </button>

        {/* Overwrite / Selective Merge Confirmation */}
        {pendingConfirm && (
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2.5">
            <div className="font-bold">가져오기 전 반영 항목을 확인하세요</div>
            <p className="leading-relaxed">
              새 자료 카드 <strong>{pendingConfirm.payload.cards.length}장</strong>을 불러왔습니다.
              {pendingConfirm.hasExistingCards &&
                ' 기존에 입력된 자료 카드 목록을 새 자료 카드로 덮어씁니다.'}
            </p>

            <div className="space-y-1.5 bg-white/80 p-2.5 rounded border border-amber-200/80">
              {pendingConfirm.topicDiffers && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pendingConfirm.applyTopic}
                    onChange={(e) =>
                      setPendingConfirm({ ...pendingConfirm, applyTopic: e.target.checked })
                    }
                    className="mt-0.5 accent-[#176A72]"
                  />
                  <span>
                    AI가 제안한 탐구 주제로 교체:{' '}
                    <strong className="text-slate-900">{pendingConfirm.payload.topic}</strong>
                  </span>
                </label>
              )}

              {pendingConfirm.contextDiffers && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pendingConfirm.applyContext}
                    onChange={(e) =>
                      setPendingConfirm({ ...pendingConfirm, applyContext: e.target.checked })
                    }
                    className="mt-0.5 accent-[#176A72]"
                  />
                  <span>
                    AI가 생성한 탐구 상황 및 배경으로 반영:{' '}
                    <span className="text-slate-700">{pendingConfirm.payload.context}</span>
                  </span>
                </label>
              )}

              {lesson.title.trim() &&
                pendingConfirm.payload.title &&
                lesson.title.trim() !== pendingConfirm.payload.title && (
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pendingConfirm.applyTitle}
                      onChange={(e) =>
                        setPendingConfirm({ ...pendingConfirm, applyTitle: e.target.checked })
                      }
                      className="mt-0.5 accent-[#176A72]"
                    />
                    <span>
                      AI가 제안한 활동지 제목으로 교체:{' '}
                      <strong className="text-slate-900">{pendingConfirm.payload.title}</strong>
                    </span>
                  </label>
                )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                취소 (기존 유지)
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPayloadToLesson(
                    pendingConfirm.payload,
                    {
                      applyTitle: pendingConfirm.applyTitle,
                      applyTopic: pendingConfirm.applyTopic,
                      applyContext: pendingConfirm.applyContext,
                    },
                    pendingConfirm.warning
                  )
                }
                style={{ backgroundColor: accentColor }}
                className="px-3 py-1.5 text-xs font-semibold text-white rounded-md hover:opacity-95 cursor-pointer"
              >
                자료 반영하기
              </button>
            </div>
          </div>
        )}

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
                  반영된 자료 카드 검토·수정 화면으로 이동 →
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
