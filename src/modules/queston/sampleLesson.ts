import { QuestOnAiPromptOptions, QuestOnLesson } from './types';

export interface QuestOnSubjectExample {
  id: string;
  subjectLabel: string;
  recommendedTypeLabel: string;
  lesson: QuestOnLesson;
}

export const QUESTON_SUBJECT_EXAMPLES: QuestOnSubjectExample[] = [
  {
    id: 'korean-headline',
    subjectLabel: '공통국어',
    recommendedTypeLabel: '비교 분석',
    lesson: {
      id: 'queston-ex-korean-headline',
      title: '같은 사건, 서로 다른 기사 제목 비교하기',
      subject: '공통국어',
      grade: '고등학교 1학년',
      topic: '같은 사건을 다룬 기사 제목은 왜 서로 다르게 쓰일까?',
      learningGoal:
        '보도 관점과 어휘 선택에 따른 기사 제목의 차이를 비교 기준을 세워 분석하고 매체 읽기 태도를 기른다.',
      studentLevel: 'standard',
      lessonFormat: 'group',
      context:
        '어느 지역 학교의 휴대폰 수거 규정을 둘러싼 동일한 보도 자료를 보고, 서로 다른 매체가 붙인 기사 제목과 요약을 읽어 봅시다. 어떤 표현을 선택했는지 비교하며 그 차이를 탐구해 보세요.',
      extraRequest: '',
      directionMode: 'teacher_fixed',
      fixedInquiryType: '비교 분석',
      allowedInquiryTypes: ['비교 분석', '근거 확인'],
      virtualNotice: true,
      cards: [
        {
          id: 'k-c1',
          title: '가상 기사 A: "수업 집중도 높이는 교실 휴대폰 보관제, 현장 호응 확산"',
          source: '가상 매체 자료 A (교육용 가상 사례)',
          text: 'A매체는 설문 응답 학생의 62%가 "수업 중 알림 방해가 줄었다"고 답한 부분을 제목에 전면에 배치했다. 본문에서도 교사 인터뷰를 먼저 인용하며 학습 분위기 개선 효과를 강조했다. 학생들의 불편 호소 내용은 마지막 문단에 한 줄로 간략히 언급했다.',
        },
        {
          id: 'k-c2',
          title: '가상 기사 B: "학생 자율권 침해 논란… 일괄 수거 강행에 반발 목소리"',
          source: '가상 매체 자료 B (교육용 가상 사례)',
          text: 'B매체는 같은 설문에서 38%의 학생이 "일방적 수거에 거부감을 느낀다"고 답한 점을 제목으로 뽑았다. "강행", "반발" 등 긴장감이 느껴지는 동사와 명사를 사용했고, 학생회 임원의 비판적 의견을 첫 문단에 실었다.',
        },
        {
          id: 'k-c3',
          title: '가상 보도자료 원문 요약: 학생·교사 설문 전체 결과',
          source: '가상 학교 설문 요약 (교육용 가상 사례)',
          text: '전교생 400명과 교사 35명을 대상으로 한 한 달 시범 운영 결과, 학생의 54%는 수업 집중에 도움이 되었다고 답했으나, 46%는 휴식 시간 연락 불편과 분실 우려를 지적했다. 교사들은 수업 진행이 수월해졌다는 의견과 보관·관리 부담이 늘었다는 의견이 함께 나왔다.',
        },
        {
          id: 'k-c4',
          title: '언론 제목의 기능과 독자 주목 효과',
          source: '국어 매체 읽기 해설 (교육용 재구성)',
          text: '기사 제목은 독자가 짧은 순간에 기사의 핵심을 파악하고 클릭이나 읽기를 결정하도록 돕는 장치다. 같은 사실이라도 어떤 수치를 앞세우고 어떤 단어를 고르느냐에 따라 독자가 사건을 긍정적 또는 갈등 중심으로 받아들일 수 있다.',
        },
      ],
    },
  },
  {
    id: 'info-ai-assessment',
    subjectLabel: '정보',
    recommendedTypeLabel: '근거 확인',
    lesson: {
      id: 'queston-ex-info-ai',
      title: 'AI를 활용한 수행평가, 어디까지 허용해야 할까?',
      subject: '정보',
      grade: '고등학교 1학년',
      topic: 'AI를 활용한 수행평가는 공정하고 학습에 도움이 될까?',
      learningGoal:
        'AI 활용 학습의 효과와 한계에 관한 주장을 근거 자료로 검증하고 책임 있는 활용 기준을 세운다.',
      studentLevel: 'standard',
      lessonFormat: 'debate',
      context:
        '최근 수업과 수행평가에서 생성형 AI를 사용하는 학생이 늘고 있습니다. 아래 자료를 읽고 AI 활용 수행평가에 대한 주장이 실제 근거로 얼마나 뒷받침되는지 따져 봅시다.',
      extraRequest: '',
      directionMode: 'restricted',
      fixedInquiryType: '근거 확인',
      allowedInquiryTypes: ['근거 확인', '비교 분석'],
      virtualNotice: true,
      cards: [
        {
          id: 'i-c1',
          title: '맞춤형 피드백을 통한 기초 개념 보완 사례',
          source: '가상 학습 사례 A (교육용 가상 사례)',
          text: '정보 수업에서 파이썬 반복문 오류를 스스로 찾지 못하던 학생이 AI에게 오류 원인 설명을 요청했다. AI가 줄 단위로 잘못된 조건식을 짚어 주자 학생이 스스로 코드를 고쳐 문제를 해결했다. 단, 학생은 최종 제출 시 AI에게 질문한 내용과 수정 과정을 함께 기록했다.',
        },
        {
          id: 'i-c2',
          title: '출처 확인 없는 복사·제출로 인한 오류 발생 사례',
          source: '가상 학습 사례 B (교육용 가상 사례)',
          text: '수행평가 보고서 마감 직전 AI가 써 준 통계와 법령 이름을 그대로 옮겨 적은 학생이 발표 질의응답에서 근거를 설명하지 못했다. 교사가 확인한 결과 해당 통계 연도와 기관명은 존재하지 않는 허구 정보였다. 이로 인해 평가의 공정성과 저작자 확인 문제가 제기되었다.',
        },
        {
          id: 'i-c3',
          title: '가상 학교 정보과 설문: 활용 방식에 따른 성취 차이',
          source: '가상 교실 관찰 기록 (교육용 가상 사례)',
          text: '같은 과제를 진행한 두 반 중 "초안 작성 전 아이디어 점검" 용도로만 AI를 쓴 반은 서술형 평가 평균이 소폭 상승했다. 반면 "완성 답안 생성" 위주로 활용한 학생이 많았던 집단은 지필 평가 응용 문항 정답률이 오히려 낮게 나타났다. 표본 수가 한 학교 두 개 반으로 제한적이라는 한계도 있다.',
        },
        {
          id: 'i-c4',
          title: '디지털 리터러시와 과정 중심 평가 기준',
          source: '정보윤리 수업 참고 (교육용 재구성)',
          text: '많은 학교에서는 AI 사용을 전면 금지하기보다 "사용 여부 공개, 프롬프트 기록 첨부, 사실 검증 책임"을 평가 기준에 포함하고 있다. 중요한 기준은 AI를 썼는가보다 학생이 내용을 이해하고 검증했는가라는 의견이 제시된다.',
        },
      ],
    },
  },
  {
    id: 'marketing-price',
    subjectLabel: '마케팅',
    recommendedTypeLabel: '원인 탐색',
    lesson: {
      id: 'queston-ex-marketing-price',
      title: '가격을 낮추면 매출은 반드시 증가할까?',
      subject: '마케팅',
      grade: '특성화고 2학년',
      topic: '상품 가격을 인하했는데도 매출이 늘지 않는 까닭은 무엇일까?',
      learningGoal:
        '가격 변화와 매출 사이의 단순 인과를 넘어 브랜드 이미지, 수요 탄력성, 경쟁 반응 등 복합 원인을 탐구한다.',
      studentLevel: 'standard',
      lessonFormat: 'individual',
      context:
        '학교 앞 매점과 동네 상점 사례를 바탕으로 가격 할인 정책의 실제 결과를 살펴봅시다. 가격을 내리면 손님이 늘 것이라는 예상과 다른 결과가 왜 나타나는지 원인을 파헤쳐 보세요.',
      extraRequest: '',
      directionMode: 'teacher_fixed',
      fixedInquiryType: '원인 탐색',
      allowedInquiryTypes: ['원인 탐색', '문제 해결'],
      virtualNotice: true,
      cards: [
        {
          id: 'm-c1',
          title: '가상 사례 A: 수제 샌드위치 가게의 30% 상시 할인 이후',
          source: '가상 상권 사례 A (교육용 가상 사례)',
          text: '동네 수제 샌드위치 가게는 손님을 늘리기 위해 6,000원짜리 메뉴를 4,200원으로 상시 할인했다. 첫 주에는 판매량이 25% 늘었지만, 두 달 뒤에는 오히려 매출이 할인 전보다 줄었다. 단골 고객 설문에서는 "재료가 예전보다 부실해진 것 같다"는 인식이 늘어난 것으로 나타났다.',
        },
        {
          id: 'm-c2',
          title: '가상 사례 B: 문구점 볼펜 가격 인하와 총매출 비교',
          source: '가상 상권 사례 B (교육용 가상 사례)',
          text: '학생들이 매일 쓰는 1,000원짜리 기본 볼펜을 800원으로 20% 인하하자 판매량은 10% 늘어나는 데 그쳤다. 가격은 20% 내려갔지만 판매 개수 증가폭이 10%에 머물러 총매출액(가격×수량)은 오히려 감소했다. 필수 소모품은 가격이 조금 내려도 한 사람이 갑자기 많이 사지 않기 때문이다.',
        },
        {
          id: 'm-c3',
          title: '가상 사례 C: 주변 경쟁점의 동시 가격 인하',
          source: '가상 상권 사례 C (교육용 가상 사례)',
          text: 'A음료점이 아메리카노 가격을 500원 내리자 바로 옆 B음료점도 사흘 만에 똑같이 500원을 인하했다. 두 가게 모두 손님 수는 비슷하게 유지되었지만 한 잔당 수익만 줄어들었다. 점주들은 할인 홍보 비용까지 겹쳐 영업이익이 감소했다고 밝혔다.',
        },
        {
          id: 'm-c4',
          title: '가상 사례 D: 한정 기간 묶음 할인으로 매출이 오른 경우',
          source: '가상 상권 사례 D (교육용 가상 사례)',
          text: '한편 학교 앞 분식점은 신학기 2주 동안만 "떡볶이+튀김 세트"를 15% 할인해 신규 학생 고객을 모았다. 기존 손님들도 세트로 추가 주문을 하면서 객단가와 총매출이 함께 올랐다. 할인 종료 후에도 새로 방문한 손님 일부가 단골로 남았다.',
        },
      ],
    },
  },
  {
    id: 'design-beauty-good',
    subjectLabel: '콘텐츠디자인',
    recommendedTypeLabel: '비교 분석',
    lesson: {
      id: 'queston-ex-content-design',
      title: '예쁜 디자인이 좋은 디자인일까?',
      subject: '콘텐츠디자인',
      grade: '고등학교 1~2학년',
      topic: '시각적으로 화려한 디자인과 사용하기 편한 디자인 중 무엇이 더 좋은 디자인일까?',
      learningGoal:
        '심미성과 사용성이라는 두 가지 관점을 비교하여 목적과 대상에 맞는 좋은 디자인의 기준을 세운다.',
      studentLevel: 'standard',
      lessonFormat: 'group',
      context:
        '학생들이 자주 접하는 포스터와 앱 화면 사례를 비교하며 "예쁜 디자인"과 "좋은 디자인"의 관계를 살펴봅시다. 어떤 기준으로 디자인의 가치를 판단할 수 있을까요?',
      extraRequest: '',
      directionMode: 'student_free',
      fixedInquiryType: '비교 분석',
      allowedInquiryTypes: ['원인 탐색', '비교 분석', '문제 해결', '근거 확인'],
      virtualNotice: true,
      cards: [
        {
          id: 'd-c1',
          title: '가상 사례 A: 화려한 학교 축제 포스터와 정보 누락',
          source: '가상 디자인 비평 A (교육용 가상 사례)',
          text: '동아리 홍보 포스터는 입체적인 네온 그래픽과 손글씨 스타일 서체로 시선을 한눈에 사로잡았다. 그러나 날짜와 장소 글씨가 배경 일러스트에 묻혀 지나가는 학생들이 신청 마감을 놓치는 일이 반복되었다. 결국 공지용 텍스트 안내문을 옆에 따로 붙여야 했다.',
        },
        {
          id: 'd-c2',
          title: '가상 사례 B: 단순하지만 찾기 쉬운 병원 안내 키오스크',
          source: '가상 디자인 비평 B (교육용 가상 사례)',
          text: '큰 글씨와 두 가지 색상만 사용한 병원 접수 화면은 장식 요소가 거의 없어 겉보기에 투박해 보인다. 하지만 처음 방문한 어르신들도 별도 도움 없이 30초 안에 접수 버튼을 찾았다. 디자인 평가에서는 높은 접근성과 실수 감소 효과를 인정받았다.',
        },
        {
          id: 'd-c3',
          title: '가상 사례 C: 브랜드 정체성을 살린 감성 패키지',
          source: '가상 디자인 비평 C (교육용 가상 사례)',
          text: '신규 수제 차 브랜드는 독특한 일러스트와 색감의 상자를 제작해 SNS에서 높은 관심을 얻었다. 기능이 비슷한 다른 제품보다 가격이 조금 높았지만 "선물하고 싶은 예쁜 패키지"라는 이유로 첫 달 목표 판매량을 넘겼다. 다만 뒷면 음용 안내 글씨가 너무 작다는 후기도 있었다.',
        },
        {
          id: 'd-c4',
          title: '시각 디자인에서의 심미성-사용성 효과',
          source: '디자인 기초 이론 (교육용 재구성)',
          text: '디자인 연구에서는 보기 좋고 정돈된 화면일수록 사용자가 기능을 더 긍정적으로 느끼는 "심미성-사용성 효과"가 보고되기도 한다. 그러나 기본적인 가독성과 목적 달성이 막히는 순간 아름다운 외형에 대한 호감도 빠르게 떨어지는 경향이 있다.',
        },
      ],
    },
  },
  {
    id: 'creative-festival-queue',
    subjectLabel: '창의적 체험활동',
    recommendedTypeLabel: '문제 해결',
    lesson: {
      id: 'queston-ex-creative-booth',
      title: '인기 축제 부스의 대기 문제를 어떻게 해결할까?',
      subject: '창의적 체험활동',
      grade: '중·고등학교 전 학년',
      topic: '학교 축제 인기 부스의 긴 대기 줄과 혼잡 문제를 어떻게 해결할 수 있을까?',
      learningGoal:
        '현장의 제약 조건과 참여자 입장을 함께 고려해 실현 가능한 문제 해결 방안을 설계한다.',
      studentLevel: 'standard',
      lessonFormat: 'group',
      context:
        '우리 반이 운영하는 인기 체험 부스에 점심시간마다 50명 넘는 줄이 몰려 안전사고와 불만이 생기고 있습니다. 아래 현장 자료를 읽고 현실적인 해결 방안을 찾아봅시다.',
      extraRequest: '',
      directionMode: 'teacher_fixed',
      fixedInquiryType: '문제 해결',
      allowedInquiryTypes: ['문제 해결', '원인 탐색'],
      virtualNotice: true,
      cards: [
        {
          id: 'f-c1',
          title: '가상 현장 기록: 체험 시간 7분과 좁은 복도 공간',
          source: '가상 축제 운영 일지 (교육용 가상 사례)',
          text: '인기 포토·굿즈 제작 부스는 한 번에 2명씩만 입장할 수 있고 1인당 체험 시간이 평균 7분 걸린다. 부스 앞 복도 폭이 2.5m로 좁아 20명 이상 줄을 서면 옆 반 이동 통로까지 막히게 된다. 교실 내부 좌석은 더 늘리기 어려운 상황이다.',
        },
        {
          id: 'f-c2',
          title: '학생회 및 방문 학생들의 서로 다른 불만',
          source: '가상 참여자 인터뷰 (교육용 가상 사례)',
          text: '방문 학생들은 "30분 넘게 기다렸는데 재료가 떨어져 못 했다"며 속상해했다. 반면 부스 운영 학생들은 "쉬는 시간 없이 계속 안내하느라 밥도 못 먹었다"고 호소했고, 옆 반 학생들은 시끄러운 대기 줄 때문에 불편을 겪었다.',
        },
        {
          id: 'f-c3',
          title: '대안 후보 1: 시간대별 종이 번호표 사전 배부',
          source: '가상 운영 회의 메모 A (교육용 가상 사례)',
          text: '아침과 점심 시작 전에 15분 단위 번호표를 미리 나눠 주면 복도에 길게 줄 설 필요가 없어진다. 하지만 번호표를 받은 학생이 제시간에 오지 않는 "노쇼"가 생기거나, 초반에 번호표가 매진되면 늦게 온 학생들이 참여할 기회를 아예 잃는다는 단점이 있다.',
        },
        {
          id: 'f-c4',
          title: '대안 후보 2: 체험 과정 단순화 및 대기 코너 분리',
          source: '가상 운영 회의 메모 B (교육용 가상 사례)',
          text: '고르기 단계를 미리 복도 안내판에서 정해 들어오게 하면 체험 시간을 7분에서 4분으로 줄여 더 많은 학생을 받을 수 있다. 다만 핵심 꾸미기 시간이 줄어들어 체험 만족도가 다소 낮아질 수 있고, 추가 안내 도우미 1~2명이 더 필요하다.',
        },
      ],
    },
  },
];

