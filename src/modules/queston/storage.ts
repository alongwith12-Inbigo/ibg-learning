import {
  cloneSampleQuestOnLesson,
  DEFAULT_QUESTON_AI_OPTIONS,
} from './sampleLesson';
import {
  QuestOnAiPromptOptions,
  QuestOnCard,
  QuestOnLesson,
  QuestOnMaterialComposition,
  QuestOnMaterialCreationMode,
  QuestOnPersistedState,
  QuestOnStudentLevel,
} from './types';

export const QUESTON_STORAGE_KEY = 'suup_studio:queston:state:v2';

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
  return DEFAULT_QUESTON_AI_OPTIONS.studentLevel;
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

    const lessonId =
      typeof rawLesson.id === 'string' && rawLesson.id.trim()
        ? rawLesson.id.trim()
        : `queston-${Date.now()}`;

    const lesson: QuestOnLesson = {
      id: lessonId,
      title: typeof rawLesson.title === 'string' ? rawLesson.title : '',
      topic: typeof rawLesson.topic === 'string' ? rawLesson.topic : '',
      context: typeof rawLesson.context === 'string' ? rawLesson.context : '',
      virtualNotice:
        typeof rawLesson.virtualNotice === 'boolean' ? rawLesson.virtualNotice : true,
      cards: sanitizeCards(rawLesson.cards, lessonId),
    };

    const rawAi = (parsed.aiOptions ?? {}) as Partial<QuestOnAiPromptOptions>;
    const cardCountNum = Number(rawAi.cardCount);
    const aiOptions: QuestOnAiPromptOptions = {
      subject:
        typeof rawAi.subject === 'string'
          ? rawAi.subject
          : DEFAULT_QUESTON_AI_OPTIONS.subject,
      grade:
        typeof rawAi.grade === 'string' ? rawAi.grade : DEFAULT_QUESTON_AI_OPTIONS.grade,
      learningGoal: typeof rawAi.learningGoal === 'string' ? rawAi.learningGoal : '',
      studentLevel: parseStudentLevel(rawAi.studentLevel),
      cardCount:
        Number.isFinite(cardCountNum) && cardCountNum >= 2 && cardCountNum <= 6
          ? Math.round(cardCountNum)
          : DEFAULT_QUESTON_AI_OPTIONS.cardCount,
      materialComposition: parseMaterialComposition(rawAi.materialComposition),
      referenceText: typeof rawAi.referenceText === 'string' ? rawAi.referenceText : '',
      extraRequest: typeof rawAi.extraRequest === 'string' ? rawAi.extraRequest : '',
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
