import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileEdit,
  FileText,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { QuestOnDownloadValidation } from './htmlGenerator';
import { QuestOnAiTab } from './QuestOnAiTab';
import {
  QuestOnAiPromptOptions,
  QuestOnCard,
  QuestOnLesson,
  QuestOnMaterialCreationMode,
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
  onLoadSample: () => void;
  onDownloadHtml: () => void;
}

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
  onLoadSample,
  onDownloadHtml,
}) => {
  const [confirmMode, setConfirmMode] = useState<'sample' | 'blank' | null>(null);
  const topicInputRef = useRef<HTMLInputElement | null>(null);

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
      {/* Header & Quick Reset Actions */}
      <div className="pb-4 border-b border-slate-200 space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">QUEST ON 수업 설계</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            탐구 주제와 자료를 구성하면 오른쪽 5단계 학생 활동 미리보기가 자동으로 갱신됩니다.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setConfirmMode('blank')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>빈 수업으로 시작</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmMode('sample')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>예시 수업 불러오기</span>
          </button>
        </div>

        {confirmMode && (
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2.5">
            <p className="font-medium leading-relaxed">
              {confirmMode === 'sample'
                ? '현재 입력한 수업 내용을 예시 수업("AI 활용 학습, 어떻게 판단할까?")으로 덮어쓸까요?'
                : '현재 입력한 수업 내용을 모두 지우고 빈 수업으로 새로 시작할까요?'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmMode(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmMode === 'sample') {
                    onLoadSample();
                  } else {
                    onStartBlank();
                  }
                  setConfirmMode(null);
                }}
                style={{ backgroundColor: accentColor }}
                className="px-3 py-1.5 text-xs font-semibold text-white rounded-md hover:opacity-95 cursor-pointer"
              >
                확인
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 01. Core Lesson Info */}
      <fieldset className="space-y-3.5">
        <legend className="text-xs font-semibold tracking-wide" style={{ color: accentColor }}>
          01. 탐구 수업 기본 정보
        </legend>

        <div>
          <label htmlFor="queston-title" className="block text-xs font-medium text-slate-700 mb-1">
            수업 제목 <span className="text-rose-600">*</span>
          </label>
          <input
            id="queston-title"
            type="text"
            value={lesson.title}
            onChange={(e) => onChangeLesson({ ...lesson, title: e.target.value })}
            placeholder="예: AI 활용 학습, 어떻게 판단할까?"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <div>
          <label htmlFor="queston-topic" className="block text-xs font-medium text-slate-700 mb-1">
            탐구 주제 (핵심 질문) <span className="text-rose-600">*</span>
          </label>
          <input
            ref={topicInputRef}
            id="queston-topic"
            type="text"
            value={lesson.topic}
            onChange={(e) => onChangeLesson({ ...lesson, topic: e.target.value })}
            placeholder="예: AI를 활용한 학습은 효과적일까?"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72]"
          />
        </div>

        <div>
          <label htmlFor="queston-context" className="block text-xs font-medium text-slate-700 mb-1">
            상황 설명
          </label>
          <textarea
            id="queston-context"
            rows={2}
            value={lesson.context}
            onChange={(e) => onChangeLesson({ ...lesson, context: e.target.value })}
            placeholder="학생들이 탐구를 시작하기 전에 읽을 배경과 상황 안내를 2~3문장으로 입력하세요."
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#176A72] leading-relaxed"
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
            학생용 활동 3단계(근거 탐구)에 수업용 가상 사례 안내 문구를 함께 보여 줍니다.
          </span>
        </label>
      </fieldset>

      {/* 02. Student Inquiry Materials (2-Mode Selector + Content) */}
      <fieldset className="space-y-4 pt-4 border-t border-slate-200">
        <div className="space-y-1">
          <legend className="text-xs font-semibold" style={{ color: accentColor }}>
            02. 학생에게 제공할 탐구 자료
          </legend>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            AI 프롬프트로 자료를 손쉽게 만든 뒤 직접 다듬거나, 준비해 둔 자료 카드를 바로 입력할 수 있습니다.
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
              <span>AI 활용 자료 제작 (추천)</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              수업 조건으로 프롬프트를 생성해 외부 AI에서 자료를 만들어 가져옵니다.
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
              <span>직접 자료 작성 ({lesson.cards.length}장)</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              준비한 기사·사례·통계·읽기 자료 카드를 직접 입력·수정합니다.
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
                      placeholder="출처 표기 (예: 가상 학습 사례 A)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#176A72]"
                    />
                  </div>

                  <textarea
                    rows={3}
                    value={card.text}
                    onChange={(e) => updateCard(idx, { text: e.target.value })}
                    placeholder="학생들이 읽고 주장의 근거로 판단할 본문 내용 (3~5문장 권장) *"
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
            내려받은 단일 HTML 파일을 학급 메신저나 LMS에 올려 주면 학생이 별도 프로그램 없이 바로 5단계 탐구 활동을 진행할 수 있습니다.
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
