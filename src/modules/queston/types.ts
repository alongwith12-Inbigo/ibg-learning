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

export interface QuestOnAiPromptOptions {
  subject: string;
  grade: string;
  cardCount: number;
  referenceText: string;
  extraRequest: string;
}

export interface QuestOnPersistedState {
  lesson: QuestOnLesson;
  aiOptions: QuestOnAiPromptOptions;
}
