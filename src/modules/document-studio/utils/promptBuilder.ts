import {
  AI_USAGE_LABELS,
  CommonLessonInput,
  DIFFICULTY_DETAIL_LABELS,
  DocumentType,
  LESSON_MODE_LABELS,
  PrintableOutputMode,
  ProjectSectionVisibility,
  PromptLevel,
  ReadingSectionVisibility,
  STUDENT_LEVEL_LABELS,
} from '../types/document';
import {
  AiCreationMode,
  buildCollaborativeWorkflowSection,
} from '../../../shell/prompt/collaborativePrompt';
import {
  DEFAULT_PROJECT_VISIBILITY,
  DEFAULT_READING_VISIBILITY,
  resolveDifficultyLevel,
  resolveSessionTiming,
} from './docBlocks';

export interface PromptGenerationOptions {
  creationMode?: AiCreationMode;
  promptLevel?: PromptLevel;
  outputMode?: PrintableOutputMode;
}

function buildQualityConsistencyRules(
  input: CommonLessonInput,
  sessionCount: number,
  perSessionText: string,
  totalTimeText: string
): string {
  const hasAchievementStandard = Boolean(input.achievementStandard?.trim());
  return `[공통 품질 및 일관성 검증 기준 (작성 후 스스로 점검하세요)]
1. 총 차시 일치: 입력된 총 차시(${sessionCount}차시)와 실제 세부 활동 차시 수가 정확히 일치해야 합니다.
2. 수업 시간 일치: 교사가 입력한 차시별 수업 시간(${perSessionText})과 총 수업 시간(${totalTimeText})의 합계가 정확히 일치해야 하며, 입력과 다른 임의의 50분 기준으로 바꾸지 마세요.
3. 문항 수 일치: 안내문에 예고한 문항 수와 실제 배치된 문항 번호·개수가 정확히 일치해야 합니다.
4. 목표-활동 일치: 제시된 학습 목표가 세부 활동의 지시문과 수행 조건에 빠짐없이 반영되어야 합니다.
5. 배점·비중 일치: 평가 영역별 배점(또는 루브릭 비중)의 합계가 정확히 100점(또는 100%)과 일치해야 합니다.
6. 과제-산출물-평가 연계: 수행 과제, 최종 산출물 규격, 평가 기준이 서로 어긋나지 않고 하나의 맥락으로 이어져야 합니다.
7. 임의 창작 금지: ${
    hasAchievementStandard
      ? '교사가 입력한 성취기준을 기준으로 작성하되, 입력되지 않은 국가교육과정 성취기준 코드·법령 조항·통계 수치를 사실인 것처럼 임의로 지어내지 마세요.'
      : '교사가 별도의 성취기준 코드를 입력하지 않았으므로 "[12OO00-00]" 형태의 임의 코드나 확인되지 않은 법령 조항·통계 수치를 지어내지 말고, 교과 맥락에 맞는 서술형 학습 목표로 작성하세요.'
  }
8. 가상·실제 사례 구분: 수업용으로 만든 가상 사례·가상 기업·가상 데이터에는 반드시 "[가상 사례]" 또는 "[수업용 가상 자료]"를 명시하여 실제 사례와 혼동되지 않게 구분하세요.`;
}

