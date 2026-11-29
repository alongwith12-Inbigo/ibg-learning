import type { AiCreationMode } from '../../../shell/prompt/collaborativePrompt';

export type DocumentType = 'reading_worksheet' | 'vocational_project';

export type StudioType = DocumentType | 'quest_on' | 'webpage_builder';

export type PromptLevel = 'basic' | 'detailed';

export type PrintableOutputMode = 'direct_ai' | 'studio_json';

export interface DocumentPromptOptions {
  creationMode: AiCreationMode;
  promptLevel: PromptLevel;
  outputMode: PrintableOutputMode;
}

export type StudentLevel = 'basic' | 'standard' | 'advanced';

export type DifficultyDetail = 1 | 2 | 3 | 4 | 5;

export type LessonMode = 'individual' | 'group' | 'discussion';

export type AiUsageLevel = 'basic' | 'active';

export type AppStep = 'select' | 'workspace';

export type WorkspaceLayoutMode = 'split' | 'form' | 'preview';

export type SessionScope = 'all' | 'session1' | 'session2' | 'session3' | 'session4';

export type ProjectOutputTarget = 'teacher_plan' | 'student_brief';

export interface ReadingSectionVisibility {
  materials: boolean;
  materialExtras: boolean;
  exploreQuestions: boolean;
  aiInquiry: boolean;
  promptExamples: boolean;
  writingReflection: boolean;
  selfCheck: boolean;
  teacherFeedback: boolean;
}

export interface ProjectSectionVisibility {
  basicInfo: boolean;
  overview: boolean;
  scenario: boolean;
  sessions: boolean;
  deliverables: boolean;
  evaluation: boolean;
  guidance: boolean;
}

export interface CommonLessonInput {
  schoolName: string;
  department: string;
  subject: string;
  grade: string;
  topic: string;
  studentLevel: StudentLevel;
  difficultyLevel?: DifficultyDetail;
  lessonMode: LessonMode;
  sessions: string;
  objectives: string;
  aiUsageLevel: AiUsageLevel;
  teacherNotes: string;
  // 교사 피드백 반영: 과목 성취기준, 목표 도달 수준, 지정 수행과제
  achievementStandard?: string;
  expectedMastery?: string;
  desiredTasks?: string;
  // Extensible fields for future phases & detailed customization
  teacherName: string;
  sessionMinutes: string;
  subtitleNote: string;
}

export interface SectionLayoutMeta {
  id: string;
  title: string;
  visible: boolean;
  pageBreakBefore: boolean;
}

/* ============================================================================
 * 1. 읽걷쓰AI 수업활동지 (학생용 활동지) 데이터 구조
 * ========================================================================== */

export type RecordingSpaceType = 'short' | 'lines' | 'box' | 'table';

export interface ReadingTerm {
  term: string;
  explanation: string;
}

export interface ReadingComparisonBox {
  leftTitle: string;
  leftItems: string[];
  rightTitle: string;
  rightItems: string[];
}

export interface ReadingMaterialItem {
  id: string;
  title: string;
  materialType: '사례 자료' | '개념 설명' | '비교 자료' | '상황 제시문';
  sourceNote: string;
  isVirtualCase: boolean;
  factCheckRequired: boolean;
  factCheckNote?: string;
  paragraphs: string[];
  keyTerms?: ReadingTerm[];
  comparisonBox?: ReadingComparisonBox;
}

export interface ExplorationQuestion {
  id: string;
  number: number;
  instruction: string;
  promptQuestion: string;
  scaffoldHint?: string;
  spaceType: RecordingSpaceType;
  linesCount?: number;
  tableColumns?: string[];
  tableRowLabels?: string[];
  emptyRowCount?: number;
}

export interface AiInquiryStep {
  id: string;
  stepNumber: number;
  stepTitle: string;
  instruction: string;
  promptExample?: string;
  spaceType: 'lines' | 'comparison_table' | 'checklist';
  linesCount?: number;
  tableColumns?: string[];
  tableRowLabels?: string[];
}

export interface VerificationCriterion {
  id: string;
  checkPoint: string;
  howToVerify: string;
}

export interface StructuredActivityTable {
  id: string;
  title: string;
  description: string;
  headers: string[];
  rowCount: number;
  presetRowLabels?: string[];
}

export interface SelfCheckItem {
  id: string;
  category: string;
  criterion: string;
}

export interface ReadingWorksheetData {
  documentTitle: string;
  documentSubtitle: string;
  studentInfoFields: string[];
  readingSection: SectionLayoutMeta & {
    guideText: string;
    materials: ReadingMaterialItem[];
    questions: ExplorationQuestion[];
  };
  aiInquirySection: SectionLayoutMeta & {
    guideSummary: string;
    steps: AiInquiryStep[];
    verificationCriteria: VerificationCriterion[];
  };
  writingReflectionSection: SectionLayoutMeta & {
    activityStructureLabel: string;
    writingPrompt: string;
    sentenceStarters?: string[];
    structuredTables?: StructuredActivityTable[];
    reflectionPrompt: string;
    writingLinesCount: number;
  };
  selfCheckSection: SectionLayoutMeta & {
    guideText: string;
    items: SelfCheckItem[];
  };
  teacherFeedbackSection: SectionLayoutMeta & {
    guidanceFocus: string[];
    feedbackLinesCount: number;
  };
}

