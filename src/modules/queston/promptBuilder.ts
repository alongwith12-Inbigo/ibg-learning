import {
  AiCreationMode,
  buildCollaborativeWorkflowSection,
} from '../../shell/prompt/collaborativePrompt';
import {
  getEffectiveAllowedInquiryTypes,
  LESSON_FORMAT_LABELS,
  QuestOnAiPromptOptions,
  QuestOnInquiryType,
  QuestOnLesson,
  QuestOnMaterialComposition,
  QuestOnStudentLevel,
} from './types';

const STUDENT_LEVEL_GUIDE: Record<QuestOnStudentLevel, string> = {
  basic:
    '기초 (쉬운 일상 어휘, 짧은 문장, 직관적이고 구체적인 생활 사례 중심으로 작성)',
  standard:
    '보통 (학년 수준에 맞는 교과 어휘와 구체적 근거가 담긴 균형 잡힌 문장으로 작성)',
  advanced:
    '심화 (조건 비교, 수치·통계 해석, 이해관계 충돌, 반례·예외 상황 등 깊이 있는 추론이 필요한 자료로 작성)',
};

const COMPOSITION_GUIDE: Record<QuestOnMaterialComposition, string> = {
  auto: '주제에 적합한 자료 자동 구성 (탐구 주제, 탐구 방향, 참고 자료 유무에 따라 가장 교육적으로 적합한 자료 구성을 AI가 판단)',
  real_only:
    '검증 가능한 실제 자료 중심 (실제 확인 가능한 공신력 있는 통계·조사·연구·사례만 사용하며, 확인할 수 없는 출처나 URL·수치는 절대 만들지 않음)',
  virtual_only:
    '교육용 가상 사례 중심 (수업 탐구 목적의 가상 사건·사례·통계·인터뷰로 구성하고, 모든 가상 자료의 출처에 "가상 자료/가상 사례"임을 명시)',
  mixed:
    '실제 자료와 가상 사례 혼합 (확인 가능한 실제 배경지식·자료와 교육용 가상 사례를 균형 있게 조합하고, 출처에 실제/재구성/가상 여부를 분명히 구분 표기)',
};

const INQUIRY_TYPE_MATERIAL_DIRECTION: Record<QuestOnInquiryType, string> = {
  '원인 탐색': '현상의 발생 배경, 원인 후보, 결과, 관련 요인, 반례가 드러나는 자료',
  '비교 분석': '서로 다른 사례와 관점, 공통된 비교 기준, 차이점이 뚜렷이 드러나는 자료',
  '문제 해결': '문제 상황, 발생 원인, 이해관계자 의견, 해결 대안, 현실적 제약 조건이 담긴 자료',
  '근거 확인': '검증할 주장, 관련 사실, 상반된 근거, 출처와 신뢰성을 따져 볼 수 있는 자료',
};

