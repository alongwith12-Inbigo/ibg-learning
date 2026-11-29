import type { AiCreationMode } from '../../shell/prompt/collaborativePrompt';

export type DeliveryMode = 'paste' | 'attach';

export type UsageScene = 'screen_share' | 'individual' | 'review_homework';

export type WebpageTypeId = 'summary' | 'quiz' | 'flashcard' | 'interactive';

export type SummaryStructure = 'original' | 'original_plus_summary' | 'summary_focus';
export type SummaryLayout = 'scroll' | 'tabs' | 'slides';
export type SummaryFeature = 'glossary' | 'accordion' | 'highlight' | 'quick_check';

export interface SummaryPageOptions {
  structure: SummaryStructure;
  layout: SummaryLayout;
  features: SummaryFeature[];
}

export type QuizQuestionType = 'mc4' | 'ox' | 'short_answer' | 'fill_blank' | 'matching';
export type QuizDifficulty = 'basic' | 'mixed' | 'advanced';
export type QuizGradingMode = 'immediate' | 'submit_all';
export type QuizExplanationMode = 'after_grade' | 'wrong_only' | 'answer_only';
export type QuizFeature = 'shuffle' | 'retry_wrong' | 'hint' | 'result_print' | 'timer';

export interface QuizPageOptions {
  questionTypes: QuizQuestionType[];
  questionCount: number;
  difficulty: QuizDifficulty;
  gradingMode: QuizGradingMode;
  explanationMode: QuizExplanationMode;
  autoAdvance: boolean;
  features: QuizFeature[];
}

export type FlashcardStructure = 'term_def' | 'q_a' | 'concept_ex';
export type FlashcardFeature = 'flip' | 'shuffle' | 'learned_mark' | 'quiz_mode' | 'list_view';

export interface FlashcardPageOptions {
  cardStructure: FlashcardStructure;
  cardCount: number;
  features: FlashcardFeature[];
}

export type InteractiveActivityType =
  | 'step_explain'
  | 'drag_classify'
  | 'order_sort'
  | 'simulation'
  | 'branching_story';

export interface InteractivePageOptions {
  activities: InteractiveActivityType[];
  activityIdea: string;
}

export type DesignMood = 'clean' | 'friendly' | 'calm_study' | 'vivid_focus';
export type TargetDevice = 'all' | 'pc_board' | 'mobile';
export type FontSizeOption = 'normal' | 'large';
export type ExtraElementId =
  | 'objectives_box'
  | 'toc_nav'
  | 'progress_bar'
  | 'self_check'
  | 'save_progress'
  | 'print_view'
  | 'dark_mode';

export interface CustomElementItem {
  id: string;
  text: string;
}

export interface WebpageMaterialInput {
  deliveryMode: DeliveryMode;
  title: string;
  content: string;
  attachmentDescription: string;
  subject: string;
  targetAudience: string;
  unitTopic: string;
  usageScene: UsageScene;
}

export interface WebpageTypeOptionsMap {
  summary: SummaryPageOptions;
  quiz: QuizPageOptions;
  flashcard: FlashcardPageOptions;
  interactive: InteractivePageOptions;
}

export interface WebpageDesignOptions {
  mood: DesignMood;
  targetDevice: TargetDevice;
  fontSize: FontSizeOption;
  colorRequest: string;
  extraElements: ExtraElementId[];
  customElements: CustomElementItem[];
  otherRequests: string;
}

export interface WebpageToolState {
  creationMode?: AiCreationMode;
  material: WebpageMaterialInput;
  selectedType: WebpageTypeId;
  typeOptions: WebpageTypeOptionsMap;
  design: WebpageDesignOptions;
}

export const WEBPAGE_TYPE_LABELS: Record<WebpageTypeId, string> = {
  summary: '자료 정리 페이지',
  quiz: '문제 풀이 페이지',
  flashcard: '개념 카드·플래시카드',
  interactive: '인터랙티브 학습',
};
