import {
  AiGeneratedDocumentBody,
  DocumentLayoutOptions,
  DocumentSource,
  DocumentTransformResult,
  DocumentType,
  LessonDocumentPayload,
  ReadingWorksheetData,
  SectionLayoutMeta,
  VocationalProjectData,
} from '../types/document';

export const DEFAULT_LAYOUT_OPTIONS: DocumentLayoutOptions = {
  orientation: 'portrait',
  showPageNumbers: true,
  fontScale: 1,
};

function normalizeSectionMeta<T extends SectionLayoutMeta>(
  section: Partial<T> | undefined,
  fallbackId: string,
  fallbackTitle: string
): T {
  return {
    ...(section as T),
    id: section?.id || fallbackId,
    title: section?.title || fallbackTitle,
    visible: section?.visible ?? true,
    pageBreakBefore: section?.pageBreakBefore ?? false,
  };
}

function asStringArray(value: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.map((v) => String(v ?? '').trim()).filter(Boolean);
}

function normalizeReadingWorksheet(
  raw: Partial<ReadingWorksheetData>,
  fallbackTitle: string
): { data: ReadingWorksheetData; warnings: string[] } {
  const warnings: string[] = [];
  const readingRaw = (raw.readingSection ?? {}) as Partial<ReadingWorksheetData['readingSection']>;
  const aiRaw = (raw.aiInquirySection ?? {}) as Partial<ReadingWorksheetData['aiInquirySection']>;
  const writingRaw = (raw.writingReflectionSection ?? {}) as Partial<
    ReadingWorksheetData['writingReflectionSection']
  >;
  const selfRaw = (raw.selfCheckSection ?? {}) as Partial<ReadingWorksheetData['selfCheckSection']>;
  const feedbackRaw = (raw.teacherFeedbackSection ?? {}) as Partial<
    ReadingWorksheetData['teacherFeedbackSection']
  >;

  const materials = Array.isArray(readingRaw.materials)
    ? readingRaw.materials.map((m, idx) => ({
        id: m.id || `mat-${idx + 1}`,
        title: m.title || `[자료 ${idx + 1}] 읽기 자료`,
        materialType: m.materialType || '사례 자료',
        sourceNote: m.sourceNote || '수업용 자료',
        isVirtualCase: Boolean(m.isVirtualCase),
        factCheckRequired: Boolean(m.factCheckRequired),
        factCheckNote: m.factCheckNote,
        paragraphs: asStringArray(m.paragraphs, ['자료 본문을 입력해 주세요.']),
        keyTerms: Array.isArray(m.keyTerms) ? m.keyTerms : undefined,
        comparisonBox: m.comparisonBox,
      }))
    : [];

  if (materials.length === 0) {
    warnings.push('읽기 자료(materials)가 비어 있어 본문 직접 수정 탭에서 추가하실 수 있습니다.');
  }

  const questions = Array.isArray(readingRaw.questions)
    ? readingRaw.questions.map((q, idx) => ({
        id: q.id || `q-${idx + 1}`,
        number: typeof q.number === 'number' ? q.number : idx + 1,
        instruction: q.instruction || '자료를 읽고 핵심 내용을 정리하세요.',
        promptQuestion: q.promptQuestion || `탐구 질문 ${idx + 1}`,
        scaffoldHint: q.scaffoldHint,
        spaceType: q.spaceType || 'lines',
        linesCount: q.linesCount ?? 3,
        tableColumns: q.tableColumns,
        tableRowLabels: q.tableRowLabels,
        emptyRowCount: q.emptyRowCount ?? 2,
      }))
    : [];

  if (questions.length === 0) {
    warnings.push('탐색 질문(questions)이 비어 있어 필요 시 직접 추가해 주세요.');
  }

  const steps = Array.isArray(aiRaw.steps)
    ? aiRaw.steps.map((s, idx) => ({
        id: s.id || `ai-step-${idx + 1}`,
        stepNumber: typeof s.stepNumber === 'number' ? s.stepNumber : idx + 1,
        stepTitle: s.stepTitle || `AI 탐구 단계 ${idx + 1}`,
        instruction: s.instruction || 'AI에게 질문하고 답변의 타당성을 검증하세요.',
        promptExample: s.promptExample,
        spaceType: s.spaceType || 'lines',
        linesCount: s.linesCount ?? 3,
        tableColumns: s.tableColumns,
        tableRowLabels: s.tableRowLabels,
      }))
    : [];

  const verificationCriteria = Array.isArray(aiRaw.verificationCriteria)
    ? aiRaw.verificationCriteria.map((v, idx) => ({
        id: v.id || `ver-${idx + 1}`,
        checkPoint: v.checkPoint || `검증 항목 ${idx + 1}`,
        howToVerify: v.howToVerify || '공식 출처와 대조 확인',
      }))
    : [];

  const structuredTables = Array.isArray(writingRaw.structuredTables)
    ? writingRaw.structuredTables.map((st, idx) => ({
        id: st.id || `st-${idx + 1}`,
        title: st.title || '활동 정리표',
        description: st.description || '',
        headers: asStringArray(st.headers, ['구분', '핵심 내용', '비고']),
        rowCount: typeof st.rowCount === 'number' && st.rowCount > 0 ? st.rowCount : 3,
        presetRowLabels: Array.isArray(st.presetRowLabels) ? st.presetRowLabels : undefined,
      }))
    : [];

  const selfItems = Array.isArray(selfRaw.items)
    ? selfRaw.items.map((it, idx) => ({
        id: it.id || `sc-${idx + 1}`,
        category: it.category || '자기 점검',
        criterion: it.criterion || `학습 목표 점검 항목 ${idx + 1}`,
      }))
    : [];

  return {
    data: {
      documentTitle: raw.documentTitle || fallbackTitle || '읽걷쓰AI 수업활동지',
      documentSubtitle: raw.documentSubtitle || '읽걷쓰AI 수업활동지',
      studentInfoFields: asStringArray(raw.studentInfoFields, ['학년 / 반', '학번', '성명']),
      readingSection: {
        ...normalizeSectionMeta(readingRaw, 'reading', '1. 읽고·탐색하기'),
        guideText: readingRaw.guideText || '아래 자료를 읽고 핵심 근거를 표시한 뒤 질문에 답해 보세요.',
        materials,
        questions,
      },
      aiInquirySection: {
        ...normalizeSectionMeta(aiRaw, 'ai-inquiry', '2. AI와 함께 탐구하고·검증하기'),
        guideSummary: aiRaw.guideSummary || 'AI에게 질문하고 답변이 사실과 맞는지 검증합니다.',
        steps,
        verificationCriteria,
      },
      writingReflectionSection: {
        ...normalizeSectionMeta(
          writingRaw,
          'writing-reflection',
          '3. 나의 생각으로 쓰고 성찰하기'
        ),
        activityStructureLabel: writingRaw.activityStructureLabel || '탐구·성찰 활동',
        writingPrompt: writingRaw.writingPrompt || '탐구 내용을 바탕으로 자신의 생각을 정리해 보세요.',
        sentenceStarters: Array.isArray(writingRaw.sentenceStarters)
          ? writingRaw.sentenceStarters.filter(Boolean)
          : undefined,
        structuredTables,
        reflectionPrompt:
          writingRaw.reflectionPrompt || '[성찰] 오늘 수업을 통해 새롭게 알게 된 점을 서술하세요.',
        writingLinesCount:
          typeof writingRaw.writingLinesCount === 'number' && writingRaw.writingLinesCount > 0
            ? writingRaw.writingLinesCount
            : 4,
      },
      selfCheckSection: {
        ...normalizeSectionMeta(selfRaw, 'self-check', '4. 오늘의 자기 점검'),
        guideText: selfRaw.guideText || '오늘 활동에 해당하는 칸에 ✓ 표시하세요.',
        items: selfItems,
      },
      teacherFeedbackSection: {
        ...normalizeSectionMeta(feedbackRaw, 'teacher-feedback', '5. 교사 피드백 및 지도 확인'),
        guidanceFocus: asStringArray(feedbackRaw.guidanceFocus, ['근거 활용 및 AI 검증 태도 확인']),
        feedbackLinesCount:
          typeof feedbackRaw.feedbackLinesCount === 'number' && feedbackRaw.feedbackLinesCount > 0
            ? feedbackRaw.feedbackLinesCount
            : 3,
      },
    },
    warnings,
  };
}

