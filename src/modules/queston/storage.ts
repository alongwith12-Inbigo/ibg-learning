import {
  cloneSampleQuestOnLesson,
  DEFAULT_QUESTON_AI_OPTIONS,
} from './sampleLesson';
import {
  QuestOnAiPromptOptions,
  QuestOnCard,
  QuestOnDirectionMode,
  QuestOnInquiryType,
  QuestOnLesson,
  QuestOnLessonFormat,
  QuestOnMaterialComposition,
  QuestOnMaterialCreationMode,
  QuestOnPersistedState,
  QuestOnStudentLevel,
} from './types';

export const QUESTON_STORAGE_KEY = 'suup_studio:queston:state:v2';

const VALID_INQUIRY_TYPES: QuestOnInquiryType[] = [
  '원인 탐색',
  '비교 분석',
  '문제 해결',
  '근거 확인',
];

function sanitizeCards(cards: unknown, fallbackId: string): QuestOnCard[] {
  if (!Array.isArray(cards) || cards.length === 0) {
    return cloneSampleQuestOnLesson().cards;
  }
  return cards.slice(0, 6).map((c, idx) => {
    const item = (c && typeof c === 'object' ? c : {}) as Partial<QuestOnCard>;
    return {
      id: typeof item.id === 'string' && item.id ? item.id : `${fallbackId}-c${idx + 1}`,
      title: typeof item.title === 'string' ? item.title : '',
      source: typeof item.source === 'string' ? item.source : '',
      text: typeof item.text === 'string' ? item.text : '',
    };
  });
}

function parseStudentLevel(value: unknown): QuestOnStudentLevel {
  if (value === 'basic' || value === 'standard' || value === 'advanced') {
    return value;
  }
  return 'standard';
}

function parseLessonFormat(value: unknown): QuestOnLessonFormat {
  if (value === 'individual' || value === 'group' || value === 'debate') {
    return value;
  }
  return 'individual';
}

function parseDirectionMode(value: unknown): QuestOnDirectionMode {
  if (value === 'teacher_fixed' || value === 'student_free' || value === 'restricted') {
    return value;
  }
  return 'student_free';
}

function parseInquiryType(value: unknown): QuestOnInquiryType {
  if (
    value === '원인 탐색' ||
    value === '비교 분석' ||
    value === '문제 해결' ||
    value === '근거 확인'
  ) {
    return value;
  }
  return '비교 분석';
}

function parseAllowedInquiryTypes(value: unknown): QuestOnInquiryType[] {
  if (!Array.isArray(value)) return ['비교 분석', '근거 확인'];
  const filtered = value.filter((item): item is QuestOnInquiryType =>
    VALID_INQUIRY_TYPES.includes(item as QuestOnInquiryType)
  );
  const unique = Array.from(new Set(filtered));
  return unique.length > 0 ? unique : ['비교 분석', '근거 확인'];
}

function parseMaterialComposition(value: unknown): QuestOnMaterialComposition {
  if (
    value === 'auto' ||
    value === 'real_only' ||
    value === 'virtual_only' ||
    value === 'mixed'
  ) {
    return value;
  }
  return DEFAULT_QUESTON_AI_OPTIONS.materialComposition;
}

function parseMaterialMode(value: unknown): QuestOnMaterialCreationMode {
  return value === 'manual' ? 'manual' : 'ai';
}

export function loadQuestOnState(): QuestOnPersistedState {
  const fallback: QuestOnPersistedState = {
    lesson: cloneSampleQuestOnLesson(),
    aiOptions: { ...DEFAULT_QUESTON_AI_OPTIONS },
    materialMode: 'ai',
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(QUESTON_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<QuestOnPersistedState>;
    const rawLesson = parsed.lesson as Partial<QuestOnLesson> | undefined;
    if (!rawLesson || typeof rawLesson !== 'object') {
      return fallback;
    }

    // Legacy migration: previously subject/grade/learningGoal/studentLevel/extraRequest lived on aiOptions
    const legacyAi = (parsed.aiOptions ?? {}) as Record<string, unknown>;

    const lessonId =
      typeof rawLesson.id === 'string' && rawLesson.id.trim()
        ? rawLesson.id.trim()
        : `queston-${Date.now()}`;

    const lesson: QuestOnLesson = {
      id: lessonId,
      title: typeof rawLesson.title === 'string' ? rawLesson.title : '',
      subject:
        typeof rawLesson.subject === 'string'
          ? rawLesson.subject
          : typeof legacyAi.subject === 'string'
            ? legacyAi.subject
            : '',
      grade:
        typeof rawLesson.grade === 'string'
          ? rawLesson.grade
          : typeof legacyAi.grade === 'string'
            ? legacyAi.grade
            : '',
      topic: typeof rawLesson.topic === 'string' ? rawLesson.topic : '',
      learningGoal:
        typeof rawLesson.learningGoal === 'string'
          ? rawLesson.learningGoal
          : typeof legacyAi.learningGoal === 'string'
            ? legacyAi.learningGoal
            : '',
      studentLevel: parseStudentLevel(rawLesson.studentLevel ?? legacyAi.studentLevel),
      lessonFormat: parseLessonFormat(rawLesson.lessonFormat),
      context: typeof rawLesson.context === 'string' ? rawLesson.context : '',
      extraRequest:
        typeof rawLesson.extraRequest === 'string'
          ? rawLesson.extraRequest
          : typeof legacyAi.extraRequest === 'string'
            ? legacyAi.extraRequest
            : '',
      directionMode: parseDirectionMode(rawLesson.directionMode),
      fixedInquiryType: parseInquiryType(rawLesson.fixedInquiryType),
      allowedInquiryTypes: parseAllowedInquiryTypes(rawLesson.allowedInquiryTypes),
      virtualNotice:
        typeof rawLesson.virtualNotice === 'boolean' ? rawLesson.virtualNotice : true,
      cards: sanitizeCards(rawLesson.cards, lessonId),
    };

    const cardCountNum = Number(legacyAi.cardCount);
    const aiOptions: QuestOnAiPromptOptions = {
      creationMode: legacyAi.creationMode === 'direct' ? 'direct' : 'collaborative',
      cardCount:
        Number.isFinite(cardCountNum) && cardCountNum >= 2 && cardCountNum <= 6
          ? Math.round(cardCountNum)
          : DEFAULT_QUESTON_AI_OPTIONS.cardCount,
      materialComposition: parseMaterialComposition(legacyAi.materialComposition),
      referenceText:
        typeof legacyAi.referenceText === 'string' ? legacyAi.referenceText : '',
    };

    return {
      lesson,
      aiOptions,
      materialMode: parseMaterialMode(parsed.materialMode),
    };
  } catch {
    return fallback;
  }
}

export function saveQuestOnState(state: QuestOnPersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUESTON_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}