export function buildAiGenerationPrompt(
  documentType: DocumentType,
  input: CommonLessonInput,
  readingVisibility: ReadingSectionVisibility = DEFAULT_READING_VISIBILITY,
  projectVisibility: ProjectSectionVisibility = DEFAULT_PROJECT_VISIBILITY,
  options: PromptGenerationOptions = {}
): string {
  const creationMode: AiCreationMode = options.creationMode ?? 'collaborative';
  const promptLevel: PromptLevel = options.promptLevel ?? 'detailed';
  const outputMode: PrintableOutputMode = options.outputMode ?? 'studio_json';

  const diff = resolveDifficultyLevel(input);
  const diffMeta = DIFFICULTY_DETAIL_LABELS[diff];
  const timing = resolveSessionTiming(input.sessions, input.sessionMinutes);
  const sessionCount = timing.sessionCount;
  const perSessionText = timing.perSessionMinutes
    ? `차시당 ${timing.perSessionMinutes}분`
    : input.sessionMinutes.trim() || '교사 입력 차시 기준';
  const totalTimeText = timing.totalMinutes
    ? `총 ${timing.totalMinutes}분`
    : input.sessions.trim() || `${sessionCount}차시`;

  const school = input.schoolName.trim() || '소속 학교';
  const department = input.department.trim() || '전공 학과';
  const subject = input.subject.trim() || '전공 교과';
  const grade = input.grade.trim() || '대상 학년';
  const topic = input.topic.trim() || '수업 핵심 주제';

  // ============================================================================
  // 1. 읽걷쓰AI 수업활동지
  // ============================================================================
  if (documentType === 'reading_worksheet') {
    const modeDetail =
      input.lessonMode === 'group'
        ? '모둠협력형 (모둠 역할 분담표 + 모둠 공동 의사결정표 포함)'
        : input.lessonMode === 'discussion'
          ? '토의·토론형 (찬반/대안 복수 관점 비교 + 주장·근거·반박·재반박 기록표 포함)'
          : '개별탐구형 (개인 핵심 질문 탐구 + 개인 적용 계획표 포함)';

    const sessionGuide =
      sessionCount <= 1
        ? `1차시(${totalTimeText}) 집중형이므로 읽기 자료는 핵심 1편(2~3문단), 탐색 질문은 구체적 2문항, AI 탐구 단계는 1~2단계로 간결하게 구성하세요.`
        : sessionCount === 2
          ? `2차시(${totalTimeText}) 표준 탐구형이므로 읽기 자료 2편(각 2~3문단), 탐색 질문 2~3문항, AI 탐구·교차검증 2단계, 쓰기·성찰 구조화 표를 균형 있게 구성하세요.`
          : sessionCount === 3
            ? `3차시(${totalTimeText}) 확장 탐구형이므로 서로 다른 관점·사례가 담긴 읽기 자료 2~3편, 단계적 탐색 질문 3문항, AI 심층 질의·비교 검증 2~3단계, 동료 교류 확장 쓰기 활동까지 풍부하게 구성하세요.`
            : `${sessionCount}차시(${totalTimeText}) 장기 심화 탐구형이므로 서로 다른 관점·사례가 담긴 읽기 자료 2~3편, 단계적 탐색 질문 3~4문항, AI 심층 질의·비교 검증 2~3단계, 심화 쓰기 및 발표·상호 피드백 보완 활동까지 ${sessionCount}차시 전체 흐름에 맞게 충분히 구성하세요.`;

    const selectedParts = [
      readingVisibility.materials ? '읽기 자료 본문' : null,
      readingVisibility.materialExtras ? '핵심 용어 풀이 및 비교표' : null,
      readingVisibility.exploreQuestions ? '구체적 탐색 질문지' : null,
      readingVisibility.aiInquiry ? 'AI 탐구·사실 검증 활동' : null,
      readingVisibility.promptExamples ? 'AI 프롬프트 예시문' : null,
      readingVisibility.writingReflection ? '쓰기·성찰 활동' : null,
      readingVisibility.selfCheck ? '자기 점검표' : null,
      readingVisibility.teacherFeedback ? '교사 피드백란' : null,
    ]
      .filter(Boolean)
      .join(', ');

    const commonConditionBlock = `[1. 교사 입력 수업 조건]
- 학교 / 학과 / 학년 / 교과: ${school} / ${department} / ${grade} / ${subject}
- 수업 주제: ${topic}
- 운영 차시 및 시간: ${input.sessions || `${sessionCount}차시`} (${perSessionText}, ${totalTimeText})
- 학생 수준 및 세분화 난이도: ${STUDENT_LEVEL_LABELS[input.studentLevel]} · ${diffMeta.short} (${diffMeta.desc})
- 수업 유형: ${modeDetail}
- AI 활용 정도: ${AI_USAGE_LABELS[input.aiUsageLevel]}
- 수업 목표 및 강조 사항: ${input.objectives.trim() || '핵심 개념 이해 및 AI 활용 사실 검증 역량 함양'}
- 교사 추가 요청사항: ${input.teacherNotes.trim() || '없음'}
- 포함할 활동 영역: ${selectedParts || '전체 표준 구성'}`;

    const directAiBody =
      promptLevel === 'basic'
        ? `[핵심 작성 요청]
- 문서 구성: 상단 학생 정보 입력란(학년/반/학번/성명${input.lessonMode === 'group' ? '/모둠명' : input.lessonMode === 'discussion' ? '/토론 입장' : ''}) → 오늘의 배움 목표 → 1. 읽고·탐색하기(읽기 자료 + 구체적 질문과 작성 칸) → 2. AI와 함께 탐구·검증하기(질문 예시 + 사실 확인 체크표) → 3. 나의 생각 쓰기·성찰(${LESSON_MODE_LABELS[input.lessonMode]} 표 포함) → 4. 자기 점검표 순으로 구성하세요.
- ${sessionGuide}
- 질문은 "어떻게 생각하나요?" 같은 포괄적 표현 대신, 자료 번호와 개수·비교 기준이 명확한 구체적 질문으로 작성하세요.
- 교사가 입력하지 않은 성취기준 코드·법령·통계는 임의로 만들지 말고, 가상 사례에는 [가상 사례]를 표기하세요.

[출력 형식 안내]
- JSON이나 프로그램 코드로 출력하지 말고, 제목·소제목·표·번호 매긴 문항·학생 답안 작성용 밑줄(________) 및 빈 칸이 보기 좋게 정리된 **문서 형태**로 바로 출력하세요.
- 출력 마지막에 교사가 그대로 복사해 한글(HWP)·워드·구글 문서로 옮기거나 바로 인쇄할 수 있도록 짧은 활용 안내를 2줄로 붙여 주세요.`
        : `[교육적 설계 원칙]
1) 차시 및 수업 시간 구조화: ${sessionGuide}
2) 구체적·명확한 탐구 질문: "어떻게 생각하나요?" 같은 막연한 질문 대신 "[자료 1]에서 ~를 2가지 찾고, ~ 기준과 비교해 서술하시오"처럼 자료 출처·개수·판단 기준을 분명히 적으세요.
3) 난이도(${diff}단계) 맞춤 지원:
   - 1~2단계: 쉬운 어휘, 핵심 용어 풀이 박스, 질문별 힌트, 문장 완성 틀(빈칸 채우기 3문장) 포함
   - 3단계: 개념과 실무 사례 균형, 학생 주도 질문 생성 및 근거 서술 공간 확보
   - 4~5단계: 복수 관점 비교, 출처·논리의 비판적 검증, 예상 반론과 대안 서술 포함
4) ${LESSON_MODE_LABELS[input.lessonMode]} 맞춤 활동표: 3번 쓰기 영역에 반드시 ${modeDetail}에 맞는 표를 배치하세요.

${buildQualityConsistencyRules(input, sessionCount, perSessionText, totalTimeText)}

[출력 형식 안내 (JSON 출력 금지)]
- JSON이나 코드블록으로 작성하지 말고, 교사와 학생이 바로 읽고 인쇄할 수 있는 깔끔한 **수업활동지 문서** 형태로 출력하세요.
- 상단 제목 및 학생 정보 기입란, 읽기 자료 박스, 문항별 학생 답안 작성 공간(작성 줄 또는 표), 자기 점검 체크박스(□), 교사 확인란까지 빠짐없이 포함하세요.
- 문서 작성 후 맨 아래에 "※ 위 내용을 복사해 한글(HWP)·워드·구글 문서에 붙여넣거나, 오른쪽 상단 [내보내기/공유] 기능으로 바로 저장해 활용하세요." 안내 문구를 덧붙여 주세요.`;

    // 방식 A: 외부 AI에서 바로 완성하기 (JSON 없음, 읽기 쉬운 문서형 출력)
    if (outputMode === 'direct_ai') {
      if (creationMode === 'direct') {
        if (promptLevel === 'basic') {
          return `당신은 대한민국 중·고교 및 직업계고 교육과정 전문가입니다.
아래 수업 조건에 맞춰, 교사가 복사해 바로 인쇄하거나 한글·문서 프로그램에 옮겨 쓸 수 있는 **학생용 읽걷쓰AI 수업활동지**를 완성해 주세요.

${commonConditionBlock}

${directAiBody}`;
        }
        return `당신은 대한민국 특성화고·직업계고 교육과정 전문가이자 읽걷쓰AI 수업 설계자입니다.
아래 교사의 수업 설계 조건을 정밀하게 반영하여, 학생들에게 배부해 바로 수업에 활용할 수 있는 완성도 높은 **읽걷쓰AI 수업활동지**를 문서 형태로 작성해 주세요.

${commonConditionBlock}

${directAiBody}`;
      }

      return `[1. AI 역할 및 협의형 제작 안내]
당신은 대한민국 특성화고·직업계고 교육과정 전문가이자 읽걷쓰AI 수업 설계 파트너입니다.
교사가 아래 조건을 바탕으로 **먼저 수업 설계안을 협의·확정한 뒤**, 교사의 최종 승인 시 바로 인쇄하거나 한글·워드 문서로 옮겨 쓸 수 있는 **학생용 읽걷쓰AI 수업활동지**를 완성해 주세요.

${commonConditionBlock}

${buildCollaborativeWorkflowSection({
  toolKind: 'reading_worksheet',
  detailLevel: promptLevel,
  outputMode: 'direct_ai',
})}

[7. 최종 제작 승인 이후에만 적용되는 작성 원칙 및 문서 출력 규칙]
※ 위 1~3단계 협의 중에는 아래 문서 전체를 생성하지 말고, 교사가 최종 제작을 승인한 4단계 이후에만 아래 원칙과 형식을 모두 반영하여 완성 문서를 출력하세요.

${directAiBody}

[8. 최종 결과물 활용 안내]
- 최종 완성 문서를 생성한 뒤, 교사가 한글(HWP)·워드·구글 문서로 복사해 바로 수업에 활용할 수 있음을 짧게 안내하세요.`;
    }

    // 방식 B: 스튜디오에서 편집·인쇄하기 (JSON 출력 유지)
    const jsonTemplate = `\`\`\`json
{
  "schemaVersion": "1.0",
  "documentType": "reading_worksheet",
  "readingWorksheet": {
    "documentTitle": "${topic}",
    "documentSubtitle": "읽걷쓰AI 수업활동지 · ${LESSON_MODE_LABELS[input.lessonMode]} (${diffMeta.short})",
    "studentInfoFields": ${
      input.lessonMode === 'group'
        ? '["학년 / 반", "모둠명", "학번", "성명"]'
        : input.lessonMode === 'discussion'
          ? '["학년 / 반", "토론 조 / 입장", "학번", "성명"]'
          : '["학년 / 반", "학번", "성명"]'
    },
    "readingSection": {
      "id": "reading",
      "title": "1. 읽고·탐색하기",
      "visible": true,
      "pageBreakBefore": false,
      "guideText": "자료 읽는 방법 안내 (1~2문장)",
      "materials": [
        {
          "id": "mat-1",
          "title": "[자료 1] 구체적 제목",
          "materialType": "사례 자료",
          "sourceNote": "출처 또는 [가상 사례] 표기",
          "isVirtualCase": true,
          "factCheckRequired": true,
          "factCheckNote": "사실·법규 확인이 필요한 사항 안내",
          "paragraphs": [
            "첫 번째 문단 (구체적인 직무·생활 사례가 드러나게 3~5문장으로 충실히 작성)",
            "두 번째 문단 (핵심 개념·원리 또는 문제 상황이 드러나게 3~5문장으로 작성)"
          ],
          "keyTerms": [
            { "term": "핵심 용어 1", "explanation": "고등학생 눈높이의 명확한 설명" }
          ],
          "comparisonBox": {
            "leftTitle": "비교 기준 A",
            "leftItems": ["구체적 사례 1", "구체적 사례 2"],
            "rightTitle": "비교 기준 B",
            "rightItems": ["구체적 기준 1", "구체적 기준 2"]
          }
        }
      ],
      "questions": [
        {
          "id": "q-1",
          "number": 1,
          "instruction": "어느 자료를 보고 무엇을 정리할지 구체적 지시문",
          "promptQuestion": "[자료 1]에서 구체적 근거 2가지를 찾아 비교하는 명확한 질문",
          "scaffoldHint": "선택적 힌트",
          "spaceType": "table",
          "tableColumns": ["열 제목 1", "열 제목 2", "열 제목 3"],
          "emptyRowCount": 2
        },
        {
          "id": "q-2",
          "number": 2,
          "instruction": "구체적 조건이 포함된 사고 확장 지시문",
          "promptQuestion": "기준·개수·대상이 명확히 제시된 서술형 질문",
          "spaceType": "lines",
          "linesCount": 3
        }
      ]
    },
    "aiInquirySection": {
      "id": "ai-inquiry",
      "title": "2. AI와 함께 탐구하고·검증하기",
      "visible": true,
      "pageBreakBefore": false,
      "guideSummary": "${LESSON_MODE_LABELS[input.lessonMode]} 방식에 맞는 AI 질의·검증 안내",
      "steps": [
        {
          "id": "ai-step-1",
          "stepNumber": 1,
          "stepTitle": "구체적 AI 질문 설계 및 실행",
          "instruction": "AI에게 어떤 조건을 주어 질문할지 안내",
          "promptExample": "예시 질문: \\"실제 학생이 복사·응용해 쓸 수 있는 구체적 프롬프트 예시\\"",
          "spaceType": "lines",
          "linesCount": 3
        },
        {
          "id": "ai-step-2",
          "stepNumber": 2,
          "stepTitle": "AI 응답 요약 및 사실 교차 검증",
          "instruction": "AI 답변 중 반드시 사실 확인이 필요한 부분을 출처와 비교해 기록하세요.",
          "spaceType": "comparison_table",
          "tableColumns": ["AI가 제시한 핵심 내용", "사실 확인 결과 (일치 / 보완 필요)", "확인한 공식 출처·근거"],
          "tableRowLabels": ["핵심 내용 ①", "핵심 내용 ②"]
        }
      ],
      "verificationCriteria": [
        { "id": "ver-1", "checkPoint": "점검 항목 1", "howToVerify": "구체적 확인 방법" },
        { "id": "ver-2", "checkPoint": "점검 항목 2", "howToVerify": "구체적 확인 방법" }
      ]
    },
    "writingReflectionSection": {
      "id": "writing-reflection",
      "title": "3. 나의 생각으로 쓰고 성찰하기",
      "visible": true,
      "pageBreakBefore": false,
      "activityStructureLabel": "${LESSON_MODE_LABELS[input.lessonMode]} 산출물 활동",
      "writingPrompt": "쓰기 활동 과제 안내",
      "sentenceStarters": ${
        diff <= 2
          ? '["1) 자료에서 확인한 핵심 사실은 ______________________ 이다.", "2) AI 검증 결과 주의할 점은 ______________________ 이다.", "3) 따라서 앞으로 나는 ______________________ 하겠다."]'
          : '[]'
      },
      "structuredTables": [
        {
          "id": "mode-table-1",
          "title": "${LESSON_MODE_LABELS[input.lessonMode]} 구조화 활동표 제목",
          "description": "표 작성 안내",
          "headers": ["구분", "핵심 근거·역할", "구체적 내용·결론"],
          "rowCount": 3,
          "presetRowLabels": ["항목 1", "항목 2", "항목 3"]
        }
      ],
      "reflectionPrompt": "[성찰 질문] 오늘 수업을 통해 새롭게 알게 된 점과 AI 활용 시 지킬 기준을 서술하세요.",
      "writingLinesCount": ${sessionCount <= 1 ? 3 : 5}
    },
    "selfCheckSection": {
      "id": "self-check",
      "title": "4. 오늘의 자기 점검",
      "visible": true,
      "pageBreakBefore": false,
      "guideText": "오늘 활동 내용을 스스로 점검하고 해당하는 칸에 표시(✓)하세요.",
      "items": [
        { "id": "sc-1", "category": "읽기·탐색", "criterion": "구체적 점검 문항 1" },
        { "id": "sc-2", "category": "AI 검증", "criterion": "구체적 점검 문항 2" },
        { "id": "sc-3", "category": "쓰기·성찰", "criterion": "구체적 점검 문항 3" }
      ]
    },
    "teacherFeedbackSection": {
      "id": "teacher-feedback",
      "title": "5. 교사 피드백 및 지도 확인",
      "visible": true,
      "pageBreakBefore": false,
      "guidanceFocus": ["교사용 핵심 관찰 기준 1", "교사용 핵심 관찰 기준 2"],
      "feedbackLinesCount": 3
    }
  }
}
\`\`\``;

    const jsonOutputGuide = `[${promptLevel === 'basic' ? '2' : '3'}. 출력 형식 및 선생님 안내문 출력 규칙 (매우 중요)]
- 모든 문자열 값은 실제 수업에 바로 인쇄해 쓸 수 있는 자연스럽고 완성도 높은 한국어로 채우세요.
- 응답은 반드시 다음 3단 순서로만 출력하세요. (안내 문구에는 중괄호나 추가 코드블록을 절대 넣지 마세요.)
  1) 첫 줄: "선생님, 요청하신 **읽걷쓰AI 수업활동지** 자료 생성을 완료했습니다. 아래 코드 상자를 복사해 웹앱으로 가져가세요."
  2) 이어서: 아래 JSON 구조 **하나만** \`\`\`json 코드블록으로 정확히 출력
  3) 코드블록 바로 아래: 선생님께서 헷갈리지 않도록 아래 안내문을 그대로 출력
     "---
     다음 단계 안내 ('수업설계 스튜디오'로 가져오기)
     1. 위 JSON 코드 박스 **위쪽(오른쪽 상단)의 [코드 복사]** 버튼을 누르세요.
     2. **'수업설계 스튜디오'** 화면으로 돌아가 **[2. 프롬프트·붙여넣기]** 탭(스튜디오에서 편집·인쇄 방식)을 누르세요.
     3. 붙여넣기 칸에 그대로 붙여넣고(Ctrl+V) **[붙여넣은 결과로 A4 문서 구성하기]** 버튼을 누르면 A4 학습지로 자동 완성됩니다."

${jsonTemplate}`;

    const readingRulesAndSchema =
      promptLevel === 'basic'
        ? `[핵심 작성 지침]
- ${sessionGuide}
- 탐색 질문은 자료 출처·개수·비교 기준이 명시된 구체적 질문으로 작성하고, 교사가 입력하지 않은 코드·법령·통계는 임의로 만들지 마세요.
- 가상 사례는 반드시 \`isVirtualCase: true\`로 표기하세요.

${jsonOutputGuide}`
        : `[교육적 작성 원칙 (반드시 준수)]
1) 차시 분량 반영: ${sessionGuide}
2) 구체적이고 명확한 질문 작성: "어떻게 생각하나요?" 같은 포괄적 질문을 피하고, 반드시 "[자료 1]에서 ~를 몇 가지 찾고, ~ 기준과 비교해 서술하시오"처럼 자료 출처·개수·판단 기준이 명시된 구체적 질문을 만드세요.
3) 난이도(${diff}단계) 반영:
   - 1~2단계: 쉬운 어휘, 핵심 용어 풀이 필수, 각 질문마다 \`scaffoldHint\` 제공, \`sentenceStarters\`(문장 완성 틀) 3줄 필수 제공.
   - 3단계: 개념과 실무 사례 균형, 스스로 질문 생성 및 근거 제시.
   - 4~5단계: 상충하는 복수 관점 비교, 출처·법규·통계 비판적 검증, 예상 반론 탐색 강조.
4) 수업 유형 일치: \`writingReflectionSection.structuredTables\`는 반드시 \`${LESSON_MODE_LABELS[input.lessonMode]}\` 활동에 맞는 표로 구성하세요.

${buildQualityConsistencyRules(input, sessionCount, perSessionText, totalTimeText)}

${jsonOutputGuide}`;

    if (creationMode === 'direct') {
      if (promptLevel === 'basic') {
        return `당신은 대한민국 특성화고·직업계고 수업 설계 전문가입니다.
아래 수업 조건을 반영해 학생용 **읽걷쓰AI 수업활동지** JSON 데이터를 작성해 주세요.

${commonConditionBlock}

${readingRulesAndSchema}`;
      }

      return `당신은 대한민국 특성화고·직업계고 교육과정 전문가이자 수업 설계자입니다.
아래 교사의 수업 설계 조건을 정확히 반영하여, 학생들이 수업 시간에 바로 출력해 사용할 수 있는 **읽걷쓰AI 수업활동지** JSON 데이터를 작성해 주세요.

${commonConditionBlock}

${readingRulesAndSchema}`;
    }

    return `[1. AI 역할 및 협의형 제작 안내]
당신은 대한민국 특성화고·직업계고 교육과정 전문가이자 읽걷쓰AI 수업 설계 파트너입니다.
교사가 아래 수업 조건을 바탕으로 **먼저 수업 설계안을 협의·확정한 뒤**, 교사의 최종 제작 승인 시에만 **읽걷쓰AI 수업활동지** JSON 데이터를 작성해 주세요.

${commonConditionBlock}

${buildCollaborativeWorkflowSection({
  toolKind: 'reading_worksheet',
  detailLevel: promptLevel,
  outputMode: 'studio_json',
})}

[7. 최종 제작 승인 이후에만 적용되는 작성 원칙 · 품질 기준 · JSON 출력 규칙]
※ 위 1~3단계 협의 중에는 JSON 코드나 3단 고정 안내문을 출력하지 마세요. 교사가 최종 제작을 승인한 4단계 이후에만 아래 원칙·품질 기준·출력 규칙과 JSON 스키마를 반드시 준수하여 생성하세요.

${readingRulesAndSchema}

[8. 최종 결과물 활용 안내]
- 최종 JSON을 생성한 뒤, 교사가 '수업설계 스튜디오' [2. 프롬프트·붙여넣기] 탭에 붙여넣어 A4 활동지로 조판·인쇄하거나 필요에 따라 외부 AI 문서 형태로도 재활용할 수 있음을 안내하세요.`;
  }

  // ============================================================================
  // 2. 직업계고 실무 프로젝트 설계서
  // ============================================================================
  const targetSessions = Math.max(sessionCount, 1);
  const perDurationLabel = timing.perSessionMinutes
    ? `${timing.perSessionMinutes}분`
    : input.sessionMinutes.trim() || '1차시 수업시간';

  const selectedProjParts = [
    projectVisibility.basicInfo ? '1. 기본 정보' : null,
    projectVisibility.overview ? '2. 개요·성취기준·목표' : null,
    projectVisibility.scenario ? '3. 실무 상황·수행과제' : null,
    projectVisibility.sessions ? '4. 차시별 활동' : null,
    projectVisibility.deliverables ? '5. 최종 산출물 기준' : null,
    projectVisibility.evaluation ? '6. 성취수준·평가지표·4수준 루브릭' : null,
    projectVisibility.guidance ? '7. 실무 도구·안전 지도' : null,
  ]
    .filter(Boolean)
    .join(', ');

  const projectConditionBlock = `[1. 교사 입력 프로젝트 설계 조건]
- 학교 / 학과 / 학년 / 교과: ${school} / ${department} / ${grade} / ${subject}
- 프로젝트 주제: ${topic}
- 운영 차시 및 시간: ${input.sessions || `${targetSessions}차시`} (${perSessionText}, ${totalTimeText})
- 학생 수준 및 세분화 난이도: ${STUDENT_LEVEL_LABELS[input.studentLevel]} · ${diffMeta.short} (${diffMeta.desc})
- 수업 유형: ${LESSON_MODE_LABELS[input.lessonMode]}
- AI 활용 정도: ${AI_USAGE_LABELS[input.aiUsageLevel]}
- 과목별 성취기준: ${input.achievementStandard?.trim() || '미입력 (임의 코드 생성 금지, 교과 맥락 기반 목표 서술)'}
- 핵심 수업 목표: ${input.objectives.trim() || '직무 시나리오 기반 실무 산출물 완결'}
- 교사 기대 학습목표 도달 정도: ${input.expectedMastery?.trim() || '전 학생이 핵심 수행과제와 제출 규격을 기한 내 완성'}
- 교사가 실행하고자 하는 수행과제: ${input.desiredTasks?.trim() || '기획·실행·검수 단계별 실무 산출물 제출'}
- 교사 추가 요청사항: ${input.teacherNotes.trim() || '학교 실습 환경 및 안전·저작권 지도 포함'}
- 포함 영역: ${selectedProjParts || '7대 영역 전체'}`;

  const projectDirectAiBody =
    promptLevel === 'basic'
      ? `[핵심 작성 요청]
- 문서 구성: 1. 프로젝트 기본 정보 → 2. 개요 및 학습 목표 → 3. 실무 시나리오([가상 의뢰처] 명시) 및 수행 과제 → 4. ${targetSessions}차시 전체 교수·학습 활동표(각 차시 시간은 ${perDurationLabel} 기준, 총합 ${totalTimeText}) → 5. 최종 산출물 및 제출 기준 → 6. 평가 계획(성취수준 상/중/하, 배점 합계 100점 평가지표, 4수준 루브릭) → 7. 실무 도구·안전·저작권 유의사항.
- 마지막에 학생들에게 배부할 수 있는 **학생용 프로젝트 안내문 요약본**도 함께 붙여 주세요.
- 교사가 입력하지 않은 성취기준 코드·법령·통계를 임의로 만들지 마세요.

[출력 형식 안내]
- JSON이나 코드로 출력하지 말고, 표와 항목이 깔끔하게 정리된 **완성된 문서 형태**로 바로 출력하세요.
- 출력 마지막에 "※ 위 내용을 복사해 한글(HWP)·워드·구글 문서로 옮기거나 바로 인쇄해 활용하세요." 안내 문구를 2줄 이내로 덧붙여 주세요.`
      : `[교육적 설계 원칙]
1) 전체 차시 누락 방지: 1차시부터 **${targetSessions}차시**까지 단 한 차시도 생략하지 말고 모두 작성하세요. 각 차시 시간은 교사가 입력한 ${perDurationLabel} 기준으로 배분하여 합계가 ${totalTimeText}와 일치하게 구성하고, 학생 활동은 [도입]·[전개]·[정리]로 구체화하세요.
2) 성취기준–수행과제–평가 연계: 교사가 지정한 성취기준·수행과제·기대 도달 정도를 반영하고, 성취수준(상/중/하) → 평가지표(영역·평가방법·배점 합계 100점) → 4수준 루브릭(우수4/보통이상3/기초2/미도달1)을 일관되게 연결하세요.
3) 난이도(${diffMeta.short}) 반영: 과제 복잡도와 교사 지원(체크리스트·예시·순회 지도 포인트)을 학생 수준에 맞게 조절하세요.
4) 학생용 요약 안내문 부록: 설계서 마지막에 학생에게 바로 나누어 줄 수 있는 1쪽 분량의 학생용 프로젝트 안내문 요약을 추가로 작성하세요.

${buildQualityConsistencyRules(input, targetSessions, perSessionText, totalTimeText)}

[출력 형식 안내 (JSON 출력 금지)]
- JSON이나 코드블록으로 작성하지 말고, 교사용 설계서(7대 영역)와 학생용 안내문이 표·구분선으로 깔끔하게 정돈된 **완성 문서** 형태로 출력하세요.
- 출력 마지막에 "※ 위 내용을 복사해 한글(HWP)·워드·구글 문서로 옮기거나 바로 저장·인쇄해 활용하세요." 안내를 덧붙여 주세요.`;

  // 방식 A: 외부 AI에서 바로 완성하기 (JSON 없음)
  if (outputMode === 'direct_ai') {
    if (creationMode === 'direct') {
      if (promptLevel === 'basic') {
        return `당신은 대한민국 직업계고(특성화고) 실무 프로젝트 수업 설계 전문가입니다.
아래 조건을 바탕으로 교사가 바로 수업 준비와 평가에 활용할 수 있는 **직업계고 실무 프로젝트 수업 설계서**를 작성해 주세요.

${projectConditionBlock}

${projectDirectAiBody}`;
      }

      return `당신은 대한민국 직업계고(특성화고) NCS·실무 교과 프로젝트 수업 설계 전문가입니다.
아래 교사의 설계 조건과 의도를 정밀하게 반영하여, 교사용 수업 설계서와 학생용 안내문을 함께 갖춘 **직업계고 실무 프로젝트 설계서**를 문서 형태로 완성해 주세요.

${projectConditionBlock}

${projectDirectAiBody}`;
    }

    return `[1. AI 역할 및 협의형 제작 안내]
당신은 대한민국 직업계고(특성화고) NCS·실무 교과 프로젝트 수업 설계 파트너입니다.
교사가 아래 조건을 바탕으로 **먼저 프로젝트 설계안을 협의·확정한 뒤**, 교사의 최종 제작 승인 시 바로 활용 가능한 **직업계고 실무 프로젝트 설계서**를 완성해 주세요.

${projectConditionBlock}

${buildCollaborativeWorkflowSection({
  toolKind: 'vocational_project',
  detailLevel: promptLevel,
  outputMode: 'direct_ai',
})}

[7. 최종 제작 승인 이후에만 적용되는 작성 원칙 및 문서 출력 규칙]
※ 위 1~3단계 협의 중에는 아래 문서 전체를 생성하지 말고, 교사가 최종 제작을 승인한 4단계 이후에만 아래 원칙과 형식을 모두 반영하여 완성 문서를 출력하세요.

${projectDirectAiBody}

[8. 최종 결과물 활용 안내]
- 최종 완성 문서를 생성한 뒤, 교사가 한글(HWP)·워드·구글 문서로 복사해 바로 수업에 활용할 수 있음을 짧게 안내하세요.`;
  }

  // 방식 B: 스튜디오에서 편집·인쇄하기 (JSON 출력 유지)
  const projectJsonTemplate = `\`\`\`json
{
  "schemaVersion": "1.0",
  "documentType": "vocational_project",
  "vocationalProject": {
    "documentTitle": "${topic}",
    "documentSubtitle": "직업계고 실무 프로젝트 수업 설계서 · 교사용 (${targetSessions}차시)",
    "basicInfoSection": {
      "id": "basic-info",
      "title": "1. 프로젝트 기본 정보",
      "visible": true,
      "pageBreakBefore": false,
      "projectTitle": "구체적인 프로젝트 실행 제목",
      "targetJobRole": "연계 직무 역할",
      "ncsOrCoreCompetencies": ["핵심 직무역량 1", "핵심 직무역량 2", "핵심 직무역량 3"],
      "lessonTypeRationale": "${LESSON_MODE_LABELS[input.lessonMode]} 및 ${diffMeta.short} 수업 유형을 적용한 교육적 근거"
    },
    "overviewSection": {
      "id": "overview",
      "title": "2. 프로젝트 개요 및 학습 목표",
      "visible": true,
      "pageBreakBefore": false,
      "background": "이 프로젝트가 직무 교육에서 필요한 배경 (2~3문장)",
      "projectSummary": "전체 수업 운영 흐름 요약 (2~3문장)",
      "learningObjectives": [
        "구체적인 학습 목표 1",
        "구체적인 학습 목표 2",
        "구체적인 학습 목표 3"
      ],
      "emphasisPoints": [
        "수업 운영 시 교사가 강조할 핵심 포인트 1",
        "학교 여건에 맞춘 대체·확장 팁 2"
      ]
    },
    "scenarioSection": {
      "id": "scenario",
      "title": "3. 실무 상황 및 수행 과제",
      "visible": true,
      "pageBreakBefore": false,
      "scenarioTitle": "[가상 사례] 실무 시나리오 제목",
      "practicalContext": "학생들에게 주어지는 구체적 직무 맥락과 제약 상황 (3~4문장)",
      "studentRole": "학생의 구체적 직무 역할 및 팀 구성",
      "workingConditions": [
        "실무 제약 조건 및 규격 1",
        "실무 제약 조건 및 규격 2",
        "AI 활용 및 데이터 윤리 조건 3"
      ],
      "coreTasks": [
        { "id": "task-1", "taskCode": "TASK 01", "taskName": "수행과제명 1", "description": "구체적 수행 내용", "deliverable": "산출물 1" },
        { "id": "task-2", "taskCode": "TASK 02", "taskName": "수행과제명 2", "description": "구체적 수행 내용", "deliverable": "산출물 2" },
        { "id": "task-3", "taskCode": "TASK 03", "taskName": "수행과제명 3", "description": "구체적 수행 내용", "deliverable": "산출물 3" }
      ]
    },
    "sessionsSection": {
      "id": "sessions",
      "title": "4. 차시별 교수·학습 활동",
      "visible": true,
      "pageBreakBefore": true,
      "preferredLayout": "${targetSessions >= 5 ? 'table' : 'cards'}",
      "sessions": [
        {
          "id": "ses-1",
          "sessionLabel": "1차시",
          "title": "1차시 핵심 주제",
          "duration": "${perDurationLabel}",
          "learningContent": "핵심 학습 내용 요약",
          "studentActivities": [
            "[도입] 구체적 학생 도입 활동",
            "[전개] 구체적 실습·탐구 활동",
            "[정리] 중간 확인 및 정리"
          ],
          "teacherSupport": [
            "교사 시범 및 기준 안내",
            "순회 지도 및 피드백 포인트"
          ],
          "sessionOutput": "1차시 확인 산출물"
        }
      ]
    },
    "deliverablesSection": {
      "id": "deliverables",
      "title": "5. 최종 산출물 및 제출 기준",
      "visible": true,
      "pageBreakBefore": false,
      "finalDeliverableName": "최종 산출물 패키지 명칭",
      "requiredComponents": ["필수 제출 구성 1", "필수 제출 구성 2"],
      "submissionStandards": ["규격 및 품질 기준 1", "규격 및 품질 기준 2"],
      "verificationItems": ["제출 전 최종 확인 질문 1", "확인 질문 2"]
    },
    "evaluationSection": {
      "id": "evaluation",
      "title": "6. 프로젝트 평가 계획",
      "visible": true,
      "pageBreakBefore": false,
      "schoolAlignmentNotice": "※ 안내: 아래 성취수준·평가지표·루브릭은 본교 학업성적관리규정 및 교과 평가계획에 맞춰 배점을 조정해 활용하시기 바랍니다.",
      "evaluationMethods": ["산출물 평가", "과정 중심 관찰 평가", "발표·성찰 평가"],
      "landscapeRecommended": false,
      "achievementLevels": [
        { "level": "성취수준 상 (A/B)", "description": "상 수준 도달 기준" },
        { "level": "성취수준 중 (C/D)", "description": "중 수준 도달 기준" },
        { "level": "성취수준 하 (E)", "description": "하 수준 도달 기준" }
      ],
      "evaluationIndicators": [
        { "id": "ind-1", "area": "평가 영역 1", "indicator": "구체적 평가지표 1", "method": "산출물 평가", "points": "35점" },
        { "id": "ind-2", "area": "평가 영역 2", "indicator": "구체적 평가지표 2", "method": "관찰·실습 평가", "points": "35점" },
        { "id": "ind-3", "area": "평가 영역 3", "indicator": "구체적 평가지표 3", "method": "검증·발표 평가", "points": "30점" }
      ],
      "rubric": [
        {
          "id": "rub-1",
          "criterion": "평가 요소 1",
          "weight": "35%",
          "excellent": "우수(4) 행동 수준",
          "good": "보통 이상(3) 행동 수준",
          "basic": "기초(2) 행동 수준",
          "insufficient": "미도달(1) 행동 수준"
        }
      ]
    },
    "guidanceSection": {
      "id": "guidance",
      "title": "7. 실무 도구 활용 및 교사 지도 유의사항",
      "visible": true,
      "pageBreakBefore": false,
      "tools": [
        { "id": "tool-1", "category": "실무 소프트웨어", "toolName": "학교 보유 가능 도구명", "purpose": "활용 목적", "schoolCheckRequired": true },
        { "id": "tool-2", "category": "생성형 AI", "toolName": "ChatGPT 또는 Gemini", "purpose": "보조 활용 목적", "schoolCheckRequired": false }
      ],
      "aiUsagePolicy": "AI 활용 범위와 사실 검증 지도 원칙",
      "safetyAndEthicsPoints": ["저작권·라이선스 유의사항", "개인정보·실습 안전 유의사항"],
      "facilityCheckNotice": "※ 학교 현장 확인 필요: 실습실 장비, 소프트웨어 라이선스 및 안전 수칙 사전 점검",
      "teacherMemo": "수업 운영 팁 및 대체 방안 메모"
    }
  }
}
\`\`\``;

  const projectJsonGuide = `[${promptLevel === 'basic' ? '2' : '3'}. 출력 형식 및 선생님 안내문 출력 규칙 (매우 중요)]
- 응답은 반드시 다음 3단 순서로만 출력하세요. (안내 문구에는 중괄호나 추가 코드블록을 절대 넣지 마세요.)
  1) 첫 줄: "선생님, 요청하신 **직업계고 실무 프로젝트 설계서** 자료 생성을 완료했습니다. 아래 코드 상자를 복사해 웹앱으로 가져가세요."
  2) 이어서: 아래 JSON 구조 **하나만** \`\`\`json 코드블록으로 정확히 출력
  3) 코드블록 바로 아래: 선생님께서 헷갈리지 않도록 아래 안내문을 그대로 출력
     "---
     다음 단계 안내 ('수업설계 스튜디오'로 가져오기)
     1. 위 JSON 코드 박스 **위쪽(오른쪽 상단)의 [코드 복사]** 버튼을 누르세요.
     2. **'수업설계 스튜디오'** 화면으로 돌아가 **[2. 프롬프트·붙여넣기]** 탭(스튜디오에서 편집·인쇄 방식)을 누르세요.
     3. 붙여넣기 칸에 그대로 붙여넣고(Ctrl+V) **[붙여넣은 결과로 A4 문서 구성하기]** 버튼을 누르면 A4 설계서와 학생용 안내문으로 자동 완성됩니다."

${projectJsonTemplate}`;

  const projectRulesAndSchema =
    promptLevel === 'basic'
      ? `[핵심 작성 지침]
- \`sessionsSection.sessions\` 배열은 정확히 **1차시~${targetSessions}차시(${targetSessions}개)**로 빠짐없이 구성하고 각 차시 \`duration\`은 \`${perDurationLabel}\` 기준으로 작성하세요.
- 평가 지표 배점 합계는 100점, 루브릭 비중 합계는 100%로 맞추고, 교사가 입력하지 않은 성취기준 코드·법령·통계는 임의로 만들지 마세요.

${projectJsonGuide}`
      : `[교육적 설계 원칙 (반드시 준수)]
1) 차시별 구체적 교육 활동: \`sessionsSection.sessions\` 배열은 반드시 **1차시부터 ${targetSessions}차시까지 정확히 ${targetSessions}개 차시** 모두 작성하고(일부 생략 금지), 각 차시 시간(\`duration\`)은 \`${perDurationLabel}\` 기준으로 합계가 ${totalTimeText}와 일치하도록 구성하세요. 각 차시의 \`studentActivities\`에는 반드시 \`[도입]\`, \`[전개]\`, \`[정리]\` 형태로 교실 현장에서 바로 실행 가능한 구체적 활동 내용을 적으세요.
2) 성취기준 → 성취수준 → 평가지표 → 4수준 루브릭 연계:
   - \`achievementLevels\`: 성취수준 상(A/B), 중(C/D), 하(E) 기준 제시
   - \`evaluationIndicators\`: 3~5개 평가 영역별 구체적 평가지표, 평가 방법, 배점(합계 100점) 제시
   - \`rubric\`: 4~5개 평가 요소별 \`우수(4) / 보통 이상(3) / 기초(2) / 미도달(1)\` 행동 서술 및 비중(합계 100%) 제시
3) 학생 수준(${diffMeta.short}) 및 교사 지정 수행과제 반영: 과제의 복잡도와 스캐폴딩 수준을 난이도 ${diff}단계에 맞추고, 교사가 입력한 \`수행과제\`와 \`기대 도달 정도\`가 \`coreTasks\`와 \`learningObjectives\`에 빠짐없이 녹아들게 작성하세요.
4) 가상 의뢰처·실습 안전 원칙: 실제 특정 기업이나 개인정보를 침해하지 않도록 \`[가상 사례]\` 가상 의뢰처·가상 데이터를 활용하고, 저작권·개인정보·실습 안전 유의사항을 명시하세요.

${buildQualityConsistencyRules(input, targetSessions, perSessionText, totalTimeText)}

${projectJsonGuide}`;

  if (creationMode === 'direct') {
    if (promptLevel === 'basic') {
      return `당신은 대한민국 직업계고(특성화고) 실무 프로젝트 수업 설계 전문가입니다.
아래 조건을 바탕으로 **직업계고 실무 프로젝트 수업 설계서** JSON 데이터를 작성해 주세요.

${projectConditionBlock}

${projectRulesAndSchema}`;
    }

    return `당신은 대한민국 직업계고(특성화고) NCS·실무 교과 프로젝트 수업 설계 전문가입니다.
아래 교사가 입력한 교과 정보와 의도를 바탕으로, 별도 편집 없이 바로 수업에 활용하고 학생 안내문으로도 변환할 수 있는 **직업계고 실무 프로젝트 수업 설계서** JSON 데이터를 작성해 주세요.

${projectConditionBlock}

${projectRulesAndSchema}`;
  }

  return `[1. AI 역할 및 협의형 제작 안내]
당신은 대한민국 직업계고(특성화고) NCS·실무 교과 프로젝트 수업 설계 파트너입니다.
교사가 아래 설계 조건을 바탕으로 **먼저 프로젝트 설계안을 협의·확정한 뒤**, 교사의 최종 제작 승인 시에만 **직업계고 실무 프로젝트 수업 설계서** JSON 데이터를 작성해 주세요.

${projectConditionBlock}

${buildCollaborativeWorkflowSection({
  toolKind: 'vocational_project',
  detailLevel: promptLevel,
  outputMode: 'studio_json',
})}

[7. 최종 제작 승인 이후에만 적용되는 작성 원칙 · 품질 기준 · JSON 출력 규칙]
※ 위 1~3단계 협의 중에는 JSON 코드나 3단 고정 안내문을 출력하지 마세요. 교사가 최종 제작을 승인한 4단계 이후에만 아래 원칙·품질 기준·출력 규칙과 JSON 스키마를 반드시 준수하여 생성하세요.

${projectRulesAndSchema}

[8. 최종 결과물 활용 안내]
- 최종 JSON을 생성한 뒤, 교사가 '수업설계 스튜디오' [2. 프롬프트·붙여넣기] 탭에 붙여넣어 교사용 A4 설계서와 학생용 안내문으로 자동 완성하거나 외부 AI 문서 출력 모드로 활용할 수 있음을 안내하세요.`;
}