function normalizeVocationalProject(
  raw: Partial<VocationalProjectData>,
  fallbackTitle: string
): { data: VocationalProjectData; warnings: string[] } {
  const warnings: string[] = [];
  const basicRaw = (raw.basicInfoSection ?? {}) as Partial<VocationalProjectData['basicInfoSection']>;
  const overviewRaw = (raw.overviewSection ?? {}) as Partial<VocationalProjectData['overviewSection']>;
  const scenarioRaw = (raw.scenarioSection ?? {}) as Partial<VocationalProjectData['scenarioSection']>;
  const sessionsRaw = (raw.sessionsSection ?? {}) as Partial<VocationalProjectData['sessionsSection']>;
  const delivRaw = (raw.deliverablesSection ?? {}) as Partial<
    VocationalProjectData['deliverablesSection']
  >;
  const evalRaw = (raw.evaluationSection ?? {}) as Partial<VocationalProjectData['evaluationSection']>;
  const guidRaw = (raw.guidanceSection ?? {}) as Partial<VocationalProjectData['guidanceSection']>;

  const coreTasks = Array.isArray(scenarioRaw.coreTasks)
    ? scenarioRaw.coreTasks.map((t, idx) => ({
        id: t.id || `task-${idx + 1}`,
        taskCode: t.taskCode || `TASK 0${idx + 1}`,
        taskName: t.taskName || `수행 과제 ${idx + 1}`,
        description: t.description || '',
        deliverable: t.deliverable || '',
      }))
    : [];

  const sessions = Array.isArray(sessionsRaw.sessions)
    ? sessionsRaw.sessions.map((s, idx) => ({
        id: s.id || `ses-${idx + 1}`,
        sessionLabel: s.sessionLabel || `${idx + 1}차시`,
        title: s.title || `${idx + 1}차시 활동`,
        duration: s.duration || '50분',
        learningContent: s.learningContent || '',
        studentActivities: asStringArray(s.studentActivities, ['핵심 실습 활동 수행']),
        teacherSupport: asStringArray(s.teacherSupport, ['순회 지도 및 피드백']),
        sessionOutput: s.sessionOutput || '차시 확인 산출물',
      }))
    : [];

  if (sessions.length === 0) {
    warnings.push('차시별 활동 목록(sessions)이 비어 있어 직접 추가가 필요합니다.');
  }

  const rubric = Array.isArray(evalRaw.rubric)
    ? evalRaw.rubric.map((r, idx) => ({
        id: r.id || `rub-${idx + 1}`,
        criterion: r.criterion || `평가 요소 ${idx + 1}`,
        weight: r.weight || '25%',
        excellent: r.excellent || '',
        good: r.good || '',
        basic: r.basic || '',
        insufficient: r.insufficient || '',
      }))
    : [];

  if (!Array.isArray(evalRaw.achievementLevels) || evalRaw.achievementLevels.length === 0) {
    warnings.push('성취수준(상/중/하) 항목이 빠져 있어 기본 문구 외 직접 보완할 수 있습니다.');
  }
  if (!Array.isArray(evalRaw.evaluationIndicators) || evalRaw.evaluationIndicators.length === 0) {
    warnings.push('세부 평가지표 항목이 빠져 있어 본문 직접 수정에서 추가할 수 있습니다.');
  }

  const tools = Array.isArray(guidRaw.tools)
    ? guidRaw.tools.map((t, idx) => ({
        id: t.id || `tool-${idx + 1}`,
        category: t.category || '실무 도구',
        toolName: t.toolName || '',
        purpose: t.purpose || '',
        schoolCheckRequired: Boolean(t.schoolCheckRequired),
      }))
    : [];

  return {
    data: {
      documentTitle: raw.documentTitle || fallbackTitle || '직업계고 실무 프로젝트 설계서',
      documentSubtitle: raw.documentSubtitle || '직업계고 실무 프로젝트 수업 설계서 · 교사용',
      basicInfoSection: {
        ...normalizeSectionMeta(basicRaw, 'basic-info', '1. 프로젝트 기본 정보'),
        projectTitle: basicRaw.projectTitle || fallbackTitle || '실무 프로젝트',
        targetJobRole: basicRaw.targetJobRole || '관련 실무 담당자',
        ncsOrCoreCompetencies: asStringArray(basicRaw.ncsOrCoreCompetencies, ['직무 수행 역량']),
        lessonTypeRationale: basicRaw.lessonTypeRationale || '학생 수준 및 교과 특성을 반영한 프로젝트 구성',
      },
      overviewSection: {
        ...normalizeSectionMeta(overviewRaw, 'overview', '2. 프로젝트 개요 및 학습 목표'),
        background: overviewRaw.background || '',
        projectSummary: overviewRaw.projectSummary || '',
        learningObjectives: asStringArray(overviewRaw.learningObjectives, ['실무 역량 기반 산출물 완성']),
        emphasisPoints: asStringArray(overviewRaw.emphasisPoints, ['과정 중심 점검 및 안전 지도']),
      },
      scenarioSection: {
        ...normalizeSectionMeta(scenarioRaw, 'scenario', '3. 실무 상황 및 수행 과제'),
        scenarioTitle: scenarioRaw.scenarioTitle || '실무 프로젝트 시나리오',
        practicalContext: scenarioRaw.practicalContext || '',
        studentRole: scenarioRaw.studentRole || '실무 담당자',
        workingConditions: asStringArray(scenarioRaw.workingConditions, ['가상 데이터 및 안전 원칙 준수']),
        coreTasks,
      },
      sessionsSection: {
        ...normalizeSectionMeta(sessionsRaw, 'sessions', '4. 차시별 교수·학습 활동'),
        preferredLayout: sessionsRaw.preferredLayout === 'cards' ? 'cards' : 'table',
        sessions,
      },
      deliverablesSection: {
        ...normalizeSectionMeta(delivRaw, 'deliverables', '5. 최종 산출물 및 제출 기준'),
        finalDeliverableName: delivRaw.finalDeliverableName || '최종 실무 산출물 패키지',
        requiredComponents: asStringArray(delivRaw.requiredComponents, ['최종 결과물 1부']),
        submissionStandards: asStringArray(delivRaw.submissionStandards, ['제시된 규격 및 기한 준수']),
        verificationItems: asStringArray(delivRaw.verificationItems, ['개인정보·저작권 이상 유무 점검']),
      },
      evaluationSection: {
        ...normalizeSectionMeta(evalRaw, 'evaluation', '6. 프로젝트 평가 계획'),
        schoolAlignmentNotice:
          evalRaw.schoolAlignmentNotice ||
          '※ 안내: 아래 평가 지표와 루브릭 기준은 본교 학업성적관리규정 및 교과 평가계획에 맞춰 조정하여 활용하시기 바랍니다.',
        evaluationMethods: asStringArray(evalRaw.evaluationMethods, ['산출물 평가', '과정 관찰 평가']),
        landscapeRecommended: Boolean(evalRaw.landscapeRecommended),
        achievementLevels: Array.isArray(evalRaw.achievementLevels)
          ? evalRaw.achievementLevels
          : undefined,
        evaluationIndicators: Array.isArray(evalRaw.evaluationIndicators)
          ? evalRaw.evaluationIndicators.map((ind, idx) => ({
              id: ind.id || `ind-${idx + 1}`,
              area: ind.area || `영역 ${idx + 1}`,
              indicator: ind.indicator || '',
              method: ind.method || '산출물 평가',
              points: ind.points || '25점',
            }))
          : undefined,
        rubric,
      },
      guidanceSection: {
        ...normalizeSectionMeta(guidRaw, 'guidance', '7. 실무 도구 활용 및 교사 지도 유의사항'),
        tools,
        aiUsagePolicy:
          guidRaw.aiUsagePolicy || 'AI 생성 내용은 보조 자료로 활용하며 공식 기준과 교차 검증합니다.',
        safetyAndEthicsPoints: asStringArray(guidRaw.safetyAndEthicsPoints, [
          '개인정보 및 저작권 준수',
        ]),
        facilityCheckNotice:
          guidRaw.facilityCheckNotice ||
          '※ 학교 현장 확인 필요: 실습실 장비·소프트웨어 환경을 수업 전 점검하세요.',
        teacherMemo: guidRaw.teacherMemo || '',
      },
    },
    warnings,
  };
}

