import {
  AiCreationMode,
  buildCollaborativeWorkflowSection,
} from '../../shell/prompt/collaborativePrompt';
import {
  DesignMood,
  ExtraElementId,
  FlashcardFeature,
  FlashcardStructure,
  InteractiveActivityType,
  QuizDifficulty,
  QuizExplanationMode,
  QuizFeature,
  QuizGradingMode,
  QuizQuestionType,
  SummaryFeature,
  SummaryLayout,
  SummaryStructure,
  TargetDevice,
  UsageScene,
  WEBPAGE_TYPE_LABELS,
  WebpageToolState,
  WebpageTypeId,
} from './types';

const TYPE_DESCRIPTIONS: Record<WebpageTypeId, string> = {
  summary: '학생들이 핵심 개념과 학습자료 원문을 체계적으로 읽고 정리할 수 있는 자료 정리 웹페이지',
  quiz: '학습자료에 근거한 문항을 풀고 즉시 채점·해설을 확인할 수 있는 문제 풀이 웹페이지',
  flashcard: '핵심 용어나 개념을 앞·뒤 카드로 뒤집으며 반복 암기할 수 있는 개념 카드·플래시카드 페이지',
  interactive: '단계별 탐색, 분류, 순서 맞추기 등 학생이 직접 클릭·조작하며 익히는 인터랙티브 학습 페이지',
};

const SCENE_INSTRUCTIONS: Record<UsageScene, string> = {
  screen_share:
    '수업 중 화면 공유용(교사가 전자칠판이나 대형 모니터로 띄워 설명할 때 한눈에 들어오도록 여백과 본문 글자 대비를 넉넉히 구성)',
  individual:
    '학생 개별 학습용(학생이 태블릿이나 노트북에서 혼자 차근차근 따라가며 조작할 수 있게 친절한 안내 문구 포함)',
  review_homework:
    '복습·과제용(수업 후 혼자 복습할 때 핵심 확인과 마무리 점검까지 스스로 마칠 수 있게 구성)',
};

const SUMMARY_STRUCTURE_TEXT: Record<SummaryStructure, string> = {
  original: '학습자료의 원문을 빠짐없이 그대로 살려 읽기 편한 단락과 표로 배치하세요.',
  original_plus_summary: '학습자료 원문을 충실히 제시하되, 각 단원·문단마다 한눈에 보이는 핵심 요약 상자를 함께 배치하세요.',
  summary_focus: '학습자료의 핵심 개념과 요점을 중심으로 구조화해 한눈에 파악되도록 정리하세요.',
};

const SUMMARY_LAYOUT_TEXT: Record<SummaryLayout, string> = {
  scroll: '한 페이지에서 위에서 아래로 자연스럽게 스크롤하며 읽는 구조로 만드세요.',
  tabs: '단원이나 주제별 탭 버튼을 눌러 영역을 전환하며 보는 구조로 만드세요.',
  slides: '이전/다음 버튼을 눌러 슬라이드나 카드 넘기듯 한 화면씩 넘겨 보는 구조로 만드세요.',
};

const SUMMARY_FEATURE_TEXT: Record<SummaryFeature, string> = {
  glossary: '어려운 용어나 핵심 개념을 클릭·터치하면 뜻풀이가 열리는 용어 풀이 기능을 넣으세요.',
  accordion: '세부 설명이나 예시를 접고 펼칠 수 있는 토글(아코디언) 영역을 넣으세요.',
  highlight: '꼭 기억해야 할 핵심 문장이나 키워드를 시각적으로 강조 표시하세요.',
  quick_check: '학습을 마친 뒤 간단히 확인할 수 있는 짧은 이해 확인 질문을 2~3개 넣으세요.',
};

const QUIZ_TYPE_LABELS: Record<QuizQuestionType, string> = {
  mc4: '객관식 4지선다',
  ox: 'OX 퀴즈',
  short_answer: '단답형',
  fill_blank: '빈칸 채우기',
  matching: '짝 맞추기',
};

