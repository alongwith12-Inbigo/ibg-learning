import { QuestOnAiPromptOptions, QuestOnLesson } from './types';

export const SAMPLE_QUESTON_LESSON: QuestOnLesson = {
  id: 'queston-sample-ai-learning',
  title: 'AI 활용 학습, 어떻게 판단할까?',
  topic: 'AI를 활용한 학습은 효과적일까?',
  context:
    'AI 활용 학습의 장점과 한계를 탐구해 봅시다. 아래 세 가지 학습 사례를 읽고 자신의 주장을 뒷받침하거나 보완하는 근거를 직접 판별해 보세요.',
  virtualNotice: true,
  cards: [
    {
      id: 'card-1',
      title: '즉각적인 피드백',
      source: '가상 학습 사례 A',
      text: '고등학교 1학년 지수는 야간 자율학습 시간에 영어 서술형 문장을 작성한 뒤 생성형 AI에게 문법 오류와 어색한 표현을 질문했다. AI는 틀린 이유를 바로 설명해 주고 더 자연스러운 예문을 두 가지 제시해 주어 혼자서도 막힘없이 복습할 수 있었다. 다만 지수는 AI가 고쳐 준 문장이 교과서 평가 기준과 맞는지 다시 확인하며 노트에 정리했다.',
    },
    {
      id: 'card-2',
      title: '답변을 그대로 제출한 사례',
      source: '가상 학습 사례 B',
      text: '민준이는 수행평가 보고서를 작성할 시간이 부족하자 AI가 만들어 준 요약문과 통계 수치를 출처 확인 없이 그대로 복사해 제출했다. 발표 질의응답 시간에 선생님이 자료의 출처와 핵심 용어의 뜻을 묻자 민준이는 스스로 설명하지 못해 감점을 받았다. 이후 확인해 보니 AI가 제시한 일부 통계 연도와 기관명도 실제와 달랐다.',
    },
    {
      id: 'card-3',
      title: '서로 다른 활용 방식',
      source: '가상 학습 사례 C',
      text: '같은 모둠의 서연이와 태호는 사회 탐구 과제를 수행하면서 AI를 서로 다른 방식으로 활용했다. 서연이는 자신이 먼저 세운 가설에 대한 반론을 AI에게 물어보며 생각의 빈틈을 보완했고, 태호는 AI에게 주제와 결론을 모두 정해 달라고 요청했다. 결과물 평가에서는 질문과 검증 과정을 기록한 서연이의 자료가 더 높은 설득력을 얻었다.',
    },
  ],
};

export const DEFAULT_QUESTON_AI_OPTIONS: QuestOnAiPromptOptions = {
  subject: '공통·전공 교과',
  grade: '고등학교 1~2학년',
  learningGoal: '',
  studentLevel: 'standard',
  cardCount: 4,
  materialComposition: 'auto',
  referenceText: '',
  extraRequest: '',
};

export function createBlankQuestOnLesson(): QuestOnLesson {
  const uid = `queston-${Date.now()}`;
  return {
    id: uid,
    title: '',
    topic: '',
    context: '',
    virtualNotice: true,
    cards: [
      { id: `${uid}-c1`, title: '', source: '', text: '' },
      { id: `${uid}-c2`, title: '', source: '', text: '' },
    ],
  };
}

export function cloneSampleQuestOnLesson(): QuestOnLesson {
  return JSON.parse(JSON.stringify(SAMPLE_QUESTON_LESSON)) as QuestOnLesson;
}