/**
 * 프리셋, 수동 붙여넣기, 향후 AI API 응답 등 모든 경로에서 들어오는 문서 데이터를
 * 편집·미리보기·A4 인쇄가 공통으로 소비하는 정규화된 구조로 맞춥니다.
 */
export function normalizeDocumentPayload(
  payload: LessonDocumentPayload,
  sourceOverride?: DocumentSource
): LessonDocumentPayload {
  const cloned = JSON.parse(JSON.stringify(payload)) as LessonDocumentPayload;

  cloned.schemaVersion = '1.0';
  cloned.source = sourceOverride ?? cloned.source ?? 'preset';
  cloned.layoutOptions = {
    ...DEFAULT_LAYOUT_OPTIONS,
    ...(cloned.layoutOptions ?? {}),
  };

  if (cloned.readingWorksheet) {
    cloned.readingWorksheet = normalizeReadingWorksheet(
      cloned.readingWorksheet,
      cloned.input?.topic ?? ''
    ).data;
  }

  if (cloned.vocationalProject) {
    cloned.vocationalProject = normalizeVocationalProject(
      cloned.vocationalProject,
      cloned.input?.topic ?? ''
    ).data;
  }

  return cloned;
}

/**
 * 수동 붙여넣기 결과 또는 향후 Gemini/OpenAI API 응답 본문을
 * 현재 교사의 수업 입력 정보(input)와 결합해 단일 문서 페이로드로 변환합니다.
 */