/* ============================================================================
 * 2. 직업계고 실무 프로젝트 설계서 (교사용 설계서) 데이터 구조
 * ========================================================================== */

export interface PracticalCoreTask {
  id: string;
  taskCode: string;
  taskName: string;
  description: string;
  deliverable: string;
}

export interface ProjectSessionItem {
  id: string;
  sessionLabel: string;
  title: string;
  duration: string;
  learningContent: string;
  studentActivities: string[];
  teacherSupport: string[];
  sessionOutput: string;
}

export interface RubricRow {
  id: string;
  criterion: string;
  weight: string;
  excellent: string; // 우수 (4)
  good: string; // 보통 이상 (3)
  basic: string; // 기초 (2)
  insufficient: string; // 미도달 (1)
}

export interface PracticalToolItem {
  id: string;
  category: string;
  toolName: string;
  purpose: string;
  schoolCheckRequired: boolean;
}

export interface VocationalProjectData {
  documentTitle: string;
  documentSubtitle: string;
  basicInfoSection: SectionLayoutMeta & {
    projectTitle: string;
    targetJobRole: string;
    ncsOrCoreCompetencies: string[];
    lessonTypeRationale: string;
  };
  overviewSection: SectionLayoutMeta & {
    background: string;
    projectSummary: string;
    learningObjectives: string[];
    emphasisPoints: string[];
  };
  scenarioSection: SectionLayoutMeta & {
    scenarioTitle: string;
    practicalContext: string;
    studentRole: string;
    workingConditions: string[];
    coreTasks: PracticalCoreTask[];
  };
  sessionsSection: SectionLayoutMeta & {
    preferredLayout: 'table' | 'cards';
    sessions: ProjectSessionItem[];
  };
  deliverablesSection: SectionLayoutMeta & {
    finalDeliverableName: string;
    requiredComponents: string[];
    submissionStandards: string[];
    verificationItems: string[];
  };
  evaluationSection: SectionLayoutMeta & {
    schoolAlignmentNotice: string;
    evaluationMethods: string[];
    landscapeRecommended: boolean;
    achievementLevels?: { level: string; description: string }[];
    evaluationIndicators?: {
      id: string;
      area: string;
      indicator: string;
      method: string;
      points: string;
    }[];
    rubric: RubricRow[];
  };
  guidanceSection: SectionLayoutMeta & {
    tools: PracticalToolItem[];
    aiUsagePolicy: string;
    safetyAndEthicsPoints: string[];
    facilityCheckNotice: string;
    teacherMemo: string;
  };
}

/* ============================================================================
 * 3. 통합 문서 페이로드 (향후 프롬프트/붙여넣기/API 연동 및 자동 조판 공통 계약)
 * ========================================================================== */

export type DocumentSource =
  | 'preset'
  | 'manual_paste'
  | 'ai_api'
  | 'file_import'
  | 'manual_edit';

export interface DocumentLayoutOptions {
  orientation: 'portrait' | 'landscape';
  showPageNumbers: boolean;
  fontScale?: number;
}

export interface AiGeneratedDocumentBody {
  schemaVersion: '1.0';
  documentType: DocumentType;
  readingWorksheet?: ReadingWorksheetData;
  vocationalProject?: VocationalProjectData;
  qualityWarnings?: string[];
}

export interface DocumentTransformResult {
  ok: boolean;
  document?: LessonDocumentPayload;
  errors: string[];
  warnings: string[];
}

export interface LessonDocumentPayload {
  schemaVersion: '1.0';
  id: string;
  documentType: DocumentType;
  source?: DocumentSource;
  updatedAt: string;
  input: CommonLessonInput;
  layoutOptions?: DocumentLayoutOptions;
  readingWorksheet?: ReadingWorksheetData;
  vocationalProject?: VocationalProjectData;
}

export const STUDENT_LEVEL_LABELS: Record<StudentLevel, string> = {
  basic: '기초 수준',
  standard: '보통 수준',
  advanced: '심화 수준',
};

export const DIFFICULTY_DETAIL_LABELS: Record<DifficultyDetail, { short: string; desc: string }> = {
  1: { short: '1단계 (집중 지원)', desc: '쉬운 어휘 · 빈칸 채우기 · 문장 완성 틀 중심' },
  2: { short: '2단계 (기초)', desc: '단계별 힌트 · 핵심 용어 풀이 · 짧은 서술' },
  3: { short: '3단계 (표준)', desc: '개념·사례 균형 · 스스로 질문 생성 · 근거 제시' },
  4: { short: '4단계 (응용)', desc: '복수 사례 비교 · 대안 탐색 · 논리적 정당화' },
  5: { short: '5단계 (심화)', desc: '상충 근거 비판 · AI 반론 검증 · 확장 탐구' },
};

export const LESSON_MODE_LABELS: Record<LessonMode, string> = {
  individual: '개별탐구형',
  group: '모둠협력형',
  discussion: '토의·토론형',
};

export const AI_USAGE_LABELS: Record<AiUsageLevel, string> = {
  basic: '기본 활용 (보조·확인)',
  active: '적극 활용 (탐구·검증 파트너)',
};