const QUIZ_DIFFICULTY_TEXT: Record<QuizDifficulty, string> = {
  basic: '기초 수준(자료의 핵심 사실과 기본 개념 확인 중심)',
  mixed: '기초~응용 혼합(기본 확인 문항과 자료 비교·적용 문항을 균형 있게 배분)',
  advanced: '응용·심화 수준(자료 근거를 바탕으로 조건을 따지고 판단하는 문항 중심)',
};

const QUIZ_GRADING_TEXT: Record<QuizGradingMode, string> = {
  immediate:
    '한 화면에 한 문제씩 보여 주고, 별도의 "정답 확인" 버튼 없이 학생이 객관식·OX 답안을 선택하는 즉시 자동으로 채점 결과(정오답·해설)를 바로 표시하세요. (단답형·빈칸 채우기는 입력 후 Enter 또는 확인 시 즉시 채점)',
  submit_all:
    '모든 문제를 다 푼 뒤 마지막에 "제출하고 채점하기" 버튼을 눌렀을 때 한꺼번에 채점하세요.',
};

const QUIZ_EXPLANATION_TEXT: Record<QuizExplanationMode, string> = {
  after_grade: '채점 후 모든 문항에 대한 해설과 학습자료 근거를 보여 주세요.',
  wrong_only: '틀린 문제에 대해서만 왜 오답인지 해설과 정답을 친절하게 보여 주세요.',
  answer_only: '별도의 긴 해설 없이 정답 여부와 정답만 깔끔하게 보여 주세요.',
};

const QUIZ_FEATURE_TEXT: Record<QuizFeature, string> = {
  shuffle: '문제 순서를 무작위로 섞어서 풀 수 있는 옵션을 제공하세요.',
  retry_wrong: '채점 결과 화면에서 "틀린 문제만 다시 풀기" 버튼을 제공하세요.',
  hint: '문제를 풀기 전 참고할 수 있는 "힌트 보기" 버튼을 문항마다 넣으세요.',
  result_print: '총점·정오답 요약 결과 화면과 브라우저 인쇄/PDF 저장 버튼을 제공하세요.',
  timer: '화면 상단에 풀이 경과 시간(또는 제한 시간) 표시 기능을 넣으세요.',
};

const FLASHCARD_STRUCT_TEXT: Record<FlashcardStructure, string> = {
  term_def: '앞면에는 핵심 용어, 뒷면에는 쉬운 뜻풀이와 핵심 포인트를 배치하세요.',
  q_a: '앞면에는 확인 질문, 뒷면에는 학습자료에 근거한 명확한 답변을 배치하세요.',
  concept_ex: '앞면에는 핵심 개념, 뒷면에는 학습자료 속 구체적 예시·적용 사례를 배치하세요.',
};

const FLASHCARD_FEATURE_TEXT: Record<FlashcardFeature, string> = {
  flip: '카드를 클릭하거나 Enter/Space 키를 누르면 앞면과 뒷면이 부드럽게 뒤집히도록 구현하세요.',
  shuffle: '카드 순서를 무작위로 섞는 "카드 섞기" 버튼을 넣으세요.',
  learned_mark: '카드마다 "외웠어요 / 다시 볼래요" 표시 버튼과 외운 카드 개수를 보여 주세요.',
  quiz_mode: '카드의 내용을 바탕으로 간단히 뜻을 맞혀 보는 퀴즈 전환 모드를 넣으세요.',
  list_view: '전체 카드를 한눈에 훑어볼 수 있는 "전체 목록 보기" 전환 버튼을 넣으세요.',
};

const INTERACTIVE_ACTIVITY_TEXT: Record<InteractiveActivityType, string> = {
  step_explain: '단계별 탐색 활동: 다음 단계 버튼을 누르며 원리나 과정을 순서대로 확인하고 핵심 질문을 풀도록 만드세요.',
  drag_classify: '분류하기 활동: 카드를 알맞은 범주 상자로 옮기거나(마우스 드래그와 클릭 선택 모두 지원) 분류한 뒤 정답을 확인하도록 만드세요.',
  order_sort: '순서 맞추기 활동: 섞여 있는 절차나 흐름 카드를 올바른 순서대로 배열(위/아래 버튼 포함)하고 확인하도록 만드세요.',
  simulation: '조작·시뮬레이션 활동: 학생이 조건 버튼이나 슬라이더를 바꾸면 결과 수치나 상태 설명이 즉시 달라지는 시뮬레이션을 만드세요.',
  branching_story: '선택형 상황극 활동: 실제와 비슷한 문제 상황에서 선택지를 고르면 그에 따른 결과와 피드백이 이어지는 활동을 만드세요.',
};

