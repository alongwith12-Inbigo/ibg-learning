import { QuestOnCard } from './types';

export interface QuestOnParsedPayload {
  title: string;
  topic: string;
  context: string;
  virtualNotice: boolean;
  cards: QuestOnCard[];
}

export interface QuestOnParseResult {
  ok: boolean;
  payload?: QuestOnParsedPayload;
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

function stripUnsafeControlChars(str: string): string {
  return str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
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
    const raw: unknown = JSON.parse(stripUnsafeControlChars(jsonText));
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

  const uidBase = `queston-ai-${Date.now()}`;
  const cards: QuestOnCard[] = rawCards.map((item, idx) => {
    const c = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const bodyOrText =
      typeof c.body === 'string'
        ? c.body.trim()
        : typeof c.text === 'string'
          ? c.text.trim()
          : '';
    return {
      id: `${uidBase}-c${idx + 1}`,
      title: typeof c.title === 'string' ? c.title.trim() : '',
      source: typeof c.source === 'string' ? c.source.trim() : '',
      text: bodyOrText,
    };
  });

  const missingCardIndexes = cards
    .map((c, idx) => (!c.title || !c.text ? idx + 1 : null))
    .filter((v): v is number => v !== null);

  if (missingCardIndexes.length > 0) {
    return {
      ok: false,
      error: `${missingCardIndexes.join(', ')}번 자료 카드의 제목 또는 본문이 비어 있습니다. AI 결과를 확인해 주세요.`,
    };
  }

  const title = typeof parsed.title === 'string' ? parsed.title.trim() : '';
  const topic = typeof parsed.topic === 'string' ? parsed.topic.trim() : '';
  const context = typeof parsed.context === 'string' ? parsed.context.trim() : '';

  if (!title && !topic && cards.length < 2) {
    return {
      ok: false,
      error: '활동지 제목과 탐구 주제가 비어 있습니다. JSON 내용을 확인해 주세요.',
    };
  }

  return {
    ok: true,
    payload: {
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
