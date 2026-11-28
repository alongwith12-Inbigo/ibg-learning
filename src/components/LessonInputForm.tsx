import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  AiUsageLevel,
  CommonLessonInput,
  DIFFICULTY_DETAIL_LABELS,
  DifficultyDetail,
  DocumentType,
  LessonMode,
  ProjectSectionVisibility,
  ReadingSectionVisibility,
  StudentLevel,
} from '../types/document';
import { SamplePreset } from '../data/sampleDocuments';
import {
  DEFAULT_PROJECT_VISIBILITY,
  DEFAULT_READING_VISIBILITY,
  resolveDifficultyLevel,
} from '../utils/docBlocks';

interface LessonInputFormProps {
  documentType: DocumentType;
  input: CommonLessonInput;
  presets: SamplePreset[];
  activePresetId: string;
  readingVisibility: ReadingSectionVisibility;
  projectVisibility: ProjectSectionVisibility;
  onChangeInput: (updated: CommonLessonInput) => void;
  onChangeReadingVisibility: (updated: ReadingSectionVisibility) => void;
  onChangeProjectVisibility: (updated: ProjectSectionVisibility) => void;
  onSelectPreset: (presetId: string) => void;
  onChangeDocumentType: (type: DocumentType) => void;
  onGoToPrompt?: () => void;
}

const STUDENT_LEVEL_OPTIONS: { value: StudentLevel; label: string; defaultDifficulty: DifficultyDetail }[] = [
  { value: 'basic', label: '기초', defaultDifficulty: 2 },
  { value: 'standard', label: '보통', defaultDifficulty: 3 },
  { value: 'advanced', label: '심화', defaultDifficulty: 5 },
];

const DIFFICULTY_STEPS: DifficultyDetail[] = [1, 2, 3, 4, 5];

const LESSON_MODE_OPTIONS: { value: LessonMode; label: string; hint: string }[] = [
  { value: 'individual', label: '개별탐구형', hint: '개인 질문 설정 · 개인 탐구 기록 · 자기 결론' },
  { value: 'group', label: '모둠협력형', hint: '역할 분담표 · 의견 비교 · 공동 의사결정' },
  { value: 'discussion', label: '토의·토론형', hint: '쟁점 설정 · AI 반론 탐색 · 주장·반박 기록' },
];

const AI_USAGE_OPTIONS: { value: AiUsageLevel; label: string }[] = [
  { value: 'basic', label: '기본 활용' },
  { value: 'active', label: '적극 활용' },
];

const GRADE_OPTIONS = ['1학년', '2학년', '3학년', '전학년/선택'];

const READING_QUICK_SESSIONS = ['1차시 (50분)', '2차시 (100분)', '3차시 (150분)', '4차시 (200분)'];
const PROJECT_QUICK_SESSIONS = ['2차시 (100분)', '4차시 (200분)', '6차시 (300분)', '8차시 (400분)'];

const READING_VISIBILITY_OPTIONS: { key: keyof ReadingSectionVisibility; label: string; desc: string }[] = [
  { key: 'materials', label: '읽기 자료 본문', desc: '사례·개념 제시문' },
  { key: 'materialExtras', label: '핵심 용어·비교표', desc: '용어 풀이 및 비교 박스' },
  { key: 'exploreQuestions', label: '탐색 질문지', desc: '핵심 파악 문항 및 답안칸' },
  { key: 'aiInquiry', label: 'AI 탐구·검증 활동', desc: 'AI 질의 및 신뢰성 검증표' },
  { key: 'promptExamples', label: 'AI 프롬프트 예시문', desc: '질문 작성 참고 예시' },
  { key: 'writingReflection', label: '쓰기·성찰 활동', desc: '유형별 표 및 성찰 쓰기' },
  { key: 'selfCheck', label: '자기 점검표', desc: '학생 성취도 체크리스트' },
  { key: 'teacherFeedback', label: '교사 피드백란', desc: '지도 확인 및 평가 코멘트' },
];