export function buildQuestOnPrompt(
  lesson: QuestOnLesson,
  options: QuestOnAiPromptOptions
): string {
  const cardCount = Math.min(Math.max(Math.round(options.cardCount || 4), 2), 6);
  const subject = lesson.subject.trim() || '공통·전공 교과';
  const grade = lesson.grade.trim() || '고등학교 1~2학년';
  const topic = lesson.topic.trim() || '(탐구 주제를 입력해 주세요)';
  const draftTitle = lesson.title.trim() || '(미정 — 탐구 주제에 어울리는 활동지 제목 작성)';
  const draftContext =
    lesson.context.trim() || '(미정 — 학생이 탐구 배경과 상황을 이해할 2~3문장 작성)';
  const learningGoal =
    lesson.learningGoal.trim() ||
    '학생이 탐구 주제에 대한 질문을 발전시키고 자료를 비교·분석하여 근거 기반 판단에 이르도록 함';
  const lessonFormatLabel = LESSON_FORMAT_LABELS[lesson.lessonFormat || 'individual'];
  const hasRef = options.referenceText.trim().length > 0;
  const extra = lesson.extraRequest.trim() || '없음';

  const allowedTypes = getEffectiveAllowedInquiryTypes(lesson);
  const directionModeText =
    lesson.directionMode === 'teacher_fixed'
      ? `교사 지정형 — 지정 탐구 유형: **${lesson.fixedInquiryType}**`
      : lesson.directionMode === 'restricted'
        ? `제한 선택형 — 허용 탐구 유형: **${allowedTypes.join(', ')}**`
        : `학생 자유 선택형 — 허용 탐구 유형: **${allowedTypes.join(', ')}**`;

  const inquiryDesignInstruction =
    lesson.directionMode === 'teacher_fixed'
      ? `- 이번 수업은 **교사 지정형(${lesson.fixedInquiryType})**입니다.
- 모든 자료 카드가 **${lesson.fixedInquiryType}** 활동(${INQUIRY_TYPE_MATERIAL_DIRECTION[lesson.fixedInquiryType]})에 최적화되도록 구성하세요.`
      : `- 이번 수업은 **${lesson.directionMode === 'restricted' ? '제한 선택형' : '학생 자유 선택형'}**으로, 학생이 **${allowedTypes.join(' · ')}** 중 탐구 방향을 선택합니다.
- 모든 학생에게 공통으로 제공하는 자료 카드만으로도 위 허용 탐구 유형을 모두 충실히 수행할 수 있도록 다양한 관점, 비교 요소, 원인·해결 단서, 검증 근거가 고르게 담긴 공통 자료를 구성하세요.`;

  const typeDirectionsBlock = allowedTypes
    .map((t) => `  · **${t}**: ${INQUIRY_TYPE_MATERIAL_DIRECTION[t]}`)
    .join('\n');

  const composition = options.materialComposition || 'auto';
  const defaultVirtualNotice =
    composition === 'virtual_only' ||
    composition === 'mixed' ||
    (composition === 'auto' && !hasRef);

  const compositionReliabilityNote =
    composition === 'real_only'
      ? `- [검증 가능한 실제 자료 중심] 확인 가능한 공신력 있는 실제 출처가 분명한 내용만 사용하세요. 실제 자료를 확인할 수 없거나 출처·URL이 불분명한 경우 임의로 지어내지 말고 가상 자료임을 명시하거나 교사에게 참고 자료 제공을 안내하세요.
- \`virtualNotice\`는 실제 확인 자료만 쓴 경우 \`false\`, 가상 자료가 섞였다면 \`true\`로 설정하세요.`
      : composition === 'virtual_only'
        ? `- [교육용 가상 사례 중심] 교실 탐구용 가상 사건·사례·통계·인터뷰로 구성하고, 모든 카드의 \`source\`에 "가상 사례 A (교육용 가상 자료)"처럼 가상 자료임을 분명히 표시하세요.
- \`virtualNotice\`는 반드시 \`true\`로 설정하세요.`
        : composition === 'mixed'
          ? `- [실제 자료와 가상 사례 혼합] 확인 가능한 실제 자료·개념과 교육용 가상 사례를 함께 배치하되, 실제 자료는 확인 가능한 출처를, 재구성 자료는 "(교육용 재구성)"을, 가상 사례는 "가상 자료" 표기를 \`source\`에 명확히 구분해 적으세요.
- \`virtualNotice\`는 \`true\`로 설정하세요.`
          : hasRef
            ? `- [교사 참고 자료 우선 활용] 아래 [교사 제공 참고 자료]의 사실과 내용을 최우선 근거로 삼아 구성하세요. 참고 자료에 없는 수치나 연구 결과를 지어내지 말고, 교육용 재구성 시 "(교육용 재구성)", 가상 사례 포함 시 "가상 자료"를 \`source\`에 명시하세요.`
            : `- [주제 적합 자동 구성] 확인 가능한 배경지식과 교육용 가상 사례를 주제에 맞게 조합하되, 확인할 수 없는 출처나 URL, 통계를 실제처럼 쓰지 마세요. 가상의 사건·통계·인터뷰에는 반드시 \`source\`에 "가상 자료/가상 사례"임을 표시하세요.`;

  const referenceBlock = hasRef
    ? `
[교사 제공 참고 자료 (최우선 활용)]
${options.referenceText.trim()}
`
    : '';

  const creationMode: AiCreationMode = options.creationMode ?? 'collaborative';

  const conditionsBlock = `[QUEST ON 5단계 학생 활동 구조 (변경 금지)]
1단계(궁금증 발견): 탐구 주제와 상황을 확인하고 최초 질문과 탐구 전 생각을 적습니다.
2단계(질문 발전): 허용된 탐구 방향(${allowedTypes.join(', ')})에 따라 탐구 질문을 구체화합니다.
3단계(근거 탐구): 공통 자료 카드를 읽고 선택한 탐구 유형에 맞춘 분석·판단을 수행합니다.
4단계(생각 확장): 탐구 유형별 심화 질문에 답하며 처음 생각을 점검하고 최종 생각을 정리합니다.
5단계(성찰·보고서): 질문과 생각의 변화를 담은 탐구 유형별 맞춤형 보고서를 완성합니다.

[교사 입력 수업 기본 정보 및 탐구 방향]
- 활동지 제목(초안): ${draftTitle}
- 교과: ${subject}
- 대상 학년: ${grade}
- 학생 수준: ${STUDENT_LEVEL_GUIDE[lesson.studentLevel || 'standard']}
- 수업 형태: ${lessonFormatLabel} 중심 수업
- 탐구 주제(핵심 질문): ${topic}
- 수업 목표: ${learningGoal}
- 탐구 상황 및 배경(초안): ${draftContext}
- 탐구 방향 설정: ${directionModeText}
- 자료 카드 수: 정확히 ${cardCount}장
- 자료 구성 방식: ${COMPOSITION_GUIDE[composition]}
- 추가 요구사항: ${extra}
${referenceBlock}`;

  const materialPrinciplesAndJson = `[공통 자료 제작 원칙 (반드시 준수)]
1. 학생이 스스로 궁금증을 발견하고 탐구 질문을 발전시킬 수 있도록 자료를 구성하세요.
2. 단순한 정답이나 개념 요약 대신, 학생이 비교·분석·판단할 수 있는 구체적 자료를 제공하세요.
3. 탐구 주제에 맞춰 사례, 다양한 관점, 통계·조사 결과, 실험 자료, 관련 개념, 반례, 이해관계자의 의견 등을 AI가 판단해 적절히 조합하세요. (단, 모든 주제를 억지로 찬성·반대 이분법으로만 짜지 마세요.)
4. 특정 결론이나 가치 판단을 강요하지 말고, 학생이 근거를 세울 여지를 남기세요.
5. \`${grade}\` 및 선택된 학생 수준(${STUDENT_LEVEL_GUIDE[lesson.studentLevel || 'standard']})에 알맞은 어휘와 구체적 상황을 사용하세요.
6. 카드별 본문은 기본적으로 **3~5문장**으로 작성하되 자료 특성에 따라 가독성 있게 조정하고, 필요한 경우 간단한 수치 자료나 비교 자료를 포함하세요.
7. 각 자료 카드는 단독으로 읽어도 맥락을 이해할 수 있도록 독립적으로 작성하세요.
8. 학생이 직접 작성해야 할 **탐구 질문, 주장, 최종 판단, 성찰 답안을 미리 제시하지 마세요.**
9. 교사가 설정한 탐구 유형·수업 조건은 임의로 바꾸지 말고, 해당 조건에 맞는 자료 제작에 집중하세요.

[탐구 유형별 자료 제작 방향]
${inquiryDesignInstruction}
- 적용할 탐구 유형별 자료 구성 방향:
${typeDirectionsBlock}

[자료 신뢰성 확보 원칙 (매우 중요)]
1. 실제 기사, 연구 결과, 통계 수치, 기관명을 임의로 만들어 내지 마세요.
2. 실제 자료는 확인 가능한 출처를 표시하고, 확인할 수 없는 출처나 URL을 절대 지어내지 마세요.
3. 실제 자료를 확인할 수 없는 경우 가상 자료임을 명확히 표시하거나 교사에게 자료 제공을 요청하는 안내를 출처·메모에 남기세요.
4. 교육용으로 각색·재구성한 자료는 \`source\`에 반드시 **(교육용 재구성)**을 명시하세요.
5. 가상의 사건, 통계, 인터뷰는 반드시 \`source\`에 **가상 자료**임을 표시하세요.
6. 교사가 제공한 참고 자료가 있다면 해당 자료를 최우선으로 활용하세요.
7. 저작권(원문 무단 전재 금지)과 개인정보 보호(실존 개인 정보 노출 금지)를 준수하세요.
8. 세부 구성 지침:
${compositionReliabilityNote}

[출력 형식 (매우 중요)]
- 앞뒤 인사말이나 설명 없이 **반드시 아래 JSON 구조 하나만 \`\`\`json 코드블록으로 출력**하세요.
- 외부 AI가 QUEST ON 학생용 HTML 전체를 직접 새로 작성하지 말고, 아래 JSON 스키마에 맞는 탐구 자료 JSON만 생성하세요.

\`\`\`json
{
  "title": "${lesson.title.trim() ? lesson.title.trim().replace(/"/g, '\\"') : '탐구활동지 제목'}",
  "topic": "${lesson.topic.trim() ? lesson.topic.trim().replace(/"/g, '\\"') : '탐구 주제'}",
  "context": "학생에게 제시할 탐구 상황 및 배경 설명 (2~3문장)",
  "virtualNotice": ${defaultVirtualNotice ? 'true' : 'false'},
  "cards": [
    {
      "title": "자료 카드 1 제목",
      "source": "${composition === 'real_only' ? '확인 가능한 출처' : '가상 자료 A (또는 출처 표기)'}",
      "body": "학생이 읽고 탐구에 활용할 자료 내용 (3~5문장)"
    },
    {
      "title": "자료 카드 2 제목",
      "source": "${composition === 'real_only' ? '확인 가능한 출처' : '가상 자료 B (또는 출처 표기)'}",
      "body": "학생이 읽고 탐구에 활용할 자료 내용 (3~5문장)"
    }
  ]
}
\`\`\``;

  if (creationMode === 'direct') {
    return `당신은 대한민국 초·중·고 범교과 탐구 수업 설계 전문가입니다.
교사가 QUEST ON 디지털 탐구활동지에 바로 불러와 활용할 수 있는 **탐구 자료 카드 JSON**을 작성해 주세요.

${conditionsBlock}
${materialPrinciplesAndJson}`;
  }

  return `[1. AI 역할 및 협의형 제작 안내]
당신은 대한민국 초·중·고 범교과 탐구 수업 설계 전문가이자 QUEST ON 수업 설계 파트너입니다.
교사가 아래 수업 조건을 바탕으로 **먼저 탐구 소재와 자료 카드 구성을 협의·확정한 뒤**, 교사의 최종 제작 승인 시에만 QUEST ON에 불러올 **탐구 자료 카드 JSON**을 작성해 주세요.

${conditionsBlock}
${buildCollaborativeWorkflowSection({
  toolKind: 'quest_on',
  detailLevel: 'detailed',
})}

[7. 최종 제작 승인 이후에만 적용되는 작성 원칙 · 신뢰성 원칙 · JSON 출력 형식]
※ 위 1~3단계 협의 중에는 자료 카드 전체 본문이나 JSON 코드블록을 출력하지 마세요. 교사가 최종 제작을 승인한 4단계 이후에만 아래 원칙과 출력 형식을 반드시 준수하여 JSON을 생성하세요.

${materialPrinciplesAndJson}

[8. 최종 결과물 활용 안내]
- 최종 JSON을 생성한 뒤, 교사가 QUEST ON 화면의 붙여넣기 칸에 가져와 자료 카드를 검토·수정하고 학생용 HTML 파일을 내려받을 수 있음을 짧게 안내하세요.`;
}