export const SAMPLE_QUESTON_LESSON: QuestOnLesson = QUESTON_SUBJECT_EXAMPLES[1].lesson;

export const DEFAULT_QUESTON_AI_OPTIONS: QuestOnAiPromptOptions = {
  creationMode: 'collaborative',
  cardCount: 4,
  materialComposition: 'auto',
  referenceText: '',
};

export function createBlankQuestOnLesson(): QuestOnLesson {
  const uid = `queston-${Date.now()}`;
  return {
    id: uid,
    title: '',
    subject: '',
    grade: '',
    topic: '',
    learningGoal: '',
    studentLevel: 'standard',
    lessonFormat: 'individual',
    context: '',
    extraRequest: '',
    directionMode: 'student_free',
    fixedInquiryType: '비교 분석',
    allowedInquiryTypes: ['비교 분석', '근거 확인'],
    virtualNotice: true,
    cards: [
      { id: `${uid}-c1`, title: '', source: '', text: '' },
      { id: `${uid}-c2`, title: '', source: '', text: '' },
    ],
  };
}

export function cloneSampleQuestOnLesson(exampleId?: string): QuestOnLesson {
  const found = exampleId
    ? QUESTON_SUBJECT_EXAMPLES.find((ex) => ex.id === exampleId)
    : undefined;
  const target = found ? found.lesson : SAMPLE_QUESTON_LESSON;
  return JSON.parse(JSON.stringify(target)) as QuestOnLesson;
}
