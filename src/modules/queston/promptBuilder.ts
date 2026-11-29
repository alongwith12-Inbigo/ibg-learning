import {
  QuestOnAiPromptOptions,
  QuestOnLesson,
  QuestOnMaterialComposition,
  QuestOnStudentLevel,
} from './types';

const STUDENT_LEVEL_GUIDE: Record<QuestOnStudentLevel, string> = {
  basic:
    '기초 (쉬운 일상 어휘, 짧은 문장 구조, 구체적이고 직관적인 생활 사례 중심으로 작성)',
  standard:
    '보통 (해당 학년 교과 수준에 알맞은 어휘와 구체적 근거가 담긴 균형 잡힌 문장으로 작성)',
  advanced:
    '심화 (조건 비교·통계 해석·이해관계 충돌·예외 상황 등 깊이 있는 추론이 필요한 자료로 작성)',
};

const COMPOSITION_GUIDE: Record<QuestOnMaterialComposition, string> = {
  auto: '주제에 적합한 자료 자동 구성 (탐구 주제와 참고 자료 유무에 따라 실제 자료·재구성 자료·가상 사례 중 가장 교육적으로 적합한 방식을 선택)',
  real_only:
    '검증 가능한 실제 자료 중심 (실제 확인 가능한 공신력 있는 통계·조사·연구·사례만 사용하며, 불확실한 정보나 임의 수치는 절대 만들지 않음)',
  virtual_only:
    '교육용 가상 사례 중심 (교실 탐구 목적의 가상 사건·사례·인터뷰로 구성하고, 모든 가상 자료 출처에 "가상 사례"임을 분명히 표기)',
  mixed:
    '실제 자료와 가상 사례 혼합 (확인 가능한 배경 지식·실제 자료와 학생 눈높이의 교육용 가상 사례를 균형 있게 조합하고 각각의 성격을 출처에 명확히 구분 표기)',
};

