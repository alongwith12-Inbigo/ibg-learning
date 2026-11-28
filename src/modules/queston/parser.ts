import { QuestOnCard, QuestOnLesson } from './types';

export interface QuestOnParseResult {
  ok: boolean;
  lesson?: QuestOnLesson;
  error?: string;
  warning?: string;
}

function extractJsonText(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fence ? fence[1].trim() : trimmed;

  const first = candidate.indexOf('{');
  const last = candidate.lastIndexOf('}');
  if (first === -1 || last === -1 || last <= first) return null;
  return candidate.slice(first, last + 1);
}

export function parseQuestOnAiResult(rawText: string): QuestOnParseResult {
  const jsonText = extractJsonText(rawText);
  if (!jsonText) {
    return {
      ok: false,
      error:
        '붙여넣은 내용에서 JSON({ ... }) 형식을 찾지 못했습니다. AI 응답 전체를 다시 복사해 붙여넣어 주세요.',
    };
  }

  let parsed: Record<string, unknown>;
  try {
    const raw: unknown = JSON.parse(jsonText);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return {
        ok: false,
        error: 'JSON 최상위 구조가 객체({ ... }) 형태여야 합니다.',
      };
    }
    parsed = raw as Record<string, unknown>;
  } catch {
    return {
      ok: false,
      error:
        'JSON 구문이 올바르지 않거나 중간에 끊겼습니다. AI가 응답을 끝까지 작성했는지 확인해 주세요.',
    };
  }

  // 다른 도구용 JSON 차단
  if (
    'documentType' in parsed ||
    'readingWorksheet' in parsed ||
    'vocationalProject' in parsed ||
    'readingSection' in parsed ||
    'basicInfoSection' in parsed ||
    'sessionsSection' in parsed
  ) {
    return {
      ok: false,
      error:
        '다른 도구용 결과입니다. QUEST ON 탐구 활동용 JSON({ title, topic, context, cards })만 반영할 수 있습니다.',
    };
  }

  if (!Array.isArray(parsed.cards) || parsed.cards.length < 2) {
    return {
      ok: false,
      error:
        '자료 카드(cards)가 2장 미만입니다. 최소 2장 이상의 자료 카드가 포함된 결과를 붙여넣어 주세요.',
    };
  }

  let warning: string | undefined;
  let rawCards = parsed.cards;
  if (rawCards.length > 6) {
    rawCards = rawCards.slice(0, 6);
    warning = '자료 카드가 6장을 초과하여 앞의 6장까지만 반영했습니다.';
  }

  const lessonId = `queston-${Date.now()}`;
  const cards: QuestOnCard[] = rawCards.map((item, idx) => {
    const c = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return {
      id: `${lessonId}-c${idx + 1}`,
      title: typeof c.title === 'string' ? c.title.trim() : '',
      source: typeof c.source === 'string' ? c.source.trim() : '',
      text: typeof c.text === 'string' ? c.text.trim() : '',
    };
  });

  const validFilledCards = cards.filter((c) => c.title.length > 0 && c.text.length > 0);
  if (validFilledCards.length < 2) {
    return {
      ok: false,
      error: '제목과 내용이 모두 채워진 자료 카드가 2장 이상이어야 합니다.',
    };
  }

  const title = typeof parsed.title === 'string' ? parsed.title.trim() : '';
  const topic = typeof parsed.topic === 'string' ? parsed.topic.trim() : '';
  const context = typeof parsed.context === 'string' ? parsed.context.trim() : '';

  if (!title || !topic) {
    return {
      ok: false,
      error: '수업 제목(title)과 탐구 주제(topic)가 비어 있습니다. JSON 내용을 확인해 주세요.',
    };
  }

  return {
    ok: true,
    lesson: {
      id: lessonId,
      title,
      topic,
      context,
      virtualNotice:
        typeof parsed.virtualNotice === 'boolean' ? parsed.virtualNotice : true,
      cards,
    },
    warning,
  };
}