export function applyAiBodyToDocument(
  currentDoc: LessonDocumentPayload,
  aiBody: AiGeneratedDocumentBody,
  source: DocumentSource
): LessonDocumentPayload {
  const merged: LessonDocumentPayload = {
    ...currentDoc,
    schemaVersion: '1.0',
    documentType: aiBody.documentType,
    source,
    updatedAt: new Date().toISOString().slice(0, 10),
    readingWorksheet:
      aiBody.documentType === 'reading_worksheet'
        ? aiBody.readingWorksheet
        : currentDoc.readingWorksheet,
    vocationalProject:
      aiBody.documentType === 'vocational_project'
        ? aiBody.vocationalProject
        : currentDoc.vocationalProject,
  };

  return normalizeDocumentPayload(merged, source);
}

/**
 * ChatGPT / Gemini 응답 텍스트에서 JSON 객체만 안전하게 추출합니다.
 */
export function extractJsonStringFromText(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }

  return candidate.slice(firstBrace, lastBrace + 1);
}

/**
 * 교사가 외부 AI에서 복사해 붙여넣은 응답 문자열을 파싱·보정하여
 * 현재 문서의 본문(readingWorksheet / vocationalProject)으로 변환합니다.
 */
export function parseAiPasteToDocument(
  rawText: string,
  currentDoc: LessonDocumentPayload
): DocumentTransformResult {
  const jsonText = extractJsonStringFromText(rawText);
  if (!jsonText) {
    return {
      ok: false,
      errors: [
        '붙여넣은 내용에서 JSON 중괄호({ ... }) 구조를 찾지 못했습니다. AI 응답 전체를 다시 복사해 붙여넣어 주세요.',
      ],
      warnings: [],
    };
  }

  let parsed: Record<string, unknown>;
  try {
    const rawParsed: unknown = JSON.parse(jsonText);
    if (!rawParsed || typeof rawParsed !== 'object' || Array.isArray(rawParsed)) {
      return {
        ok: false,
        errors: ['JSON 최상위 구조가 객체({ ... }) 형태여야 합니다.'],
        warnings: [],
      };
    }
    parsed = rawParsed as Record<string, unknown>;
  } catch {
    return {
      ok: false,
      errors: [
        'JSON 문법이 일부 끊겼거나 올바르지 않습니다. AI가 응답을 끝까지 작성했는지 확인한 뒤 코드블록 전체를 다시 복사해 주세요.',
      ],
      warnings: [],
    };
  }

  // 문서 유형 자동 감지 (명시된 documentType 우선, 없으면 포함된 키로 판별)
  let detectedType: DocumentType = currentDoc.documentType;
  if (parsed.documentType === 'reading_worksheet' || parsed.readingWorksheet || parsed.readingSection) {
    detectedType = 'reading_worksheet';
  } else if (
    parsed.documentType === 'vocational_project' ||
    parsed.vocationalProject ||
    parsed.basicInfoSection ||
    parsed.sessionsSection
  ) {
    detectedType = 'vocational_project';
  }

  if (detectedType !== currentDoc.documentType) {
    const currentLabel =
      currentDoc.documentType === 'reading_worksheet'
        ? '읽걷쓰AI 수업활동지'
        : '직업계고 실무 프로젝트 설계서';
    return {
      ok: false,
      errors: [
        `다른 도구용 결과입니다. 현재 열린 도구(${currentLabel})에 맞는 프롬프트 결과만 반영할 수 있으며, 다른 도구를 쓰려면 상단 '대문으로'에서 해당 도구를 선택해 주세요.`,
      ],
      warnings: [],
    };
  }

  if (detectedType === 'reading_worksheet') {
    const rawBody = (
      parsed.readingWorksheet && typeof parsed.readingWorksheet === 'object'
        ? parsed.readingWorksheet
        : parsed.readingSection
          ? parsed
          : null
    ) as Partial<ReadingWorksheetData> | null;

    if (!rawBody) {
      return {
        ok: false,
        errors: ['"readingWorksheet" 또는 "readingSection" 데이터를 찾을 수 없습니다.'],
        warnings: [],
      };
    }

    const { data, warnings } = normalizeReadingWorksheet(rawBody, currentDoc.input.topic);
    const updated = applyAiBodyToDocument(
      currentDoc,
      {
        schemaVersion: '1.0',
        documentType: 'reading_worksheet',
        readingWorksheet: data,
      },
      'manual_paste'
    );
    // id 갱신해 프리뷰 상태가 새 문서를 인식하도록 함
    updated.id = `ai-rw-${Date.now()}`;
    return { ok: true, document: updated, errors: [], warnings };
  }

  const rawProject = (
    parsed.vocationalProject && typeof parsed.vocationalProject === 'object'
      ? parsed.vocationalProject
      : parsed.basicInfoSection || parsed.sessionsSection
        ? parsed
        : null
  ) as Partial<VocationalProjectData> | null;

  if (!rawProject) {
    return {
      ok: false,
      errors: ['"vocationalProject" 또는 프로젝트 섹션 데이터를 찾을 수 없습니다.'],
      warnings: [],
    };
  }

  const { data, warnings } = normalizeVocationalProject(rawProject, currentDoc.input.topic);
  const updated = applyAiBodyToDocument(
    currentDoc,
    {
      schemaVersion: '1.0',
      documentType: 'vocational_project',
      vocationalProject: data,
    },
    'manual_paste'
  );
  updated.id = `ai-vp-${Date.now()}`;
  return { ok: true, document: updated, errors: [], warnings };
}