const MOOD_TEXT: Record<DesignMood, string> = {
  clean: '깔끔하고 정돈된 문서형 디자인(밝은 흰색 카드, 절제된 테두리, 높은 가독성)',
  friendly: '친근하고 따뜻한 학습형 디자인(부드러운 색감과 안내 말투, 부담 없는 카드 구성)',
  calm_study: '눈이 편한 차분한 학습형 디자인(눈부심을 줄인 차분한 배경과 집중하기 좋은 배색)',
  vivid_focus: '핵심이 또렷한 선명한 강조형 디자인(중요 버튼과 핵심 포인트가 명확히 구분되는 대비)',
};

const DEVICE_TEXT: Record<TargetDevice, string> = {
  all: 'PC·태블릿·스마트폰 모두에서 어색함 없이 반응형으로 보이도록 설계하세요.',
  pc_board: 'PC와 전자칠판 대형 화면 중심으로 넓은 화면을 효율적으로 활용하되 좁은 창에서도 깨지지 않게 만드세요.',
  mobile: '스마트폰 세로 화면 중심으로 터치 버튼 크기(최소 44px 이상)와 한 손 조작을 우선으로 설계하세요.',
};

const EXTRA_ELEMENT_TEXT: Record<ExtraElementId, string> = {
  objectives_box: '페이지 상단에 이번 수업의 "학습 목표 상자"를 배치하세요.',
  toc_nav: '원하는 영역으로 바로 이동할 수 있는 "목차·바로가기" 메뉴를 넣으세요.',
  progress_bar: '학습 진행률을 퍼센트나 단계 막대로 보여 주는 "진도 표시"를 넣으세요.',
  self_check: '페이지 마지막에 학생이 스스로 점검하는 "마무리 자기 점검" 체크리스트를 넣으세요.',
  save_progress: '새로고침해도 학생의 진행 상황이 유지되도록 브라우저 localStorage "진행 상황 저장" 기능을 넣으세요.',
  print_view: '불필요한 버튼을 숨기고 깔끔하게 인쇄하거나 PDF로 저장할 수 있는 "인쇄용 화면"(@media print + 인쇄 버튼)을 넣으세요.',
  dark_mode: '화면 상단에서 밝은 화면과 어두운 화면을 바꿀 수 있는 "어두운 화면 전환" 버튼을 넣으세요.',
};