export function buildQuestOnPrompt(
  lesson: QuestOnLesson,
  options: QuestOnAiPromptOptions
): string {
  const cardCount = Math.min(Math.max(Math.round(options.cardCount || 4), 2), 6);
  const subject = options.subject.trim() || '공통·전공 교과';
  const grade = options.grade.trim() || '고등학교 1~2학년';
  const topic = lesson.topic.trim() || '(탐구 주제를 입력해 주세요)';
  const draftTitle = lesson.title.trim() || '(미정 — 탐구 주제에 어울리는 수업 제목 작성)';
  const draftContext =
    lesson.context.trim() || '(미정 — 학생이 탐구 맥락을 이해할 2~3문장 작성)';
  const learningGoal =
    options.learningGoal.trim() ||
    '학생이 탐구 질문을 스스로 발전시키고, 자료를 비교·판단해 근거 기반 주장을 세우도록 함';
  const hasRef = options.referenceText.trim().length > 0;
  const extra = options.extraRequest.trim() || '없음';

  const composition = options.materialComposition || 'auto';
  const defaultVirtualNotice =
    composition === 'virtual_only' ||
    composition === 'mixed' ||
    (composition === 'auto' && !hasRef);

  const compositionReliabilityNote =
    composition === 'real_only'
      ? `- [검증 가능한 실제 자료 중심] 확인 가능한 실제 출처(기관명·조사·법령·역사적 사실 등)가 분명한 내용만 사용하세요. 출처를 확인할 수 없는 수치나 연구 결과는 절대 지어내지 말고, 교사가 제공한 참고 자료가 있다면 우선 활용하세요.
- \`virtualNotice\`는 \`false\`로 설정하세요.`
      : composition === 'virtual_only'
        ? `- [교육용 가상 사례 중심] 실제 인물·기업·기관에 피해를 주지 않는 교육용 가상 사례로 구성하고, 각 카드의 \`source\`에 "가상 사례 A", "가상 인터뷰 B"처럼 가상 자료임을 명시하세요.
- \`virtualNotice\`는 반드시 \`true\`로 설정하세요.`
        : composition === 'mixed'
          ? `- [실제 자료와 가상 사례 혼합] 실제 확인 가능한 개념·통계·사례와 교육용 가상 사례를 함께 배치하되, 실제 자료는 확인 가능한 출처를, 가상 사례는 "가상 사례" 표기를, 재구성 자료는 "(교육용 재구성)" 표기를 \`source\`에 명확히 구분해 적으세요.
- \`virtualNotice\`는 \`true\`로 설정하세요.`
          : hasRef
            ? `- [교사 참고 자료 우선 활용] 아래 [교사 제공 참고 자료]의 사실과 내용을 최우선 근거로 삼아 구성하세요. 참고 자료에 없는 통계나 연구 결과를 지어내지 말고, 교육용으로 각색·재구성한 카드는 출처에 "(교육용 재구성)"을, 가상 사례가 섞였다면 "가상 사례"를 명시하세요.
- \`virtualNotice\`는 가상 사례가 포함된 경우 \`true\`, 실제·참고 자료만 사용한 경우 \`false\`로 설정하세요.`
            : `- [주제 적합 자동 구성] 확인 가능한 배경지식·실제 자료와 교육용 가상 사례를 주제에 맞게 조합하되, 출처가 불분명한 수치를 실제처럼 쓰지 마세요. 가상의 사건·통계·인터뷰에는 반드시 \`source\`에 "가상 자료/가상 사례"임을 명시하세요.
- \`virtualNotice\`는 가상 자료가 포함되면 \`true\`로 설정하세요.`;

  const referenceBlock = hasRef
    ? `
[교사 제공 참고 자료]
${options.referenceText.trim()}
`
    : '';

  return `당신은 대한민국 초·중·고 탐구 수업 설계 전문가입니다.
학생이 디지털 활동 파일에서 스스로 질문하고 근거를 검증하며 성찰하는 **QUEST ON 5단계 탐구 활동** 수업 자료를 JSON으로 작성해 주세요.

[QUEST ON 5단계 학생 활동 흐름 (변경 불가)]
1단계(궁금증 발견): 탐구 주제를 보고 최초 질문과 탐구 전 생각을 적습니다.
2단계(질문 발전): 원인 탐색·비교 분석·문제 해결·근거 확인 중 방향을 골라 질문을 구체화합니다.
3단계(근거 탐구): 나의 잠정 주장을 세운 뒤, 각 자료 카드를 읽고 "주장을 뒷받침함 / 주장과 반대됨 / 판단하기 어려움" 중 하나와 판단 이유를 씁니다.
4단계(생각 확장): 처음 생각과 근거 검토를 바탕으로 다른 관점과 최종 생각을 정리합니다.
5단계(성찰·보고서): 질문과 생각의 변화를 돌아보고 성찰을 작성합니다.

[교사 입력 수업 조건]
- 교과: ${subject}
- 대상 학년: ${grade}
- 학생 수준: ${STUDENT_LEVEL_GUIDE[options.studentLevel]}
- 탐구 주제(핵심 질문): ${topic}
- 수업 제목(초안): ${draftTitle}
- 상황 설명(초안): ${draftContext}
- 수업 목표 또는 탐구 방향: ${learningGoal}
- 자료 카드 수: 정확히 ${cardCount}장
- 자료 구성 방식: ${COMPOSITION_GUIDE[composition]}
- 추가 요구사항: ${extra}
${referenceBlock}
[자료 구성 원칙 (반드시 준수)]
1. 학생이 스스로 궁금증을 발견하고 탐구 질문을 발전시킬 수 있도록 자료를 구성하세요.
2. 단순한 개념 설명이나 정답 제시보다 학생이 비교하고 판단할 수 있는 자료를 제공하세요.
3. 탐구 주제에 가장 어울리도록 아래 자료 유형을 AI가 판단해 적절히 조합하세요:
   · 상황 및 사례 / 서로 다른 관점과 주장 / 통계 및 조사 자료 / 실험 및 관찰 결과 / 관련 개념과 배경지식 / 반례 및 예외 상황 / 다양한 이해관계자의 의견 / 서로 다른 문제 해결 방법
4. 모든 주제를 억지로 찬성과 반대의 이분법 구조로 구성하지 말고, 특정 결론이나 가치 판단을 강요하지 마세요.
5. 학생이 각 자료를 자신의 주장에 대한 **지지 근거, 반박 근거, 판단 유보 자료**로 다각도로 활용할 수 있도록 균형 있게 구성하세요.
6. \`${grade}\` 및 선택된 학생 수준에 알맞은 어휘와 구체적인 사례를 사용하세요.
7. 각 자료 카드의 \`text\`는 기본적으로 **3~5문장**으로 작성하되, 학생 수준과 자료 특성에 따라 가독성 있게 조정하세요.
8. 각 자료 카드는 앞뒤 다른 카드를 보지 않고도 **독립적으로 읽고 이해할 수 있도록** 완결성 있게 구성하세요.
9. 학생이 직접 작성해야 할 **최초 질문, 잠정 주장, 최종 판단, 성찰 답안을 자료 안에 미리 제시하지 마세요.**
10. 교사가 초안 수업 제목이나 상황 설명을 이미 입력했다면 그 취지를 살려 반영하고, 비어 있다면 탐구 주제에 맞게 작성하세요.

[자료의 신뢰성 확보 원칙 (매우 중요)]
1. 실제 기사, 연구 결과, 통계 수치, 기관명 등을 임의로 지어내지 마세요.
2. 실제 자료를 인용할 때는 확인 가능한 출처를 분명히 제시하고, 출처를 확인할 수 없는 자료를 실제 자료처럼 제시하지 마세요.
3. 교육용으로 내용을 각색·재구성한 자료는 출처에 반드시 **재구성 자료**임을 표시하세요.
4. 가상의 사건, 통계, 인터뷰 등은 반드시 **가상 자료**임을 출처에 명시하세요.
5. 교사가 제공한 참고 자료가 있다면 해당 자료를 우선 활용하세요.
6. 저작권(원문 대량 무단 전재 금지) 및 개인정보 보호(실존 일반인의 개인정보 노출 금지)를 고려하세요.
7. 구성 방식 세부 지침:
${compositionReliabilityNote}

[출력 형식 (매우 중요)]
- 앞뒤 인사말이나 부가 설명 없이 **반드시 아래 JSON 구조 하나만 \`\`\`json 코드블록으로 출력**하세요.

\`\`\`json
{
  "title": "${lesson.title.trim() ? lesson.title.trim().replace(/"/g, '\\"') : '수업 제목'}",
  "topic": "${lesson.topic.trim() ? lesson.topic.trim().replace(/"/g, '\\"') : '탐구 주제 한 문장?'}",
  "context": "학생들에게 탐구 배경을 안내하는 2~3문장 설명.",
  "virtualNotice": ${defaultVirtualNotice ? 'true' : 'false'},
  "cards": [
    {
      "title": "카드 1 제목",
      "source": "${composition === 'real_only' ? '확인 가능한 출처' : '가상 사례 A (또는 출처 표기)'}",
      "text": "카드 1 본문 내용 (3~5문장, 독립적으로 읽고 이해 가능)"
    },
    {
      "title": "카드 2 제목",
      "source": "${composition === 'real_only' ? '확인 가능한 출처' : '가상 사례 B (또는 출처 표기)'}",
      "text": "카드 2 본문 내용 (3~5문장, 독립적으로 읽고 이해 가능)"
    }
  ]
}
\`\`\``;
}
