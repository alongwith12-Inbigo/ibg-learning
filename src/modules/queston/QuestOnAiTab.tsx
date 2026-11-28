import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { CopyActionButton } from '../../shell/ui/CopyActionButton';
import { buildQuestOnPrompt } from './promptBuilder';
import { parseQuestOnAiResult } from './parser';
import { QuestOnAiPromptOptions, QuestOnLesson } from './types';

interface QuestOnAiTabProps {
  lesson: QuestOnLesson;
  aiOptions: QuestOnAiPromptOptions;
  accentColor: string;
  onChangeAiOptions: (updated: QuestOnAiPromptOptions) => void;
  onApplyParsedLesson: (lesson: QuestOnLesson) => void;
  onOpenInputTab?: () => void;
}

const CARD_COUNT_CHOICES = [2, 3, 4, 5, 6];

export const QuestOnAiTab: React.FC<QuestOnAiTabProps> = ({
  lesson,
  aiOptions,
  accentColor,
  onChangeAiOptions,
  onApplyParsedLesson,
  onOpenInputTab,
}) => {
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
    warning?: string;
  } | null>(null);

  const promptText = useMemo(
    () => buildQuestOnPrompt(lesson, aiOptions),
    [lesson, aiOptions]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setShowPrompt(true);
      setFeedback({
        kind: 'error',
        text: '클립보드 자동 복사가 제한되었습니다. 아래 프롬프트 영역을 직접 선택해 복사해 주세요.',
      });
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
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">AI로 채우기</h2>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          Claude·Gemini·ChatGPT에서 공통으로 쓸 수 있는 프롬프트를 복사해 실행한 뒤, 받은 JSON 결과를 붙여넣으세요.
        </p>
      </div>

      {/* Step 1: Prompt Options */}
      <section className="space-y-3.5">
        <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
          1단계. 생성 조건 설정 및 프롬프트 복사
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="qo-subject" className="block text-xs font-medium text-slate-700 mb-1">
              과목
            </label>
            <input
              id="qo-subject"
              type="text"
              value={aiOptions.subject}
              onChange={(e) => onChangeAiOptions({ ...aiOptions, subject: e.target.value })}
              placeholder="예: 상업경제, 사회, 정보"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
            />
          </div>

          <div>
            <label htmlFor="qo-grade" className="block text-xs font-medium text-slate-700 mb-1">
              학년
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

        <div>
          <label htmlFor="qo-ref" className="block text-xs font-medium text-slate-700 mb-1">
            참고 자료 (선택)
          </label>
          <textarea
            id="qo-ref"
            rows={3}
            value={aiOptions.referenceText}
            onChange={(e) => onChangeAiOptions({ ...aiOptions, referenceText: e.target.value })}
            placeholder="기사 요약, 교과서 지문, 실제 사례 텍스트를 넣으면 그 내용을 바탕으로 카드를 구성합니다. 비워 두면 가상 사례로 작성합니다."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72] leading-relaxed"
          />
        </div>

        <div>
          <label htmlFor="qo-extra" className="block text-xs font-medium text-slate-700 mb-1">
            추가 요청
          </label>
          <input
            id="qo-extra"
            type="text"
            value={aiOptions.extraRequest}
            onChange={(e) => onChangeAiOptions({ ...aiOptions, extraRequest: e.target.value })}
            placeholder="예: 특성화고 취업·진로 사례 중심으로, 찬반이 팽팽하게 구성"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <CopyActionButton
          copied={copied}
          label="프롬프트 복사"
          copiedLabel="복사 완료! Claude·Gemini·ChatGPT에 붙여넣으세요"
          onClick={handleCopyPrompt}
          accentColor={accentColor}
        />

        <button
          type="button"
          onClick={() => setShowPrompt((prev) => !prev)}
          className="w-full flex items-center justify-between py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <span>{showPrompt ? '프롬프트 접기' : '프롬프트 보기'}</span>
          {showPrompt ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        {showPrompt && (
          <textarea
            readOnly
            rows={10}
            value={promptText}
            onFocus={(e) => e.target.select()}
            className="w-full p-3 text-[11px] font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-700 leading-relaxed focus:outline-none"
          />
        )}
      </section>

      {/* Step 2: Paste AI Output */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
            2단계. AI 결과 붙여넣기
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
          rows={7}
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
            className={`p-3 rounded-lg border text-xs leading-relaxed space-y-1 ${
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
            {feedback.kind === 'success' && onOpenInputTab && (
              <div className="pl-6 pt-1">
                <button
                  type="button"
                  onClick={onOpenInputTab}
                  style={{ color: accentColor }}
                  className="text-[11px] font-semibold hover:underline cursor-pointer"
                >
                  수업 내용 입력 탭으로 이동해 세부 수정 →
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