function buildTypeSpecificConditions(state: WebpageToolState): string[] {
  const { selectedType, typeOptions } = state;

  if (selectedType === 'summary') {
    const o = typeOptions.summary;
    const lines = [
      `- 내용 구성: ${SUMMARY_STRUCTURE_TEXT[o.structure]}`,
      `- 화면 배치: ${SUMMARY_LAYOUT_TEXT[o.layout]}`,
    ];
    if (o.features.length > 0) {
      lines.push('- 포함 기능:');
      o.features.forEach((f) => lines.push(`  · ${SUMMARY_FEATURE_TEXT[f]}`));
    }
    return lines;
  }

  if (selectedType === 'quiz') {
    const o = typeOptions.quiz;
    const typeNames =
      o.questionTypes.length > 0
        ? o.questionTypes.map((t) => QUIZ_TYPE_LABELS[t]).join(', ')
        : '객관식 4지선다';
    const lines = [
      `- 출제 문제 유형: ${typeNames} (고른 유형을 균형 있게 섞어 출제)`,
      `- 총 문항 수: 정확히 ${Math.min(Math.max(o.questionCount || 10, 1), 50)}문항`,
      `- 난이도: ${QUIZ_DIFFICULTY_TEXT[o.difficulty]}`,
      `- 채점 방식: ${QUIZ_GRADING_TEXT[o.gradingMode]}`,
      `- 해설 제공: ${QUIZ_EXPLANATION_TEXT[o.explanationMode]}`,
      ...(o.autoAdvance
        ? [
            o.gradingMode === 'immediate'
              ? '- 자동 진행: 학생이 답안을 선택하면 즉시 자동 채점 결과를 보여 준 뒤, 약 1.2~1.5초 후(해설이 없으면 약 0.7초 후) 자동으로 다음 문제로 넘어가게 구현하세요. (마지막 문제 뒤에는 결과 화면으로 자동 이동, 필요 시 "바로 다음" 버튼도 함께 제공)'
              : '- 자동 진행: 한 화면에 한 문제씩 제시하고, 학생이 객관식·OX 답안을 선택하면 바로 다음 문제로 자동 이동하게 구현하세요. (마지막 문제 선택 후에는 "제출하고 채점하기" 버튼 강조)',
          ]
        : []),
      '- 데이터 분리 원칙: 모든 문제 데이터를 코드 위쪽의 단일 JavaScript 배열 하나(예: `const QUIZ_DATA = [...]`)에 모아, 코딩을 모르는 교사도 문항·정답·해설을 쉽게 고칠 수 있게 작성하세요.',
      '- 출제 근거 원칙: 모든 문제는 반드시 제공된 학습자료에서 직접 근거를 찾을 수 있는 내용으로만 출제하세요.',
    ];
    if (o.features.length > 0) {
      lines.push('- 추가 기능:');
      o.features.forEach((f) => lines.push(`  · ${QUIZ_FEATURE_TEXT[f]}`));
    }
    return lines;
  }

  if (selectedType === 'flashcard') {
    const o = typeOptions.flashcard;
    const lines = [
      `- 카드 구성: ${FLASHCARD_STRUCT_TEXT[o.cardStructure]}`,
      `- 총 카드 수: 정확히 ${Math.min(Math.max(o.cardCount || 15, 1), 60)}장`,
      '- 데이터 분리 원칙: 모든 카드 데이터를 코드 위쪽의 단일 JavaScript 배열 하나(예: `const FLASHCARDS = [...]`)에 모아 교사가 카드 내용만 손쉽게 수정·추가할 수 있게 작성하세요.',
    ];
    if (o.features.length > 0) {
      lines.push('- 포함 기능:');
      o.features.forEach((f) => lines.push(`  · ${FLASHCARD_FEATURE_TEXT[f]}`));
    }
    return lines;
  }

  // interactive
  const o = typeOptions.interactive;
  const lines: string[] = [];
  if (o.activities.length > 0) {
    lines.push('- 구현할 인터랙티브 활동:');
    o.activities.forEach((act) => lines.push(`  · ${INTERACTIVE_ACTIVITY_TEXT[act]}`));
  } else {
    lines.push(`- 구현할 인터랙티브 활동: ${INTERACTIVE_ACTIVITY_TEXT.step_explain}`);
  }
  if (o.activityIdea.trim()) {
    lines.push(`- 교사의 활동 아이디어 (반드시 반영): ${o.activityIdea.trim()}`);
  }
  lines.push('- 모바일/터치 접근성: 드래그 기능 사용 시 터치 기기와 키보드에서도 클릭·버튼으로 동일하게 조작할 수 있는 대체 조작을 반드시 함께 넣으세요.');
  return lines;
}

