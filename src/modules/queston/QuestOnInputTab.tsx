import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileEdit,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { QuestOnDownloadValidation } from './htmlGenerator';
import { QuestOnAiTab } from './QuestOnAiTab';
import { QUESTON_SUBJECT_EXAMPLES, QuestOnSubjectExample } from './sampleLesson';
import {
  LESSON_FORMAT_LABELS,
  QUESTON_INQUIRY_TYPES,
  QuestOnAiPromptOptions,
  QuestOnCard,
  QuestOnDirectionMode,
  QuestOnInquiryType,
  QuestOnLesson,
  QuestOnLessonFormat,
  QuestOnMaterialCreationMode,
  QuestOnStudentLevel,
  STUDENT_LEVEL_LABELS,
} from './types';

interface QuestOnInputTabProps {
  lesson: QuestOnLesson;
  aiOptions: QuestOnAiPromptOptions;
  materialMode: QuestOnMaterialCreationMode;
  accentColor: string;
  validation: QuestOnDownloadValidation;
  onChangeLesson: (updated: QuestOnLesson) => void;
  onChangeAiOptions: (updated: QuestOnAiPromptOptions) => void;
  onChangeMaterialMode: (mode: QuestOnMaterialCreationMode) => void;
  onStartBlank: () => void;
  onLoadExample: (exampleId: string) => void;
  onDownloadHtml: () => void;
}

const DIRECTION_MODES: {
  id: QuestOnDirectionMode;
  title: string;
  desc: string;
}[] = [
  {
    id: 'teacher_fixed',
    title: '① 교사 지정형',
    desc: '교사가 지정한 1가지 유형으로 모든 학생이 진행합니다.',
  },
  {
    id: 'student_free',
    title: '② 학생 자유 선택형',
    desc: '학생이 4가지 탐구 유형 중 자유롭게 고릅니다.',
  },
  {
    id: 'restricted',
    title: '③ 제한 선택형',
    desc: '교사가 허용한 2개 이상 유형 중에서 학생이 고릅니다.',
  },
];

