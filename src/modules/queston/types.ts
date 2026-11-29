import type { AiCreationMode } from '../../shell/prompt/collaborativePrompt';

export type QuestOnInquiryType =
  | '원인 탐색'
  | '비교 분석'
  | '문제 해결'
  | '근거 확인';

export type QuestOnDirectionMode =
  | 'teacher_fixed'
  | 'student_free'
  | 'restricted';

export type QuestOnStudentLevel = 'basic' | 'standard' | 'advanced';

export type QuestOnLessonFormat = 'individual' | 'group' | 'debate';

export type QuestOnMaterialComposition =
  | 'auto'
  | 'real_only'
  | 'virtual_only'
  | 'mixed';

export type QuestOnMaterialCreationMode = 'ai' | 'manual';

export interface QuestOnCard {
  id: string;
  title: string;
  source: string;
  text: string;
}

export interface QuestOnLesson {
  id: string;
  title: string;
  subject: string;
  grade: string;
  topic: string;
  learningGoal: string;
  studentLevel: QuestOnStudentLevel;
  lessonFormat: QuestOnLessonFormat;
  context: string;
  extraRequest: string;
  directionMode: QuestOnDirectionMode;
  fixedInquiryType: QuestOnInquiryType;
  allowedInquiryTypes: QuestOnInquiryType[];
  virtualNotice: boolean;
  cards: QuestOnCard[];
}

export interface QuestOnAiPromptOptions {
  creationMode?: AiCreationMode;
  cardCount: number;
  materialComposition: QuestOnMaterialComposition;
  referenceText: string;
}

export interface QuestOnPersistedState {
  lesson: QuestOnLesson;
  aiOptions: QuestOnAiPromptOptions;
  materialMode?: QuestOnMaterialCreationMode;
}

export const QUESTON_INQUIRY_TYPES: {
  id: QuestOnInquiryType;
  desc: string;
  questionGuide: string;
  reportTitle: string;
}[] = [
  {
    id: '원인 탐색',
    desc: '어떤 현상이 발생한 이유와 영향을 탐구합니다.',
    questionGuide: '왜 이러한 현상이 발생했을까? 어떤 요인이 영향을 주었을까?',
    reportTitle: '원인 분석 보고서',
  },
  {
    id: '비교 분석',
    desc: '서로 다른 사례, 관점, 방법의 공통점과 차이점을 탐구합니다.',
    questionGuide: '무엇이 비슷하고 무엇이 다를까? 어떤 기준으로 비교할 수 있을까?',
    reportTitle: '비교 분석 보고서',
  },
  {
    id: '문제 해결',
    desc: '문제를 분석하고 적절한 해결 방안을 탐색합니다.',
    questionGuide: '어떤 문제가 있으며 어떻게 해결할 수 있을까?',
    reportTitle: '문제 해결 제안서',
  },
  {
    id: '근거 확인',
    desc: '주장이나 정보가 타당한지 근거를 통해 검증합니다.',
    questionGuide: '이 주장은 사실인가? 어떤 근거로 판단할 수 있을까?',
    reportTitle: '주장 검증 보고서',
  },
];

export const STUDENT_LEVEL_LABELS: Record<QuestOnStudentLevel, string> = {
  basic: '기초',
  standard: '보통',
  advanced: '심화',
};

export const LESSON_FORMAT_LABELS: Record<QuestOnLessonFormat, string> = {
  individual: '개별',
  group: '모둠',
  debate: '토론',
};

export function getEffectiveAllowedInquiryTypes(
  lesson: Pick<QuestOnLesson, 'directionMode' | 'fixedInquiryType' | 'allowedInquiryTypes'>
): QuestOnInquiryType[] {
  if (lesson.directionMode === 'teacher_fixed') {
    return [lesson.fixedInquiryType];
  }
  if (lesson.directionMode === 'student_free') {
    return QUESTON_INQUIRY_TYPES.map((t) => t.id);
  }
  const unique = Array.from(new Set(lesson.allowedInquiryTypes));
  return unique.length > 0 ? unique : ['비교 분석', '근거 확인'];
}