export function buildWebpageGenerationPrompt(state: WebpageToolState): string {
  const { material, selectedType, design } = state;
  const typeLabel = WEBPAGE_TYPE_LABELS[selectedType];

  const subject = material.subject.trim() || '교사가 제공한 학습자료의 교과';
  const targetAudience = material.targetAudience.trim() || '중·고등학생';
  const unitTopic = material.unitTopic.trim() || material.title.trim() || '학습자료 핵심 단원';
  const materialTitle = material.title.trim() || unitTopic;

  const typeConditions = buildTypeSpecificConditions(state).join('\n');

  const extraLines: string[] = [];
  design.extraElements.forEach((el) => {
    extraLines.push(`- ${EXTRA_ELEMENT_TEXT[el]}`);
  });
  design.customElements
    .map((c) => c.text.trim())
    .filter(Boolean)
    .forEach((text) => {
      extraLines.push(`- ${text} (교사 요청)`);
    });
  if (design.otherRequests.trim()) {
    extraLines.push(`- 그 밖의 요청: ${design.otherRequests.trim()} (교사 요청)`);
  }
  if (extraLines.length === 0) {
    extraLines.push('- 별도 추가 요소 없이 핵심 학습 기능에 집중해 간결하게 구성하세요.');
  }

  const attachmentMemo = material.attachmentDescription.trim();
  const materialLines = [
    '이 프롬프트와 함께 **학습자료 파일(PDF·한글·워드 등) 또는 학습자료 내용**을 첨부했습니다.',
    '- 첨부된 학습자료를 처음부터 끝까지 모두 읽고 내용을 정확히 반영해 주세요.',
    '- 만약 첨부 자료가 보이지 않거나 내용을 읽을 수 없다면, **코드를 먼저 작성하지 말고 "첨부 파일을 읽을 수 없습니다"라고 먼저 알려 주세요.**',
    `- 자료 제목: ${materialTitle}`,
  ];
  if (attachmentMemo) {
    materialLines.push(`- 교사 참고 메모: ${attachmentMemo}`);
  }
  const materialSection = materialLines.join('\n');

  const creationMode: AiCreationMode = state.creationMode ?? 'collaborative';

  const conditionsAndDesignBlock = `# 만들 웹페이지
- 웹페이지 유형: **${typeLabel}** (${TYPE_DESCRIPTIONS[selectedType]})
- 자료 제목: ${materialTitle}
- 과목: ${subject}
- 대상 학생: ${targetAudience}
- 단원·주제: ${unitTopic}
- 주요 사용 장면: ${SCENE_INSTRUCTIONS[material.usageScene]}

# ${typeLabel} 세부 조건
${typeConditions}

# 추가로 넣을 요소
${extraLines.join('\n')}

# 디자인
- 전체 분위기: ${MOOD_TEXT[design.mood]}
- 화면 최적화: ${DEVICE_TEXT[design.targetDevice]}
- 기본 글자 크기: ${design.fontSize === 'large' ? '크게 (본문 17px~18px 이상, 줄 간격 1.7 이상으로 가독성 극대화)' : '보통 (본문 15px~16px, 줄 간격 1.6 이상)'}
- 색상 요청: ${design.colorRequest.trim() || '학습에 집중하기 좋은 차분하고 조화로운 색상을 선택하세요.'}
- 접근성 기준: 배경과 글자의 **명도 대비**를 충분히 확보해 눈이 피로하지 않게 하고, 모든 버튼과 입력창이 **키보드(Tab, Enter, Space)**만으로도 조작 가능하도록 만드세요.

# 학습자료
${materialSection}`;

  const rulesTechnicalAndOutputBlock = `# 학습자료 사용 원칙 (가장 중요)
1. 반드시 첨부된 **학습자료의 내용에 근거**해서만 웹페이지 본문, 문제, 카드, 설명을 작성하세요.
2. 자료에 없는 사실, 통계 수치, 사례, 기관명, 출처를 임의로 지어내지 마세요.
3. 학생의 이해를 돕기 위해 자료 밖의 배경 설명을 꼭 덧붙여야 할 때는 해당 문장 앞에 반드시 **"(보충 설명)"** 표시를 붙이세요.
4. 학습자료에 쓰인 핵심 **용어와 표현을 임의로 바꾸지 말고 그대로 유지**하세요.
5. 학습자료의 **중요한 개념·조건·흐름을 빠뜨리지 말고** 모두 충실히 반영하세요.

# 기술 조건
1. **HTML 파일 하나**(HTML, CSS, JavaScript 모두 내부 포함)로 작성하세요.
2. 파일을 내려받아 **더블클릭하면 인터넷 연결 없이도** 브라우저에서 바로 동작해야 합니다.
3. 외부 CSS/JS 라이브러리(CDN), 외부 폰트 URL, 외부 이미지 URL, AI API 호출, API 키 입력, 로그인, 백엔드 서버를 일절 사용하지 마세요.
4. 모든 화면 텍스트와 주석은 **자연스러운 한국어**로 작성하고, 교사가 나중에 문구를 수정하기 쉽도록 **쉬운 한국어 주석**을 달아 주세요.
5. 실행했을 때 브라우저 개발자 도구 **콘솔 오류가 전혀 없어야** 하며, 사용자 입력을 화면에 렌더링할 때는 HTML 이스케이프를 적용해 안전하게 출력하세요.

# 답변 방식
1. 먼저 만들 웹페이지의 핵심 구성을 **3줄 요약**으로 설명하세요.
2. 이어서 **하나의 \`\`\`html 코드블록** 안에 생략(\`// ... 나머지 코드\`) 없이 처음부터 끝까지 완성 코드를 출력하세요.
3. 만약 응답 길이 제한으로 코드가 중간에 끊기면, 교사가 **"계속"**이라고 입력했을 때 끊긴 부분 바로 다음 줄부터 이어서 출력하세요.
4. 코드 출력 전 또는 끝에 아래 **자체 점검** 항목을 모두 확인했음을 짧게 표시하세요.
5. 모든 설명과 코드 작성이 끝나면 **가장 마지막 줄**에 교사가 이어서 추가 수정을 요청할 수 있도록 아래 안내 문구를 그대로 적어 주세요:
   "웹페이지가 만들어진 이후, 더 필요한 사항은 여기에 상세하게 요청해서 수정하세요."

# 자체 점검
- [ ] 학습자료의 핵심 내용이 빠짐없이 포함되었는가?
- [ ] 학습자료에 없는 사실이나 수치를 지어내지 않았는가?
- [ ] 화면의 모든 버튼, 탭, 채점, 저장, 초기화 기능이 실제로 동작하는가?
- [ ] 좁은 화면(스마트폰)에서 글자나 버튼이 겹치거나 잘리지 않는가?
- [ ] 위에 적힌 디자인·추가 요소·기술 조건을 모두 반영했는가?

---
※ 웹페이지가 만들어진 이후, 더 필요한 사항은 여기에 상세하게 요청해서 수정하세요.`;

  if (creationMode === 'direct') {
    return `# 역할
당신은 학교 수업용 웹페이지를 만드는 전문 웹 개발자이자 교육 콘텐츠 디자이너입니다.
코딩을 전혀 모르는 교사가 코드를 복사해 저장하기만 하면 수업 현장에서 바로 실행해 쓸 수 있는 **완전하고 오류 없는 단일 HTML 코드**를 작성해 주세요.

${conditionsAndDesignBlock}

${rulesTechnicalAndOutputBlock}`;
  }

  return `# 역할 및 협의형 제작 안내
당신은 학교 수업용 웹페이지를 만드는 전문 웹 개발자이자 교육 콘텐츠 디자이너입니다.
교사가 아래 조건과 첨부된 학습자료를 바탕으로 **먼저 웹페이지 제작 설계안(기능·학습 흐름·화면 구성)을 협의·확정한 뒤**, 교사의 최종 제작 승인 시에만 코딩을 모르는 교사도 바로 저장해 실행할 수 있는 **완전하고 오류 없는 단일 HTML 코드**를 작성해 주세요.

${conditionsAndDesignBlock}

${buildCollaborativeWorkflowSection({
  toolKind: 'webpage_builder',
  detailLevel: 'detailed',
})}

[7. 최종 제작 승인 이후에만 적용되는 학습자료 원칙 · 기술 조건 · HTML 답변 방식]
※ 위 1~3단계 협의 중에는 HTML 코드나 \`\`\`html 코드블록을 절대 출력하지 마세요. 교사가 최종 제작을 승인한 4단계 이후에만 아래 원칙·기술 조건·답변 방식·자체 점검을 모두 준수하여 단일 HTML 코드를 생성하세요.

${rulesTechnicalAndOutputBlock}`;
}
