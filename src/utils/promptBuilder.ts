import {
  AI_USAGE_LABELS,
  CommonLessonInput,
  DIFFICULTY_DETAIL_LABELS,
  DocumentType,
  LESSON_MODE_LABELS,
  ProjectSectionVisibility,
  ReadingSectionVisibility,
  STUDENT_LEVEL_LABELS,
} from '../types/document';
import {
  DEFAULT_PROJECT_VISIBILITY,
  DEFAULT_READING_VISIBILITY,
  parseSessionCount,
  resolveDifficultyLevel,
} from './docBlocks';

export function buildAiGenerationPrompt(
  documentType: DocumentType,
  input: CommonLessonInput,
  readingVisibility: ReadingSectionVisibility = DEFAULT_READING_VISIBILITY,
  projectVisibility: ProjectSectionVisibility = DEFAULT_PROJECT_VISIBILITY
): string {
  const diff = resolveDifficultyLevel(input);
  const diffMeta = DIFFICULTY_DETAIL_LABELS[diff];
  const sessionCount = parseSessionCount(input.sessions);
  const school = input.schoolName.trim() || '인천비즈니스고등학교';
  const department = input.department.trim() || '상업계열 학과';
  const subject = input.subject.trim() || '전공 교과';
  const grade = input.grade.trim() || '2학년';
  const topic = input.topic.trim() || '수업 핵심 주제';

  if (documentType === 'reading_worksheet') {
    const modeDetail =
      input.lessonMode === 'group'
        ? '모둠협력형 (모둠 역할 분담표 + 모둠 공동 의사결정표 포함)'
        : input.lessonMode === 'discussion'
          ? '토의·토론형 (찬반/대안 복수 관점 비교 + 주장·근거·반박·재반박 기록표 포함)'
          : '개별탐구형 (개인 핵심 질문 탐구 + 개인 적용 계획표 포함)';

    const sessionGuide =
      sessionCount <= 1
        ? '1차시(50분) 집중형이므로 읽기 자료는 핵심 1편(2~3문단), 탐색 질문은 구체적 2문항, AI 탐구 단계는 1~2단계로 간결하게 구성하세요.'
        : sessionCount === 2
          ? '2차시(100분) 표준 탐구형이므로 읽기 자료 2편(각 2~3문단), 탐색 질문 2~3문항, AI 탐구·교차검증 2단계, 쓰기·성찰 구조화 표를 균형 있게 구성하세요.'
          : sessionCount === 3
            ? '3차시(150분) 확장 탐구형이므로 서로 다른 관점·사례가 담긴 읽기 자료 2~3편, 단계적 탐색 질문 3문항, AI 심층 질의·비교 검증 2~3단계, 동료 교류 확장 쓰기 활동까지 풍부하게 구성하세요.'
            : `${sessionCount}차시(${sessionCount * 50}분) 장기 심화 탐구형이므로 서로 다른 관점·사례가 담긴 읽기 자료 2~3편, 단계적 탐색 질문 3~4문항, AI 심층 질의·비교 검증 2~3단계, 심화 쓰기 및 발표·상호 피드백 보완 활동까지 ${sessionCount}차시 전체 흐름에 맞게 충분히 구성하세요.`;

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

    return `당신은 대한민국 특성화고·직업계고 교육과정 전문가이자 수업 설계자입니다.
아래 교사의 수업 설계 조건을 정확히 반영하여, 학생들이 수업 시간에 바로 출력해 사용할 수 있는 **읽걷쓰AI 수업활동지** JSON 데이터를 작성해 주세요.

[1. 교사 입력 수업 조건]
- 학교 / 학과 / 학년 / 교과: ${school} / ${department} / ${grade} / ${subject}
- 수업 주제: ${topic}
- 운영 차시 및 시간: ${input.sessions || `${sessionCount}차시`} (${input.sessionMinutes || '50분 기준'})
- 학생 수준 및 세분화 난이도: ${STUDENT_LEVEL_LABELS[input.studentLevel]} · ${diffMeta.short} (${diffMeta.desc})
- 수업 유형: ${modeDetail}
- AI 활용 정도: ${AI_USAGE_LABELS[input.aiUsageLevel]}
- 수업 목표 및 강조 사항: ${input.objectives.trim() || '핵심 개념 이해 및 AI 활용 사실 검증 역량 함양'}
- 교사 추가 요청사항: ${input.teacherNotes.trim() || '없음'}
- 우선 포함 요청 영역: ${selectedParts || '전체 표준 구성'}

[2. 교육적 작성 원칙 (반드시 준수)]
1) **차시 분량 반영**: ${sessionGuide}
2) **구체적이고 명확한 질문 작성**: "어떻게 생각하나요?" 같은 포괄적 질문을 피하고, 반드시 "[자료 1]에서 ~를 몇 가지 찾고, ~ 기준과 비교해 서술하시오"처럼 **자료 출처·개수·판단 기준**이 명시된 구체적 질문을 만드세요.
3) **난이도(${diff}단계) 반영**:
   - 1~2단계: 쉬운 어휘, 핵심 용어 풀이 필수, 각 질문마다 \`scaffoldHint\` 제공, \`sentenceStarters\`(문장 완성 틀) 3줄 필수 제공.
   - 3단계: 개념과 실무 사례 균형, 스스로 질문 생성 및 근거 제시.
   - 4~5단계: 상충하는 복수 관점 비교, 출처·법규·통계 비판적 검증, 예상 반론 탐색 강조.
4) **가상 사례 및 사실 확인 원칙**: 실존 기업·개인의 확인되지 않은 분쟁 대신 교육용 가상 사례(\`isVirtualCase: true\`)를 만들고, 통계·법령·제도 관련 내용은 \`factCheckRequired: true\`와 함께 \`factCheckNote\`에 교사 확인 안내를 적으세요. 학생 개인 식별정보는 절대 넣지 마세요.
5) **수업 유형 일치**: \`writingReflectionSection.structuredTables\`는 반드시 \`${LESSON_MODE_LABELS[input.lessonMode]}\` 활동에 맞는 표로 구성하세요.

[3. 출력 형식 및 선생님 안내문 출력 규칙 (매우 중요)]
- 모든 문자열 값은 실제 수업에 바로 인쇄해 쓸 수 있는 자연스럽고 완성도 높은 한국어로 채우세요.
- 응답은 반드시 다음 3단 순서로만 출력하세요. (안내 문구에는 중괄호나 추가 코드블록을 절대 넣지 마세요.)
  1) 첫 줄: "선생님, 요청하신 **읽걷쓰AI 수업활동지** 자료 생성을 완료했습니다. 아래 코드 상자를 복사해 웹앱으로 가져가세요."
  2) 이어서: 아래 JSON 구조 **하나만** \`\`\`json 코드블록으로 정확히 출력
  3) 코드블록 바로 아래: 선생님께서 헷갈리지 않도록 아래 안내문을 그대로 출력
     "---
     다음 단계 안내 ('수업설계 스튜디오'로 가져오기)
     1. 위 JSON 코드 박스 **위쪽(오른쪽 상단)의 [코드 복사]** 버튼을 누르세요.
     2. **'수업설계 스튜디오'** 화면으로 돌아가 **[2. 프롬프트·붙여넣기]** 탭을 누르세요.
     3. 붙여넣기 칸에 그대로 붙여넣고(Ctrl+V) **[붙여넣은 결과로 A4 문서 구성하기]** 버튼을 누르면 A4 학습지로 자동 완성됩니다."

\`\`\`json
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
          "sourceNote": "출처 또는 수업용 가상 사례 표기",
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
            "leftTitle": "비교 기준 A (예: 문제 상황 / 부적절 사례)",
            "leftItems": ["구체적 사례 1", "구체적 사례 2"],
            "rightTitle": "비교 기준 B (예: 해결 기준 / 바람직한 사례)",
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
          "scaffoldHint": "선택적 힌트 (특히 1~3단계에 유용)",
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
  }

  // vocational_project
  const targetSessions = Math.min(Math.max(sessionCount, 1), 10);
  const selectedProjParts = [
    projectVisibility.basicInfo ? '기본 정보' : null,
    projectVisibility.overview ? '개요·성취기준·목표' : null,
    projectVisibility.scenario ? '실무 상황·수행과제' : null,
    projectVisibility.sessions ? '차시별 활동' : null,
    projectVisibility.deliverables ? '최종 산출물 기준' : null,
    projectVisibility.evaluation ? '성취수준·평가지표·4수준 루브릭' : null,
    projectVisibility.guidance ? '실무 도구·안전 지도' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return `당신은 대한민국 직업계고(특성화고) NCS·실무 교과 프로젝트 수업 설계 전문가입니다.
아래 교사가 입력한 교과 정보와 의도를 바탕으로, 별도 편집 없이 바로 수업에 활용하고 학생 안내문으로도 변환할 수 있는 **직업계고 실무 프로젝트 수업 설계서** JSON 데이터를 작성해 주세요.

[1. 교사 입력 프로젝트 설계 조건]
- 학교 / 학과 / 학년 / 교과: ${school} / ${department} / ${grade} / ${subject}
- 프로젝트 주제: ${topic}
- 운영 차시 및 시간: ${input.sessions || `${targetSessions}차시`} (${input.sessionMinutes || `50분 × ${targetSessions}차시`})
- 학생 수준 및 세분화 난이도: ${STUDENT_LEVEL_LABELS[input.studentLevel]} · ${diffMeta.short} (${diffMeta.desc})
- 수업 유형: ${LESSON_MODE_LABELS[input.lessonMode]}
- AI 활용 정도: ${AI_USAGE_LABELS[input.aiUsageLevel]}
- 과목별 성취기준: ${input.achievementStandard?.trim() || `${subject} 교과 성취기준에 맞춰 구체적인 성취기준 문장을 함께 반영`}
- 핵심 수업 목표: ${input.objectives.trim() || '직무 시나리오 기반 실무 산출물 완결'}
- 교사 기대 학습목표 도달 정도: ${input.expectedMastery?.trim() || '전 학생이 핵심 수행과제와 제출 규격을 기한 내 완성'}
- 교사가 실행하고자 하는 수행과제: ${input.desiredTasks?.trim() || '기획·실행·검수 단계별 실무 산출물 제출'}
- 교사 추가 요청사항: ${input.teacherNotes.trim() || '학교 실습 환경 및 안전·저작권 지도 포함'}
- 포함 영역: ${selectedProjParts || '7대 영역 전체'}

[2. 교육적 설계 원칙 (반드시 준수)]
1) **차시별 구체적 교육 활동**: \`sessionsSection.sessions\` 배열은 정확히 **${targetSessions}개 차시("1차시" ~ "${targetSessions}차시")**로 구성하고, 각 차시의 \`studentActivities\`에는 반드시 \`[도입 OO분]\`, \`[전개 OO분]\`, \`[정리 OO분]\` 형태로 교실 현장에서 바로 실행 가능한 구체적 활동 내용을 적으세요.
2) **성취기준 → 성취수준 → 평가지표 → 4수준 루브릭 연계**:
   - \`achievementLevels\`: 성취수준 상(A/B), 중(C/D), 하(E) 기준 제시
   - \`evaluationIndicators\`: 3~5개 평가 영역별 구체적 평가지표, 평가 방법, 배점(합계 100점) 제시
   - \`rubric\`: 4~5개 평가 요소별 \`우수(4) / 보통 이상(3) / 기초(2) / 미도달(1)\` 행동 서술 제시
3) **학생 수준(${diffMeta.short}) 및 교사 지정 수행과제 반영**: 과제의 복잡도와 스캐폴딩 수준을 난이도 ${diff}단계에 맞추고, 교사가 입력한 \`수행과제\`와 \`기대 도달 정도\`가 \`coreTasks\`와 \`learningObjectives\`에 빠짐없이 녹아들게 작성하세요.
4) **가상 의뢰처·실습 안전 원칙**: 실제 특정 기업이나 개인정보를 침해하지 않도록 가상 의뢰처·가상 데이터를 활용하고, 저작권·개인정보·실습 안전 유의사항을 명시하세요.

[3. 출력 형식 및 선생님 안내문 출력 규칙 (매우 중요)]
- 응답은 반드시 다음 3단 순서로만 출력하세요. (안내 문구에는 중괄호나 추가 코드블록을 절대 넣지 마세요.)
  1) 첫 줄: "선생님, 요청하신 **직업계고 실무 프로젝트 설계서** 자료 생성을 완료했습니다. 아래 코드 상자를 복사해 웹앱으로 가져가세요."
  2) 이어서: 아래 JSON 구조 **하나만** \`\`\`json 코드블록으로 정확히 출력
  3) 코드블록 바로 아래: 선생님께서 헷갈리지 않도록 아래 안내문을 그대로 출력
     "---
     다음 단계 안내 ('수업설계 스튜디오'로 가져오기)
     1. 위 JSON 코드 박스 **위쪽(오른쪽 상단)의 [코드 복사]** 버튼을 누르세요.
     2. **'수업설계 스튜디오'** 화면으로 돌아가 **[2. 프롬프트·붙여넣기]** 탭을 누르세요.
     3. 붙여넣기 칸에 그대로 붙여넣고(Ctrl+V) **[붙여넣은 결과로 A4 문서 구성하기]** 버튼을 누르면 A4 설계서와 학생용 안내문으로 자동 완성됩니다."

\`\`\`json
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
      "targetJobRole": "연계 직무 역할 (예: 경영지원팀 사무원, 콘텐츠 제작 보조원 등)",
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
      "scenarioTitle": "실무 시나리오 제목 (가상 기업/의뢰 상황)",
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
          "duration": "50분",
          "learningContent": "핵심 학습 내용 요약",
          "studentActivities": [
            "[도입 10분] 구체적 학생 도입 활동",
            "[전개 30분] 구체적 실습·탐구 활동",
            "[정리 10분] 중간 확인 및 정리"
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
}
