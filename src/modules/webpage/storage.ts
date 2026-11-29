import { WebpageToolState } from './types';

export const WEBPAGE_STORAGE_KEY = 'suup_studio:webpage:state:v2';

export function createDefaultWebpageState(): WebpageToolState {
  return {
    creationMode: 'collaborative',
    material: {
      deliveryMode: 'attach',
      title: '',
      content: '',
      attachmentDescription: '',
      subject: '',
      targetAudience: '',
      unitTopic: '',
      usageScene: 'screen_share',
    },
    selectedType: 'summary',
    typeOptions: {
      summary: {
        structure: 'original_plus_summary',
        layout: 'scroll',
        features: ['glossary', 'highlight'],
      },
      quiz: {
        questionTypes: ['mc4', 'ox'],
        questionCount: 10,
        difficulty: 'mixed',
        gradingMode: 'immediate',
        explanationMode: 'after_grade',
        autoAdvance: true,
        features: ['retry_wrong', 'result_print'],
      },
      flashcard: {
        cardStructure: 'term_def',
        cardCount: 15,
        features: ['flip', 'learned_mark', 'list_view'],
      },
      interactive: {
        activities: ['step_explain'],
        activityIdea: '',
      },
    },
    design: {
      mood: 'clean',
      targetDevice: 'all',
      fontSize: 'normal',
      colorRequest: '',
      extraElements: ['objectives_box', 'progress_bar'],
      customElements: [],
      otherRequests: '',
    },
  };
}

export function loadWebpageState(): WebpageToolState {
  const defaults = createDefaultWebpageState();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(WEBPAGE_STORAGE_KEY);
    if (!raw) return defaults;

    const parsed = JSON.parse(raw) as Partial<WebpageToolState>;
    if (!parsed || typeof parsed !== 'object') return defaults;

    return {
      creationMode: parsed.creationMode === 'direct' ? 'direct' : 'collaborative',
      material: {
        ...defaults.material,
        ...(parsed.material ?? {}),
        deliveryMode: 'attach',
      },
      selectedType:
        parsed.selectedType === 'summary' ||
        parsed.selectedType === 'quiz' ||
        parsed.selectedType === 'flashcard' ||
        parsed.selectedType === 'interactive'
          ? parsed.selectedType
          : defaults.selectedType,
      typeOptions: {
        summary: {
          ...defaults.typeOptions.summary,
          ...(parsed.typeOptions?.summary ?? {}),
          features: Array.isArray(parsed.typeOptions?.summary?.features)
            ? parsed.typeOptions.summary.features
            : defaults.typeOptions.summary.features,
        },
        quiz: {
          ...defaults.typeOptions.quiz,
          ...(parsed.typeOptions?.quiz ?? {}),
          autoAdvance:
            typeof parsed.typeOptions?.quiz?.autoAdvance === 'boolean'
              ? parsed.typeOptions.quiz.autoAdvance
              : defaults.typeOptions.quiz.autoAdvance,
          questionTypes: Array.isArray(parsed.typeOptions?.quiz?.questionTypes)
            ? parsed.typeOptions.quiz.questionTypes
            : defaults.typeOptions.quiz.questionTypes,
          features: Array.isArray(parsed.typeOptions?.quiz?.features)
            ? parsed.typeOptions.quiz.features
            : defaults.typeOptions.quiz.features,
        },
        flashcard: {
          ...defaults.typeOptions.flashcard,
          ...(parsed.typeOptions?.flashcard ?? {}),
          features: Array.isArray(parsed.typeOptions?.flashcard?.features)
            ? parsed.typeOptions.flashcard.features
            : defaults.typeOptions.flashcard.features,
        },
        interactive: {
          ...defaults.typeOptions.interactive,
          ...(parsed.typeOptions?.interactive ?? {}),
          activities: Array.isArray(parsed.typeOptions?.interactive?.activities)
            ? parsed.typeOptions.interactive.activities
            : defaults.typeOptions.interactive.activities,
        },
      },
      design: {
        ...defaults.design,
        ...(parsed.design ?? {}),
        extraElements: Array.isArray(parsed.design?.extraElements)
          ? parsed.design.extraElements
          : defaults.design.extraElements,
        customElements: Array.isArray(parsed.design?.customElements)
          ? parsed.design.customElements
          : defaults.design.customElements,
      },
    };
  } catch {
    return defaults;
  }
}

export function saveWebpageState(state: WebpageToolState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WEBPAGE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode issues
  }
}
