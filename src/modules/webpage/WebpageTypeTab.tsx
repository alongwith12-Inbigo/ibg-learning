import React from 'react';
import {
  FlashcardFeature,
  FlashcardStructure,
  InteractiveActivityType,
  QuizDifficulty,
  QuizExplanationMode,
  QuizFeature,
  QuizGradingMode,
  QuizQuestionType,
  SummaryFeature,
  SummaryLayout,
  SummaryStructure,
  WebpageTypeId,
  WebpageTypeOptionsMap,
} from './types';

interface WebpageTypeTabProps {
  selectedType: WebpageTypeId;
  typeOptions: WebpageTypeOptionsMap;
  accentColor: string;
  onChangeType: (type: WebpageTypeId) => void;
  onChangeTypeOptions: (updated: WebpageTypeOptionsMap) => void;
}

const WEBPAGE_TYPES: { id: WebpageTypeId; title: string; desc: string }[] = [
  { id: 'summary', title: '자료 정리 페이지', desc: '원문·요약·용어 풀이' },
  { id: 'quiz', title: '문제 풀이 페이지', desc: '다양한 유형·자동 채점' },
  { id: 'flashcard', title: '개념 카드·플래시카드', desc: '뒤집기·반복 암기' },
  { id: 'interactive', title: '인터랙티브 학습', desc: '분류·순서·시뮬레이션' },
];

const SUMMARY_STRUCTURES: { value: SummaryStructure; label: string }[] = [
  { value: 'original', label: '원문 그대로' },
  { value: 'original_plus_summary', label: '원문 + 핵심 정리' },
  { value: 'summary_focus', label: '핵심 요약 중심' },
];

const SUMMARY_LAYOUTS: { value: SummaryLayout; label: string }[] = [
  { value: 'scroll', label: '한 페이지 스크롤' },
  { value: 'tabs', label: '단원별 탭' },
  { value: 'slides', label: '슬라이드처럼 넘기기' },
];

const SUMMARY_FEATURES: { value: SummaryFeature; label: string }[] = [
  { value: 'glossary', label: '용어 풀이' },
  { value: 'accordion', label: '접고 펼치기' },
  { value: 'highlight', label: '핵심 문장 강조' },
  { value: 'quick_check', label: '이해 확인 질문' },
];

const QUIZ_QUESTION_TYPES: { value: QuizQuestionType; label: string }[] = [
  { value: 'mc4', label: '객관식 4지선다' },
  { value: 'ox', label: 'OX' },
  { value: 'short_answer', label: '단답형' },
  { value: 'fill_blank', label: '빈칸 채우기' },
  { value: 'matching', label: '짝 맞추기' },
];

const QUIZ_DIFFICULTIES: { value: QuizDifficulty; label: string }[] = [
  { value: 'basic', label: '기초' },
  { value: 'mixed', label: '기초~응용 섞기' },
  { value: 'advanced', label: '응용·심화' },
];

const QUIZ_GRADING_MODES: { value: QuizGradingMode; label: string }[] = [
  { value: 'immediate', label: '한 문제씩 바로' },
  { value: 'submit_all', label: '다 풀고 한꺼번에' },
];

const QUIZ_EXPLANATION_MODES: { value: QuizExplanationMode; label: string }[] = [
  { value: 'after_grade', label: '채점 후 해설' },
  { value: 'wrong_only', label: '틀린 문제만' },
  { value: 'answer_only', label: '해설 없이 정답만' },
];

const QUIZ_FEATURES: { value: QuizFeature; label: string }[] = [
  { value: 'shuffle', label: '문제 순서 섞기' },
  { value: 'retry_wrong', label: '틀린 문제 다시 풀기' },
  { value: 'hint', label: '힌트 버튼' },
  { value: 'result_print', label: '결과 화면·인쇄' },
  { value: 'timer', label: '제한 시간' },
];

const FLASHCARD_STRUCTURES: { value: FlashcardStructure; label: string }[] = [
  { value: 'term_def', label: '용어↔뜻' },
  { value: 'q_a', label: '질문↔답' },
  { value: 'concept_ex', label: '개념↔예시' },
];

const FLASHCARD_FEATURES: { value: FlashcardFeature; label: string }[] = [
  { value: 'flip', label: '눌러서 뒤집기' },
  { value: 'shuffle', label: '카드 섞기' },
  { value: 'learned_mark', label: '외웠어요 표시' },
  { value: 'quiz_mode', label: '퀴즈 모드' },
  { value: 'list_view', label: '전체 목록 보기' },
];

