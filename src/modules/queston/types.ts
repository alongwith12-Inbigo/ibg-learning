export interface QuestOnCard {
  id: string;
  title: string;
  source: string;
  text: string;
}

export interface QuestOnLesson {
  id: string;
  title: string;
  topic: string;
  context: string;
  virtualNotice: boolean;
  cards: QuestOnCard[];
}

export type QuestOnStudentLevel = 'basic' | 'standard' | 'advanced';

export type QuestOnMaterialComposition =
  | 'auto'
  | 'real_only'
  | 'virtual_only'
  | 'mixed';

export type QuestOnMaterialCreationMode = 'ai' | 'manual';

export interface QuestOnAiPromptOptions {
  subject: string;
  grade: string;
  learningGoal: string;
  studentLevel: QuestOnStudentLevel;
  cardCount: number;
  materialComposition: QuestOnMaterialComposition;
  referenceText: string;
  extraRequest: string;
}

export interface QuestOnPersistedState {
  lesson: QuestOnLesson;
  aiOptions: QuestOnAiPromptOptions;
  materialMode?: QuestOnMaterialCreationMode;
}