export const QuestOnInputTab: React.FC<QuestOnInputTabProps> = ({
  lesson,
  aiOptions,
  materialMode,
  accentColor,
  validation,
  onChangeLesson,
  onChangeAiOptions,
  onChangeMaterialMode,
  onStartBlank,
  onLoadExample,
  onDownloadHtml,
}) => {
  const [confirmBlank, setConfirmBlank] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const [pendingExample, setPendingExample] = useState<QuestOnSubjectExample | null>(null);
  const topicInputRef = useRef<HTMLInputElement | null>(null);

  const hasExistingContent =
    lesson.title.trim().length > 0 ||
    lesson.topic.trim().length > 0 ||
    lesson.context.trim().length > 0 ||
    lesson.cards.some((c) => c.title.trim().length > 0 || c.text.trim().length > 0);

  const handleRequestExample = (ex: QuestOnSubjectExample) => {
    if (hasExistingContent) {
      setPendingExample(ex);
      setConfirmBlank(false);
    } else {
      onLoadExample(ex.id);
      setShowExamples(false);
    }
  };

  const toggleRestrictedType = (typeId: QuestOnInquiryType) => {
    const exists = lesson.allowedInquiryTypes.includes(typeId);
    const next = exists
      ? lesson.allowedInquiryTypes.filter((t) => t !== typeId)
      : [...lesson.allowedInquiryTypes, typeId];
    onChangeLesson({ ...lesson, allowedInquiryTypes: next });
  };

  const updateCard = (idx: number, patch: Partial<QuestOnCard>) => {
    const nextCards = lesson.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    onChangeLesson({ ...lesson, cards: nextCards });
  };

  const moveCard = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= lesson.cards.length) return;
    const nextCards = [...lesson.cards];
    const [moved] = nextCards.splice(idx, 1);
    nextCards.splice(targetIdx, 0, moved);
    onChangeLesson({ ...lesson, cards: nextCards });
  };

  const removeCard = (idx: number) => {
    if (lesson.cards.length <= 2) return;
    onChangeLesson({
      ...lesson,
      cards: lesson.cards.filter((_, i) => i !== idx),
    });
  };

  const addCard = () => {
    if (lesson.cards.length >= 6) return;
    onChangeLesson({
      ...lesson,
      cards: [
        ...lesson.cards,
        {
          id: `card-${Date.now()}-${lesson.cards.length + 1}`,
          title: '',
          source: '',
          text: '',
        },
      ],
    });
  };

  const handleFocusTopic = () => {
    topicInputRef.current?.focus();
    topicInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      {/* Header & Quick Actions */}
      <div className="pb-4 border-b border-slate-200 space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">QUEST ON 수업 설계</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            수업 기본 정보와 탐구 방향을 정하면 맞춤형 5단계 탐구활동지가 즉시 구성됩니다.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setConfirmBlank(true);
              setPendingExample(null);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>빈 수업으로 시작</span>
          </button>
          <button
            type="button"
            onClick={() => setShowExamples((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>교과별 예시 불러오기</span>
            {showExamples ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {showExamples && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-[11px] font-semibold text-slate-700">
              교과별 예시 선택 (기본 정보·추천 탐구 유형·가상 자료 카드 함께 불러오기)
            </div>
            <div className="space-y-1.5">
              {QUESTON_SUBJECT_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleRequestExample(ex)}
                  className="w-full text-left p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#176A72] transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <span style={{ color: accentColor }}>[{ex.subjectLabel}]</span>
                      <span className="truncate">{ex.lesson.title}</span>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded bg-[#EBF5F6] text-[#115157]">
                    {ex.recommendedTypeLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {confirmBlank && (
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2.5">
            <p className="font-medium leading-relaxed">
              현재 입력한 수업 내용을 모두 지우고 빈 수업으로 새로 시작할까요?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmBlank(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  onStartBlank();
                  setConfirmBlank(false);
                }}
                style={{ backgroundColor: accentColor }}
                className="px-3 py-1.5 text-xs font-semibold text-white rounded-md hover:opacity-95 cursor-pointer"
              >
                확인
              </button>
            </div>
          </div>
        )}

        {pendingExample && (
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2.5">
            <p className="font-medium leading-relaxed">
              현재 작성된 수업 내용을 <strong>[{pendingExample.subjectLabel}] {pendingExample.lesson.title}</strong> 예시로 덮어쓸까요?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingExample(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  onLoadExample(pendingExample.id);
                  setPendingExample(null);
                  setShowExamples(false);
                }}
                style={{ backgroundColor: accentColor }}
                className="px-3 py-1.5 text-xs font-semibold text-white rounded-md hover:opacity-95 cursor-pointer"
              >
                예시 불러오기
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 01. Core Lesson Info */}
      <fieldset className="space-y-3.5">
        <legend className="text-xs font-semibold tracking-wide" style={{ color: accentColor }}>
          01. 수업 기본 정보
        </legend>

        <div>
          <label htmlFor="queston-title" className="block text-xs font-medium text-slate-700 mb-1">
            활동지 제목 <span className="text-rose-600">*</span>
          </label>
          <input
            id="queston-title"
            type="text"
            value={lesson.title}
            onChange={(e) => onChangeLesson({ ...lesson, title: e.target.value })}
            placeholder="예: 같은 사건, 서로 다른 기사 제목 비교하기"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="queston-subject" className="block text-xs font-medium text-slate-700 mb-1">
              교과
            </label>
            <input
              id="queston-subject"
              type="text"
              value={lesson.subject}
              onChange={(e) => onChangeLesson({ ...lesson, subject: e.target.value })}
              placeholder="예: 공통국어, 정보, 마케팅"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
            />
          </div>

          <div>
            <label htmlFor="queston-grade" className="block text-xs font-medium text-slate-700 mb-1">
              대상 학년
            </label>
            <input
              id="queston-grade"
              type="text"
              value={lesson.grade}
              onChange={(e) => onChangeLesson({ ...lesson, grade: e.target.value })}
              placeholder="예: 고등학교 1학년"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="queston-topic" className="block text-xs font-medium text-slate-700 mb-1">
            탐구 주제 <span className="text-rose-600">*</span>
          </label>
          <input
            ref={topicInputRef}
            id="queston-topic"
            type="text"
            value={lesson.topic}
            onChange={(e) => onChangeLesson({ ...lesson, topic: e.target.value })}
            placeholder="예: 같은 사건을 다룬 기사 제목은 왜 서로 다르게 쓰일까?"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <div>
          <label htmlFor="queston-goal" className="block text-xs font-medium text-slate-700 mb-1">
            수업 목표 <span className="text-slate-400 font-normal">(선택)</span>
          </label>
          <input
            id="queston-goal"
            type="text"
            value={lesson.learningGoal}
            onChange={(e) => onChangeLesson({ ...lesson, learningGoal: e.target.value })}
            placeholder="예: 보도 관점의 차이를 비교 기준에 따라 분석하고 근거를 세운다."
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">학생 수준</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(['basic', 'standard', 'advanced'] as QuestOnStudentLevel[]).map((lv) => {
                const active = lesson.studentLevel === lv;
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => onChangeLesson({ ...lesson, studentLevel: lv })}
                    style={active ? { color: accentColor } : undefined}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {STUDENT_LEVEL_LABELS[lv]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">수업 형태</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(['individual', 'group', 'debate'] as QuestOnLessonFormat[]).map((fmt) => {
                const active = lesson.lessonFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onChangeLesson({ ...lesson, lessonFormat: fmt })}
                    style={active ? { color: accentColor } : undefined}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {LESSON_FORMAT_LABELS[fmt]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="queston-context" className="block text-xs font-medium text-slate-700 mb-1">
            탐구 상황 및 배경
          </label>
          <textarea
            id="queston-context"
            rows={2}
            value={lesson.context}
            onChange={(e) => onChangeLesson({ ...lesson, context: e.target.value })}
            placeholder="학생들이 탐구를 시작하기 전에 읽을 배경과 상황 안내를 2~3문장으로 입력하세요. (비워 두면 AI 생성 결과 활용 가능)"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72] leading-relaxed"
          />
        </div>

        <div>
          <label htmlFor="queston-extra" className="block text-xs font-medium text-slate-700 mb-1">
            추가 요구사항 <span className="text-slate-400 font-normal">(선택)</span>
          </label>
          <input
            id="queston-extra"
            type="text"
            value={lesson.extraRequest}
            onChange={(e) => onChangeLesson({ ...lesson, extraRequest: e.target.value })}
            placeholder="예: 학교 생활과 가까운 사례 위주로 구성, 수치 자료 1개 이상 포함"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={lesson.virtualNotice}
            onChange={(e) => onChangeLesson({ ...lesson, virtualNotice: e.target.checked })}
            className="mt-0.5 accent-[#176A72]"
          />
          <span className="text-xs text-slate-700 leading-relaxed">
            <strong className="block text-slate-900">가상 사례 안내 문구 표시</strong>
            학생용 활동 3단계(근거 탐구)에 수업용 가상·재구성 사례 안내 문구를 함께 보여 줍니다.
          </span>
        </label>
      </fieldset>

      {/* 02. Inquiry Direction Setting */}
      <fieldset className="space-y-3.5 pt-4 border-t border-slate-200">
        <div className="space-y-1">
          <legend className="text-xs font-semibold" style={{ color: accentColor }}>
            02. 탐구 방향 설정
          </legend>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            수업 목적에 따라 학생이 선택할 수 있는 탐구 유형 범위를 정합니다. 선택한 유형에 따라 학생의 2~5단계 활동과 보고서 양식이 달라집니다.
          </p>
        </div>

        <div className="space-y-2">
          {DIRECTION_MODES.map((dm) => {
            const active = lesson.directionMode === dm.id;
            return (
              <button
                key={dm.id}
                type="button"
                onClick={() => onChangeLesson({ ...lesson, directionMode: dm.id })}
                style={
                  active
                    ? { borderColor: accentColor, backgroundColor: '#EBF5F6' }
                    : undefined
                }
                className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div
                  className="text-xs font-bold"
                  style={active ? { color: accentColor } : undefined}
                >
                  {dm.title}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{dm.desc}</div>
              </button>
            );
          })}
        </div>

        {/* Type Picker per Direction Mode */}
        {lesson.directionMode === 'teacher_fixed' && (
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700">
              지정할 탐구 유형 (1개 선택)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUESTON_INQUIRY_TYPES.map((qt) => {
                const selected = lesson.fixedInquiryType === qt.id;
                return (
                  <button
                    key={qt.id}
                    type="button"
                    onClick={() => onChangeLesson({ ...lesson, fixedInquiryType: qt.id })}
                    style={
                      selected
                        ? { borderColor: accentColor, backgroundColor: '#EBF5F6' }
                        : undefined
                    }
                    className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className="text-xs font-bold"
                      style={selected ? { color: accentColor } : undefined}
                    >
                      {qt.id}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {qt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {lesson.directionMode === 'student_free' && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-[11px] font-semibold text-slate-700">
              학생에게 4가지 탐구 유형이 모두 제공됩니다
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600">
              {QUESTON_INQUIRY_TYPES.map((qt) => (
                <div key={qt.id} className="p-2 rounded bg-white border border-slate-200/80">
                  <strong className="text-slate-900">{qt.id}:</strong> {qt.desc}
                </div>
              ))}
            </div>
          </div>
        )}

        {lesson.directionMode === 'restricted' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700">
                허용할 탐구 유형 (2개 이상 선택)
              </span>
              <span className="text-[11px] text-slate-500 tabular-nums">
                {lesson.allowedInquiryTypes.length}개 선택됨
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUESTON_INQUIRY_TYPES.map((qt) => {
                const checked = lesson.allowedInquiryTypes.includes(qt.id);
                return (
                  <label
                    key={qt.id}
                    style={
                      checked
                        ? { borderColor: accentColor, backgroundColor: '#EBF5F6' }
                        : undefined
                    }
                    className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? 'text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRestrictedType(qt.id)}
                      className="mt-0.5 accent-[#176A72]"
                    />
                    <div>
                      <div
                        className="text-xs font-bold"
                        style={checked ? { color: accentColor } : undefined}
                      >
                        {qt.id}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {qt.desc}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
            {lesson.allowedInquiryTypes.length < 2 && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>제한 선택형에서는 학생이 고를 수 있도록 2개 이상의 탐구 유형을 선택해 주세요.</span>
              </div>
            )}
          </div>
        )}
      </fieldset>

      {/* 03. Student Inquiry Materials */}
      <fieldset className="space-y-4 pt-4 border-t border-slate-200">
        <div className="space-y-1.5">
          <legend className="text-xs font-semibold" style={{ color: accentColor }}>
            03. 학생에게 제공할 탐구 자료
          </legend>
          <p className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            “학생들이 자신의 탐구 질문에 대한 답을 찾아갈 수 있도록 기사, 사례, 통계, 서로 다른 관점 등의 자료를 구성해 주세요. AI 활용 자료 제작 기능을 이용하면 수업 주제에 맞는 다양한 탐구 자료를 쉽게 준비할 수 있습니다.”
          </p>
        </div>

        {/* Mode Switch Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeMaterialMode('ai')}
            style={
              materialMode === 'ai'
                ? { borderColor: accentColor, backgroundColor: '#EBF5F6' }
                : undefined
            }
            className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
              materialMode === 'ai'
                ? 'text-slate-900'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <div
              className="flex items-center gap-1.5 text-xs font-bold"
              style={materialMode === 'ai' ? { color: accentColor } : undefined}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>① AI 활용 자료 제작 (추천)</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              수업 정보와 탐구 방향으로 프롬프트를 만들어 외부 AI에서 결과를 가져옵니다.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onChangeMaterialMode('manual')}
            style={
              materialMode === 'manual'
                ? { borderColor: accentColor, backgroundColor: '#EBF5F6' }
                : undefined
            }
            className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
              materialMode === 'manual'
                ? 'text-slate-900'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <div
              className="flex items-center gap-1.5 text-xs font-bold"
              style={materialMode === 'manual' ? { color: accentColor } : undefined}
            >
              <FileEdit className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>② 직접 자료 작성 ({lesson.cards.length}장)</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              준비한 기사·사례·통계 카드를 직접 입력하고 수정·편집합니다.
            </p>
          </button>
        </div>

        {/* Mode Content */}
        {materialMode === 'ai' ? (
          <QuestOnAiTab
            lesson={lesson}
            aiOptions={aiOptions}
            accentColor={accentColor}
            onChangeAiOptions={onChangeAiOptions}
            onApplyParsedLesson={onChangeLesson}
            onSwitchToManual={() => onChangeMaterialMode('manual')}
            onFocusTopic={handleFocusTopic}
          />
        ) : (
          <div className="space-y-3 pt-1">
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950 leading-relaxed">
              “AI가 생성한 자료의 사실관계, 출처, 탐구 방향 및 학생 수준 적합성을 확인한 후 활용해 주세요.”
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 tabular-nums">
                자료 카드 ({lesson.cards.length} / 6장 · 최소 2장)
              </span>
              <button
                type="button"
                onClick={addCard}
                disabled={lesson.cards.length >= 6}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>카드 추가</span>
              </button>
            </div>

            <div className="space-y-3">
              {lesson.cards.map((card, idx) => (
                <div
                  key={card.id}
                  className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 tabular-nums">
                      자료 카드 {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveCard(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`자료 카드 ${idx + 1} 위로 이동`}
                        className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveCard(idx, 1)}
                        disabled={idx === lesson.cards.length - 1}
                        aria-label={`자료 카드 ${idx + 1} 아래로 이동`}
                        className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCard(idx)}
                        disabled={lesson.cards.length <= 2}
                        aria-label={`자료 카드 ${idx + 1} 삭제`}
                        className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => updateCard(idx, { title: e.target.value })}
                      placeholder="카드 제목 *"
                      className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#176A72]"
                    />
                    <input
                      type="text"
                      value={card.source}
                      onChange={(e) => updateCard(idx, { source: e.target.value })}
                      placeholder="출처 표기 (예: 가상 자료 A)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#176A72]"
                    />
                  </div>

                  <textarea
                    rows={3}
                    value={card.text}
                    onChange={(e) => updateCard(idx, { text: e.target.value })}
                    placeholder="학생들이 읽고 탐구 근거로 활용할 본문 내용 (3~5문장 권장) *"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#176A72] leading-relaxed"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </fieldset>

      {/* Bottom Student Distribution Box */}
      <section className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-900">학생에게 나눠주기</h3>
          {validation.valid ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>내려받기 준비 완료</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>필수 입력 확인 필요</span>
            </span>
          )}
        </div>

        {!validation.valid ? (
          <ul className="list-disc pl-4 space-y-1 text-xs text-rose-700">
            {validation.missingReasons.map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-600 leading-relaxed">
            내려받은 단일 HTML 파일을 학급 메신저나 LMS에 올려 주면 학생이 별도 로그인 없이 바로 5단계 탐구 활동을 진행할 수 있습니다.
          </p>
        )}

        <button
          type="button"
          onClick={onDownloadHtml}
          disabled={!validation.valid}
          style={validation.valid ? { backgroundColor: accentColor } : undefined}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:bg-slate-300 disabled:cursor-not-allowed transition-opacity cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>학생용 HTML 내려받기</span>
        </button>
      </section>
    </div>
  );
};