const INTERACTIVE_ACTIVITIES: { value: InteractiveActivityType; label: string }[] = [
  { value: 'step_explain', label: '단계별 설명' },
  { value: 'drag_classify', label: '끌어서 분류하기' },
  { value: 'order_sort', label: '순서 맞추기' },
  { value: 'simulation', label: '조작·시뮬레이션' },
  { value: 'branching_story', label: '선택형 상황극' },
];

function toggleItem<T extends string>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export const WebpageTypeTab: React.FC<WebpageTypeTabProps> = ({
  selectedType,
  typeOptions,
  accentColor,
  onChangeType,
  onChangeTypeOptions,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
      <div className="pb-3.5 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">웹페이지 유형 및 세부 옵션</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          유형별 세부 설정은 따로 기억되므로, 다른 유형을 눌렀다 돌아와도 기존 선택이 유지됩니다.
        </p>
      </div>

      {/* Type Selection */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold" style={{ color: accentColor }}>
          만들 웹페이지 유형 (하나 선택)
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {WEBPAGE_TYPES.map((t) => {
            const active = selectedType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeType(t.id)}
                style={
                  active
                    ? { borderColor: accentColor, backgroundColor: '#F3EFFA' }
                    : undefined
                }
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div
                  className="text-xs font-bold"
                  style={active ? { color: accentColor } : undefined}
                >
                  {t.title}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{t.desc}</div>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Type 1: Summary */}
      {selectedType === 'summary' && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">내용 구성</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {SUMMARY_STRUCTURES.map((opt) => {
                const active = typeOptions.summary.structure === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        summary: { ...typeOptions.summary, structure: opt.value },
                      })
                    }
                    style={active ? { color: accentColor } : undefined}
                    className={`py-2 px-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">화면 배치</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {SUMMARY_LAYOUTS.map((opt) => {
                const active = typeOptions.summary.layout === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        summary: { ...typeOptions.summary, layout: opt.value },
                      })
                    }
                    style={active ? { color: accentColor } : undefined}
                    className={`py-2 px-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              포함할 기능 (여러 개 선택)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {SUMMARY_FEATURES.map((f) => (
                <label
                  key={f.value}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 cursor-pointer hover:border-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={typeOptions.summary.features.includes(f.value)}
                    onChange={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        summary: {
                          ...typeOptions.summary,
                          features: toggleItem(typeOptions.summary.features, f.value),
                        },
                      })
                    }
                    className="accent-[#5B3E8E]"
                  />
                  <span>{f.label}</span>
                </label>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Type 2: Quiz */}
      {selectedType === 'quiz' && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              문제 유형 (여러 개 선택) <span className="text-rose-600">*</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              {QUIZ_QUESTION_TYPES.map((qt) => (
                <label
                  key={qt.value}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 cursor-pointer hover:border-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={typeOptions.quiz.questionTypes.includes(qt.value)}
                    onChange={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        quiz: {
                          ...typeOptions.quiz,
                          questionTypes: toggleItem(typeOptions.quiz.questionTypes, qt.value),
                        },
                      })
                    }
                    className="accent-[#5B3E8E]"
                  />
                  <span>{qt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="wp-qcount" className="block text-xs font-medium text-slate-700 mb-1">
                문항 수 (1~50)
              </label>
              <input
                id="wp-qcount"
                type="number"
                min={1}
                max={50}
                value={typeOptions.quiz.questionCount}
                onChange={(e) => {
                  const raw = Number(e.target.value);
                  const clamped = Number.isFinite(raw)
                    ? Math.min(Math.max(Math.round(raw), 1), 50)
                    : 10;
                  onChangeTypeOptions({
                    ...typeOptions,
                    quiz: { ...typeOptions.quiz, questionCount: clamped },
                  });
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:border-[#5B3E8E]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1">채점 방식</span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {QUIZ_GRADING_MODES.map((gm) => {
                  const active = typeOptions.quiz.gradingMode === gm.value;
                  return (
                    <button
                      key={gm.value}
                      type="button"
                      onClick={() =>
                        onChangeTypeOptions({
                          ...typeOptions,
                          quiz: { ...typeOptions.quiz, gradingMode: gm.value },
                        })
                      }
                      style={active ? { color: accentColor } : undefined}
                      className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      {gm.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 cursor-pointer hover:border-slate-300">
            <input
              type="checkbox"
              checked={typeOptions.quiz.autoAdvance}
              onChange={(e) =>
                onChangeTypeOptions({
                  ...typeOptions,
                  quiz: { ...typeOptions.quiz, autoAdvance: e.target.checked },
                })
              }
              className="accent-[#5B3E8E] mt-0.5"
            />
            <div>
              <div className="font-medium">답안 선택 시 다음 문제로 자동 이동</div>
              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                {typeOptions.quiz.gradingMode === 'immediate'
                  ? '답안을 고르면 별도 확인 버튼 없이 즉시 채점된 뒤 자동으로 다음 문제로 넘어갑니다.'
                  : '한 문제씩 풀면서 답안을 고르면 다음 문제로 바로 넘어갑니다.'}
              </div>
            </div>
          </label>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">난이도</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {QUIZ_DIFFICULTIES.map((df) => {
                const active = typeOptions.quiz.difficulty === df.value;
                return (
                  <button
                    key={df.value}
                    type="button"
                    onClick={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        quiz: { ...typeOptions.quiz, difficulty: df.value },
                      })
                    }
                    style={active ? { color: accentColor } : undefined}
                    className={`py-2 px-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {df.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">해설 표시</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {QUIZ_EXPLANATION_MODES.map((em) => {
                const active = typeOptions.quiz.explanationMode === em.value;
                return (
                  <button
                    key={em.value}
                    type="button"
                    onClick={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        quiz: { ...typeOptions.quiz, explanationMode: em.value },
                      })
                    }
                    style={active ? { color: accentColor } : undefined}
                    className={`py-2 px-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {em.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              추가 기능 (여러 개 선택)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {QUIZ_FEATURES.map((f) => (
                <label
                  key={f.value}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 cursor-pointer hover:border-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={typeOptions.quiz.features.includes(f.value)}
                    onChange={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        quiz: {
                          ...typeOptions.quiz,
                          features: toggleItem(typeOptions.quiz.features, f.value),
                        },
                      })
                    }
                    className="accent-[#5B3E8E]"
                  />
                  <span>{f.label}</span>
                </label>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Type 3: Flashcard */}
      {selectedType === 'flashcard' && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">카드 구성</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {FLASHCARD_STRUCTURES.map((cs) => {
                const active = typeOptions.flashcard.cardStructure === cs.value;
                return (
                  <button
                    key={cs.value}
                    type="button"
                    onClick={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        flashcard: { ...typeOptions.flashcard, cardStructure: cs.value },
                      })
                    }
                    style={active ? { color: accentColor } : undefined}
                    className={`py-2 px-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {cs.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="wp-ccount" className="block text-xs font-medium text-slate-700 mb-1">
              카드 수 (1~60)
            </label>
            <input
              id="wp-ccount"
              type="number"
              min={1}
              max={60}
              value={typeOptions.flashcard.cardCount}
              onChange={(e) => {
                const raw = Number(e.target.value);
                const clamped = Number.isFinite(raw)
                  ? Math.min(Math.max(Math.round(raw), 1), 60)
                  : 15;
                onChangeTypeOptions({
                  ...typeOptions,
                  flashcard: { ...typeOptions.flashcard, cardCount: clamped },
                });
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:border-[#5B3E8E]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              포함할 기능 (여러 개 선택)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {FLASHCARD_FEATURES.map((f) => (
                <label
                  key={f.value}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 cursor-pointer hover:border-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={typeOptions.flashcard.features.includes(f.value)}
                    onChange={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        flashcard: {
                          ...typeOptions.flashcard,
                          features: toggleItem(typeOptions.flashcard.features, f.value),
                        },
                      })
                    }
                    className="accent-[#5B3E8E]"
                  />
                  <span>{f.label}</span>
                </label>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Type 4: Interactive */}
      {selectedType === 'interactive' && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-700">
                인터랙티브 활동 (여러 개 선택) <span className="text-rose-600">*</span>
              </span>
              <span className="text-[11px] text-slate-500">1~2개 선택 권장</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {INTERACTIVE_ACTIVITIES.map((act) => (
                <label
                  key={act.value}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 cursor-pointer hover:border-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={typeOptions.interactive.activities.includes(act.value)}
                    onChange={() =>
                      onChangeTypeOptions({
                        ...typeOptions,
                        interactive: {
                          ...typeOptions.interactive,
                          activities: toggleItem(
                            typeOptions.interactive.activities,
                            act.value
                          ),
                        },
                      })
                    }
                    className="accent-[#5B3E8E]"
                  />
                  <span>{act.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="wp-idea" className="block text-xs font-medium text-slate-700 mb-1">
              활동 아이디어 (선택)
            </label>
            <textarea
              id="wp-idea"
              rows={3}
              value={typeOptions.interactive.activityIdea}
              onChange={(e) =>
                onChangeTypeOptions({
                  ...typeOptions,
                  interactive: {
                    ...typeOptions.interactive,
                    activityIdea: e.target.value,
                  },
                })
              }
              placeholder="예: 6가지 마케팅 전략 카드를 STP 단계(세분화/표적화/포지셔닝) 바구니로 분류한 뒤 점수를 확인하게 해 주세요."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E] leading-relaxed"
            />
          </div>
        </section>
      )}
    </div>
  );
};
