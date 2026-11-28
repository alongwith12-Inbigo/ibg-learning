import { QuestOnAiPromptOptions, QuestOnLesson } from './types';

export function buildQuestOnPrompt(
  lesson: QuestOnLesson,
  options: QuestOnAiPromptOptions
): string {
  const cardCount = Math.min(Math.max(Math.round(options.cardCount || 3), 2), 6);
  const subject = options.subject.trim() || '공통·전공 교과';
  const grade = options.grade.trim() || '고등학교 1~2학년';
  const draftTitle = lesson.title.trim() || '(미정 — 주제에 어울리게 새로 작성해 주세요)';
  const draftTopic = lesson.topic.trim() || '(미정 — 핵심 탐구 질문을 작성해 주세요)';
  const hasRef = options.referenceText.trim().length > 0;
  const extra = options.extraRequest.trim() || '없음';

  const sourceRule = hasRef
    ? `- 아래 [참고 자료]에 포함된 사실과 내용만 근거로 삼아 자료 카드를 작성하세요. 참고 자료에 없는 통계 수치, 기관명, 연구 결과를 지어내지 마세요.
- \`virtualNotice\`는 \`false\`(또는 가상 각색이 섞인 경우 \`true\`)로 설정하고, \`source\`에는 참고 자료의 출처를 간결히 적으세요.`
    : `- 별도의 참고 자료가 없으므로 교육용 가상 사례로 구성하고, 각 카드의 \`source\`에 "가상 사례 A", "가상 사례 B"처럼 표시하세요.
- \`virtualNotice\`는 반드시 \`true\`로 설정하세요. 실제 실존 인물이나 기업을 비방하거나 허위 통계를 지어내지 마세요.`;

  const referenceBlock = hasRef
    ? `
[참고 자료 (교사 제공)]
${options.referenceText.trim()}
`
    : '';

  return `당신은 대한민국 중·고등학교 탐구 수업 설계 전문가입니다.
학생이 디지털 활동 파일에서 스스로 질문하고 근거를 검증하며 성찰하는 **QUEST ON 5단계 탐구 활동** 수업 자료를 JSON으로 작성해 주세요.

[QUEST ON 5단계 학생 활동 흐름]
1단계(궁금증 발견): 탐구 주제를 보고 최초 질문과 탐구 전 생각을 적습니다.
2단계(질문 발전): 원인 탐색·비교 분석·문제 해결·근거 확인 중 방향을 골라 질문을 구체화합니다.
3단계(근거 탐구): 나의 잠정 주장을 세운 뒤, 각 자료 카드를 읽고 "주장을 뒷받침함 / 주장과 반대됨 / 판단하기 어려움" 중 하나와 판단 이유를 씁니다.
4단계(생각 확장): 처음 생각과 근거 검토를 바탕으로 다른 관점과 최종 생각을 정리합니다.
5단계(성찰·보고서): 질문과 생각의 변화를 돌아보고 성찰을 작성합니다.

[교사 입력 수업 조건]
- 과목: ${subject}
- 대상 학년: ${grade}
- 초안 수업 제목: ${draftTitle}
- 초안 탐구 주제(핵심 질문): ${draftTopic}
- 자료 카드 수: 정확히 ${cardCount}장
- 추가 요청 사항: ${extra}
${referenceBlock}
[작성 원칙 (반드시 준수)]
1. \`topic\`(탐구 주제)은 정답이 하나로 고정되지 않고 학생마다 다른 주장과 근거를 세울 수 있는 **질문 한 문장**으로 작성하세요.
2. \`context\`(상황 설명)는 학생이 왜 이 질문을 탐구해야 하는지 맥락을 짚어 주는 **2~3문장**으로 작성하세요.
3. \`cards\`(자료 카드)는 정확히 **${cardCount}장**으로 작성하되, 특정 입장에만 치우치지 않도록 **주장을 뒷받침하는 자료, 반대되는 관점의 자료, 판단이 애매하거나 조건에 따라 달라지는 자료를 고르게 섞어** 구성하세요.
4. 각 카드의 \`text\`는 **3~5문장** 분량으로 작성하고, \`${grade}\` 학생이 읽기 쉬운 어휘와 구체적인 상황을 사용하세요.
5. 출처 및 사실 확인 원칙:
${sourceRule}

[출력 형식 (매우 중요)]
- 앞뒤 인사말이나 부가 설명 없이 **반드시 아래 JSON 구조 하나만 \`\`\`json 코드블록으로 출력**하세요.

\`\`\`json
{
  "title": "수업 제목",
  "topic": "정답이 하나로 정해지지 않는 탐구 질문 한 문장?",
  "context": "학생들에게 탐구 배경을 안내하는 2~3문장 설명.",
  "virtualNotice": ${hasRef ? 'false' : 'true'},
  "cards": [
    {
      "title": "카드 1 제목",
      "source": "${hasRef ? '참고 자료 출처' : '가상 사례 A'}",
      "text": "카드 1 본문 내용 (3~5문장)"
    },
    {
      "title": "카드 2 제목",
      "source": "${hasRef ? '참고 자료 출처' : '가상 사례 B'}",
      "text": "카드 2 본문 내용 (3~5문장)"
    }
  ]
}
\`\`\``;
}