const PROJECT_VISIBILITY_OPTIONS: { key: keyof ProjectSectionVisibility; label: string; desc: string }[] = [
  { key: 'basicInfo', label: '1. 기본 정보', desc: '직무·역량·수업 조건' },
  { key: 'overview', label: '2. 개요·성취기준·목표', desc: '성취기준 및 도달 기준' },
  { key: 'scenario', label: '3. 실무 상황·과제', desc: '시나리오 및 핵심 TASK' },
  { key: 'sessions', label: '4. 차시별 활동', desc: '구체적 차시별 교수·학습' },
  { key: 'deliverables', label: '5. 최종 산출물 기준', desc: '제출 형식 및 품질 점검' },
  { key: 'evaluation', label: '6. 성취수준·평가지표·루브릭', desc: '평가지표 및 4수준 채점표' },
  { key: 'guidance', label: '7. 실무 도구·안전 지도', desc: '장비·저작권·안전 유의사항' },
];

export const LessonInputForm: React.FC<LessonInputFormProps> = ({
  documentType,
  input,
  presets,
  activePresetId,
  readingVisibility,
  projectVisibility,
  onChangeInput,
  onChangeReadingVisibility,
  onChangeProjectVisibility,
  onSelectPreset,
  onChangeDocumentType,
  onGoToPrompt,
}) => {
  const [showAdvancedFields, setShowAdvancedFields] = useState(false);
  const [showSelectiveFields, setShowSelectiveFields] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const handleStartBlankTopic = () => {
    onChangeInput({
      ...input,
      topic: '',
      objectives: '',
      teacherNotes: '',
      achievementStandard: '',
      expectedMastery: '',
      desiredTasks: '',
      subtitleNote: '',
    });
  };

  const updateField = <K extends keyof CommonLessonInput>(
    key: K,
    value: CommonLessonInput[K]
  ) => {
    onChangeInput({ ...input, [key]: value });
  };

  const currentDifficulty = resolveDifficultyLevel(input);

  const handleSelectStudentLevel = (level: StudentLevel, defaultDifficulty: DifficultyDetail) => {
    onChangeInput({
      ...input,
      studentLevel: level,
      difficultyLevel: defaultDifficulty,
    });
  };

  const handleSelectDifficulty = (step: DifficultyDetail) => {
    const mappedLevel: StudentLevel =
      step <= 2 ? 'basic' : step === 3 ? 'standard' : 'advanced';
    onChangeInput({
      ...input,
      studentLevel: mappedLevel,
      difficultyLevel: step,
    });
  };

  const selectedModeHint =
    LESSON_MODE_OPTIONS.find((o) => o.value === input.lessonMode)?.hint ?? '';

  const quickSessions =
    documentType === 'reading_worksheet' ? READING_QUICK_SESSIONS : PROJECT_QUICK_SESSIONS;

  const activeReadingCount = Object.values(readingVisibility).filter(Boolean).length;
  const activeProjectCount = Object.values(projectVisibility).filter(Boolean).length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      {/* Document Type Switcher */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-base font-bold text-slate-900">수업 정보 입력</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            입력·조절한 조건은 오른쪽 A4 문서 양식에 실시간 반영됩니다.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => onChangeDocumentType('reading_worksheet')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              documentType === 'reading_worksheet'
                ? 'bg-white text-[#1E3A5F] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            읽걷쓰AI 활동지
          </button>
          <button
            type="button"
            onClick={() => onChangeDocumentType('vocational_project')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              documentType === 'vocational_project'
                ? 'bg-white text-[#1E3A5F] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            실무 프로젝트
          </button>
        </div>
      </div>

      {/* Start Blank / Collapsible Sample Preset Selector */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowPresets((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <span>예시 양식 참고 · 불러오기</span>
            {showPresets ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleStartBlankTopic}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>새 주제 입력 비우기</span>
          </button>
        </div>

        {showPresets && (
          <div className="grid grid-cols-1 gap-1.5 pt-1">
            {presets.map((preset) => {
              const isActive = preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`w-full text-left px-3 py-2 rounded-md border text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white border-[#1E3A5F] text-[#1E3A5F]'
                      : 'bg-white/60 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-semibold">{preset.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {preset.description}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 1: 기본 정보 */}
      <fieldset className="space-y-3.5">
        <legend className="text-xs font-semibold text-[#1E3A5F] tracking-wide mb-1">
          01. 학교 및 교과 기본 정보
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="schoolName" className="block text-xs font-medium text-slate-700 mb-1">
              학교명
            </label>
            <input
              id="schoolName"
              type="text"
              value={input.schoolName}
              onChange={(e) => updateField('schoolName', e.target.value)}
              placeholder="인천비즈니스고등학교"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label htmlFor="department" className="block text-xs font-medium text-slate-700 mb-1">
              학과
            </label>
            <input
              id="department"
              type="text"
              value={input.department}
              onChange={(e) => updateField('department', e.target.value)}
              placeholder="예: 콘텐츠디자인과, 경영사무과"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label htmlFor="grade" className="block text-xs font-medium text-slate-700 mb-1">
              학년
            </label>
            <select
              id="grade"
              value={input.grade}
              onChange={(e) => updateField('grade', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
            >
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="subject" className="block text-xs font-medium text-slate-700 mb-1">
              교과
            </label>
            <input
              id="subject"
              type="text"
              value={input.subject}
              onChange={(e) => updateField('subject', e.target.value)}
              placeholder="예: 영상제작기초"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="sessions" className="block text-xs font-medium text-slate-700 mb-1">
              운영 차시
            </label>
            <input
              id="sessions"
              type="text"
              value={input.sessions}
              onChange={(e) => updateField('sessions', e.target.value)}
              placeholder="예: 2차시 (100분)"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>
        </div>

        {/* Quick Session Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500 mr-1 whitespace-nowrap">차시 빠른 선택:</span>
          {quickSessions.map((sesLabel) => {
            const isSelected = input.sessions.trim() === sesLabel;
            return (
              <button
                key={sesLabel}
                type="button"
                onClick={() => updateField('sessions', sesLabel)}
                className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] font-medium'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {sesLabel.split(' ')[0]}
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="topic" className="block text-xs font-medium text-slate-700 mb-1">
            {documentType === 'reading_worksheet' ? '수업 주제' : '프로젝트 주제'}
          </label>
          <input
            id="topic"
            type="text"
            value={input.topic}
            onChange={(e) => updateField('topic', e.target.value)}
            placeholder="수업 또는 프로젝트의 핵심 주제를 입력하세요"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>
      </fieldset>

      {/* Section 2: 수업 설계 조건 */}
      <fieldset className="space-y-4 pt-4 border-t border-slate-200">
        <legend className="text-xs font-semibold text-[#1E3A5F] tracking-wide mb-1">
          02. 학생 수준(난이도 세분화) 및 수업 유형
        </legend>

        {/* 학생 수준 + 5단계 세분화 */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-700">학생 수준</span>
            <span className="text-[11px] font-semibold text-[#1E3A5F]">
              {DIFFICULTY_DETAIL_LABELS[currentDifficulty].short}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {STUDENT_LEVEL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectStudentLevel(opt.value, opt.defaultDifficulty)}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  input.studentLevel === opt.value
                    ? 'bg-white text-[#1E3A5F] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="mt-2">
            <span className="block text-[11px] text-slate-500 mb-1">
              세부 난이도 조절 (1단계 기초지원 ~ 5단계 심화확장)
            </span>
            <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-lg">
              {DIFFICULTY_STEPS.map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => handleSelectDifficulty(step)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    currentDifficulty === step
                      ? 'bg-white text-[#1E3A5F] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {step}단계
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              {DIFFICULTY_DETAIL_LABELS[currentDifficulty].desc}
            </p>
          </div>
        </div>

        {/* 수업 유형 */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">수업 유형</span>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {LESSON_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateField('lessonMode', opt.value)}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  input.lessonMode === opt.value
                    ? 'bg-white text-[#1E3A5F] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">{selectedModeHint}</p>
        </div>

        {/* AI 활용 정도 */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">AI 활용 정도</span>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {AI_USAGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateField('aiUsageLevel', opt.value)}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  input.aiUsageLevel === opt.value
                    ? 'bg-white text-[#1E3A5F] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </fieldset>

      {/* Section 3: 수업 목표, 성취기준, 수행과제 및 교사 요청사항 */}
      <fieldset className="space-y-3.5 pt-4 border-t border-slate-200">
        <legend className="text-xs font-semibold text-[#1E3A5F] tracking-wide mb-1">
          03. 성취기준 · 수업 목표 · 수행과제
        </legend>

        {documentType === 'vocational_project' && (
          <div>
            <label htmlFor="achievementStandard" className="block text-xs font-medium text-slate-700 mb-1">
              과목별 성취기준
            </label>
            <textarea
              id="achievementStandard"
              rows={2}
              value={input.achievementStandard ?? ''}
              onChange={(e) => updateField('achievementStandard', e.target.value)}
              placeholder="예: [12영제02-01] 영상 콘텐츠의 제작 목적과 대상을 분석하여 기획안을 작성하고 홍보용 영상물을 제작할 수 있다."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
            />
          </div>
        )}

        <div>
          <label htmlFor="objectives" className="block text-xs font-medium text-slate-700 mb-1">
            수업 목표 및 강조 사항
          </label>
          <textarea
            id="objectives"
            rows={3}
            value={input.objectives}
            onChange={(e) => updateField('objectives', e.target.value)}
            placeholder="학생들이 이번 수업에서 꼭 도달해야 할 목표나 강조할 개념을 적어주세요."
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
          />
        </div>

        {documentType === 'vocational_project' && (
          <>
            <div>
              <label htmlFor="expectedMastery" className="block text-xs font-medium text-slate-700 mb-1">
                교사 기대 학습목표 도달 정도
              </label>
              <textarea
                id="expectedMastery"
                rows={2}
                value={input.expectedMastery ?? ''}
                onChange={(e) => updateField('expectedMastery', e.target.value)}
                placeholder="예: 전 학생이 9:16 세로형 60초 영상과 저작권 체크리스트를 기한 내 완성(보통 이상 85% 도달)"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="desiredTasks" className="block text-xs font-medium text-slate-700 mb-1">
                실행하고자 하는 수행과제 (교사 지정)
              </label>
              <textarea
                id="desiredTasks"
                rows={2}
                value={input.desiredTasks ?? ''}
                onChange={(e) => updateField('desiredTasks', e.target.value)}
                placeholder="예: ① 8컷 스토리보드 작성 → ② 12컷 이상 촬영 → ③ AI 자막 검수 및 최종 MP4 제출"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor="teacherNotes" className="block text-xs font-medium text-slate-700 mb-1">
            교사가 추가로 요청할 사항
          </label>
          <textarea
            id="teacherNotes"
            rows={2}
            value={input.teacherNotes}
            onChange={(e) => updateField('teacherNotes', e.target.value)}
            placeholder="예: 실습실 장비 조건, 유의사항, 포함할 특정 사례 등"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
          />
        </div>
      </fieldset>

      {/* Expandable Selective Inclusion Controls */}
      <div className="pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={() => setShowSelectiveFields((prev) => !prev)}
          className="w-full flex items-center justify-between py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span>
            포함 항목 선택 ({documentType === 'reading_worksheet' ? `${activeReadingCount}/8` : `${activeProjectCount}/7`} 항목 선택됨)
          </span>
          {showSelectiveFields ? (
            <ChevronUp className="w-4 h-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {showSelectiveFields && (
          <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-600">
                수업 목적에 맞게 예시문·학습자료·세부 영역을 선택적으로 구성합니다.
              </span>
              <button
                type="button"
                onClick={() =>
                  documentType === 'reading_worksheet'
                    ? onChangeReadingVisibility(DEFAULT_READING_VISIBILITY)
                    : onChangeProjectVisibility(DEFAULT_PROJECT_VISIBILITY)
                }
                className="text-[11px] font-semibold text-[#1E3A5F] hover:underline cursor-pointer whitespace-nowrap ml-2"
              >
                전체 선택
              </button>
            </div>

            {documentType === 'reading_worksheet' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {READING_VISIBILITY_OPTIONS.map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-2 p-2 bg-white border border-slate-200 rounded-md cursor-pointer hover:border-slate-300"
                  >
                    <input
                      type="checkbox"
                      checked={readingVisibility[item.key]}
                      onChange={(e) =>
                        onChangeReadingVisibility({
                          ...readingVisibility,
                          [item.key]: e.target.checked,
                        })
                      }
                      className="mt-0.5 accent-[#1E3A5F]"
                    />
                    <span className="leading-tight">
                      <span className="block text-xs font-medium text-slate-800">{item.label}</span>
                      <span className="block text-[10px] text-slate-500 mt-0.5">{item.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {PROJECT_VISIBILITY_OPTIONS.map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-2 p-2 bg-white border border-slate-200 rounded-md cursor-pointer hover:border-slate-300"
                  >
                    <input
                      type="checkbox"
                      checked={projectVisibility[item.key]}
                      onChange={(e) =>
                        onChangeProjectVisibility({
                          ...projectVisibility,
                          [item.key]: e.target.checked,
                        })
                      }
                      className="mt-0.5 accent-[#1E3A5F]"
                    />
                    <span className="leading-tight">
                      <span className="block text-xs font-medium text-slate-800">{item.label}</span>
                      <span className="block text-[10px] text-slate-500 mt-0.5">{item.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Expandable Optional Details */}
      <div className="pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={() => setShowAdvancedFields((prev) => !prev)}
          className="w-full flex items-center justify-between py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span>선택 입력 항목 펼치기 (지도 교사명 · 차시 시간 · 문서 부제)</span>
          {showAdvancedFields ? (
            <ChevronUp className="w-4 h-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {showAdvancedFields && (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="teacherName" className="block text-xs font-medium text-slate-700 mb-1">
                  설계 교사
                </label>
                <input
                  id="teacherName"
                  type="text"
                  value={input.teacherName}
                  onChange={(e) => updateField('teacherName', e.target.value)}
                  placeholder="성명"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
              <div>
                <label htmlFor="sessionMinutes" className="block text-xs font-medium text-slate-700 mb-1">
                  수업 시간 구성
                </label>
                <input
                  id="sessionMinutes"
                  type="text"
                  value={input.sessionMinutes}
                  onChange={(e) => updateField('sessionMinutes', e.target.value)}
                  placeholder="예: 50분 × 2차시"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="subtitleNote" className="block text-xs font-medium text-slate-700 mb-1">
                문서 상단 분류 표기
              </label>
              <input
                id="subtitleNote"
                type="text"
                value={input.subtitleNote}
                onChange={(e) => updateField('subtitleNote', e.target.value)}
                placeholder="예: 읽걷쓰AI 모둠협력 탐구 활동지"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Primary Next Step CTA */}
      {onGoToPrompt && (
        <button
          type="button"
          onClick={onGoToPrompt}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162C49] transition-colors cursor-pointer"
        >
          <span>입력한 조건으로 AI 프롬프트 생성 · 복사하기</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      )}

      {/* Privacy Notice */}
      <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          학생의 실명, 연락처, 주민번호 등 개인 식별정보는 입력하지 마세요. 모든 데이터는 브라우저 화면 내에서만 처리됩니다.
        </span>
      </div>
    </div>
  );
};