/**
 * 저장해 둔 JSON 파일(.json)을 불러와 현재 도구에 맞는 문서 페이로드로 복원합니다.
 */
export function parseImportedJsonFile(
  rawText: string,
  fallbackDoc: LessonDocumentPayload
): DocumentTransformResult {
  const jsonText = extractJsonStringFromText(rawText);
  if (!jsonText) {
    return {
      ok: false,
      errors: ['올바른 JSON 문서 파일이 아닙니다.'],
      warnings: [],
    };
  }

  try {
    const parsed = JSON.parse(jsonText) as Partial<LessonDocumentPayload>;
    if (parsed && parsed.input && (parsed.readingWorksheet || parsed.vocationalProject)) {
      const fileType: DocumentType =
        parsed.documentType === 'reading_worksheet' || parsed.documentType === 'vocational_project'
          ? parsed.documentType
          : parsed.readingWorksheet
            ? 'reading_worksheet'
            : 'vocational_project';

      if (fileType !== fallbackDoc.documentType) {
        const currentLabel =
          fallbackDoc.documentType === 'reading_worksheet'
            ? '읽걷쓰AI 수업활동지'
            : '직업계고 실무 프로젝트 설계서';
        return {
          ok: false,
          errors: [
            `다른 도구용 결과입니다. 현재 열린 도구(${currentLabel})의 JSON 파일만 불러올 수 있습니다.`,
          ],
          warnings: [],
        };
      }

      const normalized = normalizeDocumentPayload(
        {
          ...fallbackDoc,
          ...parsed,
          id: `file-${Date.now()}`,
          documentType: fallbackDoc.documentType,
          readingWorksheet:
            fallbackDoc.documentType === 'reading_worksheet'
              ? parsed.readingWorksheet
              : undefined,
          vocationalProject:
            fallbackDoc.documentType === 'vocational_project'
              ? parsed.vocationalProject
              : undefined,
          input: { ...fallbackDoc.input, ...parsed.input },
        } as LessonDocumentPayload,
        'file_import'
      );
      return { ok: true, document: normalized, errors: [], warnings: [] };
    }
  } catch {
    return {
      ok: false,
      errors: ['JSON 파일을 읽는 중 구문 오류가 발생했습니다.'],
      warnings: [],
    };
  }

  return parseAiPasteToDocument(rawText, fallbackDoc);
}
