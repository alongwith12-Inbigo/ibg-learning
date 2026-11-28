import {
  AI_USAGE_LABELS,
  CommonLessonInput,
  DIFFICULTY_DETAIL_LABELS,
  DifficultyDetail,
  LESSON_MODE_LABELS,
  LessonMode,
  ProjectSectionVisibility,
  ReadingMaterialItem,
  ReadingSectionVisibility,
  ReadingWorksheetData,
  SessionScope,
  STUDENT_LEVEL_LABELS,
  StructuredActivityTable,
  VocationalProjectData,
} from '../types/document';

export type DocOrientation = 'portrait' | 'landscape';

export interface TableCellSpec {
  content: string | string[];
  isHeaderCell?: boolean;
  align?: 'left' | 'center';
  subtext?: string;
  isBulletList?: boolean;
  bold?: boolean;
}

export interface TableBlockSpec {
  type: 'table_block';
  id: string;
  sectionId: string;
  title?: string;
  subtitle?: string;
  headers: string[];
  colWidths?: string[];
  rows: TableCellSpec[][];
  isContinuation?: boolean;
  keepWithNext?: boolean;
  pageBreakBefore?: boolean;
  marginBottomPx: number;
}

export type DocBlock =
  | {
      type: 'doc_header';
      id: string;
      schoolLine: string;
      rightMeta: string;
      title: string;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'student_info_table';
      id: string;
      fields: string[];
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'meta_callout';
      id: string;
      leftCondition: string;
      rightTeacher?: string;
      objectiveLabel: string;
      objectiveText: string;
      teacherNoteText?: string;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'section_heading';
      id: string;
      sectionId: string;
      title: string;
      rightLabel?: string;
      guideText?: string;
      keepWithNext: true;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'reading_material_head';
      id: string;
      title: string;
      metaLabel: string;
      firstParagraph: string;
      closeBottom?: boolean;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'reading_paragraph';
      id: string;
      text: string;
      closeBottom?: boolean;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'reading_extras';
      id: string;
      material: ReadingMaterialItem;
      showFactCheckNotice: boolean;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'question_card';
      id: string;
      number: number;
      promptQuestion: string;
      instruction: string;
      scaffoldHint?: string;
      spaceType: 'short' | 'lines' | 'box' | 'table';
      linesCount?: number;
      tableColumns?: string[];
      tableRowLabels?: string[];
      emptyRowCount?: number;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'ai_step_card';
      id: string;
      stepNumber: number;
      stepTitle: string;
      instruction: string;
      promptExample?: string;
      spaceType: 'lines' | 'comparison_table' | 'checklist';
      linesCount?: number;
      tableColumns?: string[];
      tableRowLabels?: string[];
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'prose_card';
      id: string;
      heading?: string;
      paragraphs?: string[];
      listTitle?: string;
      listItems?: string[];
      mutedStyle?: boolean;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'sentence_starters';
      id: string;
      title: string;
      lines: string[];
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'writing_box';
      id: string;
      prompt: string;
      linesCount: number;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'teacher_feedback_box';
      id: string;
      guidanceFocus: string[];
      showGuidanceFocus: boolean;
      linesCount: number;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'session_card';
      id: string;
      sessionLabel: string;
      title: string;
      duration: string;
      sessionOutput: string;
      learningContent: string;
      studentActivities: string[];
      teacherSupport: string[];
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | {
      type: 'notice_box';
      id: string;
      lines: { label?: string; text: string }[];
      listItems?: string[];
      listTitle?: string;
      footerNote?: string;
      memoText?: string;
      keepWithNext?: boolean;
      pageBreakBefore?: boolean;
      marginBottomPx: number;
    }
  | TableBlockSpec;

export const DEFAULT_READING_VISIBILITY: ReadingSectionVisibility = {
  materials: true,
  materialExtras: true,
  exploreQuestions: true,
  aiInquiry: true,
  promptExamples: true,
  writingReflection: true,
  selfCheck: true,
  teacherFeedback: true,
};

export const DEFAULT_PROJECT_VISIBILITY: ProjectSectionVisibility = {
  basicInfo: true,
  overview: true,
  scenario: true,
  sessions: true,
  deliverables: true,
  evaluation: true,
  guidance: true,
};

export interface ReadingBuildOptions {
  includeTeacherNotes: boolean;
  sessionScope?: SessionScope;
  visibility?: ReadingSectionVisibility;
}

export interface ProjectBuildOptions {
  sessionLayout: 'table' | 'cards';
  visibility?: ProjectSectionVisibility;
}

export function resolveDifficultyLevel(input: CommonLessonInput): DifficultyDetail {
  if (input.difficultyLevel) {
    return input.difficultyLevel;
  }
  if (input.studentLevel === 'basic') return 2;
  if (input.studentLevel === 'advanced') return 5;
  return 3;
}

export function parseSessionCount(sessionsStr: string): number {
  const match = sessionsStr.match(/(\d+)\s*차시/);
  if (match) {
    const n = Number(match[1]);
    if (Number.isFinite(n) && n >= 1) return n;
  }
  const anyNum = sessionsStr.match(/(\d+)/);
  if (anyNum) {
    const n = Number(anyNum[1]);
    if (Number.isFinite(n) && n >= 1 && n <= 30) return n;
  }
  return 2;
}

export interface SessionTimingSummary {
  sessionCount: number;
  perSessionMinutes: number | null;
  totalMinutes: number | null;
  label: string;
}

export function resolveSessionTiming(
  sessionsStr: string,
  sessionMinutesStr?: string
): SessionTimingSummary {
  const sessionCount = parseSessionCount(sessionsStr);
  const minsText = (sessionMinutesStr ?? '').trim();

  const perTimesMatch = minsText.match(/(\d+)\s*분\s*[×x*]\s*(\d+)/);
  if (perTimesMatch) {
    const per = Number(perTimesMatch[1]);
    if (Number.isFinite(per) && per > 0) {
      const total = per * sessionCount;
      return {
        sessionCount,
        perSessionMinutes: per,
        totalMinutes: total,
        label: `총 ${total}분 (${per}분 × ${sessionCount}차시)`,
      };
    }
  }

  const sessionsMinMatch = sessionsStr.match(/(\d+)\s*분/);
  if (sessionsMinMatch) {
    const total = Number(sessionsMinMatch[1]);
    if (Number.isFinite(total) && total > 0) {
      const per = Math.round(total / sessionCount);
      return {
        sessionCount,
        perSessionMinutes: per,
        totalMinutes: total,
        label: `총 ${total}분`,
      };
    }
  }

  const singleMinMatch = minsText.match(/(\d+)\s*분/);
  if (singleMinMatch) {
    const num = Number(singleMinMatch[1]);
    if (Number.isFinite(num) && num > 0) {
      if (num <= 70 && sessionCount > 1) {
        const total = num * sessionCount;
        return {
          sessionCount,
          perSessionMinutes: num,
          totalMinutes: total,
          label: `총 ${total}분 (${num}분 × ${sessionCount}차시)`,
        };
      }
      return {
        sessionCount,
        perSessionMinutes: Math.round(num / sessionCount),
        totalMinutes: num,
        label: `총 ${num}분`,
      };
    }
  }

  return {
    sessionCount,
    perSessionMinutes: null,
    totalMinutes: null,
    label: `${sessionCount}차시`,
  };
}

function detectNativeMode(data: ReadingWorksheetData): LessonMode {
  const sub = `${data.documentSubtitle} ${data.writingReflectionSection.activityStructureLabel}`;
  if (sub.includes('토의') || sub.includes('토론')) return 'discussion';
  if (sub.includes('모둠')) return 'group';
  return 'individual';
}

function getModeAdaptedTables(
  topic: string,
  mode: LessonMode,
  nativeMode: LessonMode,
  presetTables?: StructuredActivityTable[]
): {
  activityLabel: string;
  writingPrompt: string;
  aiGuideNote: string;
  tables: StructuredActivityTable[];
  studentInfoFields: string[];
} {
  if (mode === nativeMode && presetTables && presetTables.length > 0) {
    return {
      activityLabel:
        mode === 'group'
          ? '모둠협력형 산출물 · 역할 분담 및 공동 결론 작성'
          : mode === 'discussion'
            ? '토의·토론형 · 주장·근거·반박·재반박 기록'
            : '개별탐구형 · 개인 질문 탐구 및 자기 결론 정리',
      writingPrompt: '',
      aiGuideNote: '',
      tables: presetTables,
      studentInfoFields:
        mode === 'group'
          ? ['학년 / 반', '모둠명', '학번', '성명']
          : mode === 'discussion'
            ? ['학년 / 반', '토론 조 / 입장', '학번', '성명']
            : ['학년 / 반', '학번', '성명'],
    };
  }

  const shortTopic = topic.trim() || '수업 주제';

  if (mode === 'group') {
    return {
      activityLabel: '모둠협력형 · 역할 분담 및 공동 의사결정 기록',
      writingPrompt: `"${shortTopic}"에 대해 모둠원 각자의 역할을 나누어 조사·검증한 내용을 비교하고, 최종 모둠 합의 기준을 정리하시오.`,
      aiGuideNote: '모둠 내 AI 질의 담당과 사실 검증(팩트체크) 담당을 나누어 협력적으로 교차 검증하세요.',
      studentInfoFields: ['학년 / 반', '모둠명', '학번', '성명'],
      tables: [
        {
          id: 'adapted-group-role',
          title: '모둠 역할 분담 및 협력 탐구 기록표',
          description: '모둠원 각자가 맡은 직무·탐구 역할과 기여 내용을 구체적으로 기록합니다.',
          headers: ['역할 구분', '담당 학생', '핵심 수행 내용 및 근거', '동료 확인'],
          rowCount: 4,
          presetRowLabels: ['자료 읽기·핵심 요약', 'AI 프롬프트 질의', '사실 검증(팩트체크)', '공동 결론 정리·발표'],
        },
        {
          id: 'adapted-group-decision',
          title: '모둠 공동 의사결정표',
          description: '모둠원의 서로 다른 의견을 비교한 뒤 최종 합의한 결론을 작성합니다.',
          headers: ['핵심 쟁점', '모둠원 초기 의견 비교', '최종 합의 결론 및 근거'],
          rowCount: 2,
          presetRowLabels: ['쟁점 ① (핵심 판단 기준)', '쟁점 ② (실무 적용 방안)'],
        },
      ],
    };
  }

  if (mode === 'discussion') {
    return {
      activityLabel: '토의·토론형 · 쟁점 비교 · 반박 및 재반박 기록',
      writingPrompt: `"${shortTopic}"과 관련한 찬반·대안 입장을 비교 분석하고, 토론 과정에서 나온 상대측 반박과 나의 재반박 논리를 기록하시오.`,
      aiGuideNote: 'AI에게 내 입장과 반대되는 반론 2가지를 먼저 요청해 예상 논점을 점검하고 근거의 출처를 검증하세요.',
      studentInfoFields: ['학년 / 반', '토론 조 / 입장', '학번', '성명'],
      tables: [
        {
          id: 'adapted-debate-table',
          title: '토론 참여 기록표 (주장 · 근거 · 반박 · 재반박)',
          description: '자료 근거와 AI 반론 탐색 결과를 바탕으로 토론 논점을 구조화합니다.',
          headers: ['토론 단계', '나의 핵심 주장 및 근거', '상대측 반박 요지', '재반박 또는 수용 보완'],
          rowCount: 2,
          presetRowLabels: ['1차 입론 및 근거 제시', '2차 교차 질의 및 쟁점 조정'],
        },
      ],
    };
  }

  return {
    activityLabel: '개별탐구형 · 개인 핵심 질문 탐구 및 자기 결론 정리',
    writingPrompt: `"${shortTopic}"의 자료와 AI 검증 결과를 바탕으로, 나만의 판단 기준 2가지와 실천 계획을 개별적으로 정리하시오.`,
    aiGuideNote: '내가 직접 만든 질문 1가지를 AI에게 입력하고, 답변이 자료의 사실과 일치하는지 스스로 체크리스트로 확인하세요.',
    studentInfoFields: ['학년 / 반', '학번', '성명'],
    tables: [
      {
        id: 'adapted-ind-table',
        title: '개인 탐구 정리 및 적용 계획표',
        description: '내가 발견한 핵심 근거와 실생활·실무 적용 계획을 1인 기준으로 정리합니다.',
        headers: ['탐구 항목', '자료·AI에서 찾은 핵심 근거', '나의 판단 및 적용 행동'],
        rowCount: 3,
        presetRowLabels: ['핵심 개념 정리', '주의·검증할 점', '나의 실행 원칙'],
      },
    ],
  };
}

export function buildReadingWorksheetBlocks(
  input: CommonLessonInput,
  data: ReadingWorksheetData,
  options: ReadingBuildOptions
): DocBlock[] {
  const blocks: DocBlock[] = [];
  const visibility = options.visibility ?? DEFAULT_READING_VISIBILITY;
  const sessionScope: SessionScope = options.sessionScope ?? 'all';
  const sessionCount = parseSessionCount(input.sessions);
  const diff = resolveDifficultyLevel(input);
  const diffMeta = DIFFICULTY_DETAIL_LABELS[diff];
  const nativeMode = detectNativeMode(data);
  const modeAdaptation = getModeAdaptedTables(
    input.topic,
    input.lessonMode,
    nativeMode,
    data.writingReflectionSection.structuredTables
  );

  const scopeBadgeMap: Record<SessionScope, string> = {
    all:
      sessionCount === 1
        ? '1차시 집중형'
        : sessionCount === 2
          ? '2차시 통합형'
          : sessionCount === 3
            ? '3차시 심화형'
            : `${sessionCount}차시 심화 확장형`,
    session1: '1차시 학생 탐구 학습지',
    session2: '2차시 학생 탐구 학습지',
    session3: '3차시 학생 탐구 학습지',
    session4: '4차시 학생 발표·보완 학습지',
  };

  const displayTitle = input.topic.trim() || data.documentTitle;
  const displaySubtitle =
    input.subtitleNote.trim() ||
    `읽걷쓰AI 수업활동지 · ${LESSON_MODE_LABELS[input.lessonMode]} (${scopeBadgeMap[sessionScope]})`;

  blocks.push({
    type: 'doc_header',
    id: 'rw-header',
    schoolLine: `${input.schoolName || '인천비즈니스고등학교'} · ${displaySubtitle}`,
    rightMeta: `${input.department} · ${input.grade} · ${input.subject} · ${
      sessionScope === 'all' ? input.sessions : scopeBadgeMap[sessionScope]
    }`,
    title: displayTitle,
    keepWithNext: true,
    marginBottomPx: 12,
  });

  blocks.push({
    type: 'student_info_table',
    id: 'rw-student-info',
    fields: modeAdaptation.studentInfoFields,
    keepWithNext: true,
    marginBottomPx: 12,
  });

  const timing = resolveSessionTiming(input.sessions, input.sessionMinutes);
  const totalTimeSuffix = timing.totalMinutes ? `(${timing.totalMinutes}분)` : '';
  const oneSessionSplit = timing.totalMinutes
    ? (() => {
        const t1 = Math.round(timing.totalMinutes * 0.4);
        const t2 = Math.round(timing.totalMinutes * 0.3);
        const t3 = Math.max(timing.totalMinutes - t1 - t2, 5);
        return `[1차시(${timing.totalMinutes}분) 수업 흐름] 핵심 읽기·탐색(${t1}분) → AI 질의·사실 검증(${t2}분) → 핵심 정리·자기 점검(${t3}분)`;
      })()
    : '[1차시 수업 흐름] 핵심 읽기·탐색 → AI 질의·사실 검증 → 핵심 정리·자기 점검';

  const sessionFlowNotice =
    sessionScope !== 'all'
      ? `[${scopeBadgeMap[sessionScope]}] 본 학습지는 차시별 수업 흐름에 맞춰 분배용으로 구성되었습니다.`
      : sessionCount === 1
        ? oneSessionSplit
        : sessionCount === 2
          ? `[2차시${totalTimeSuffix} 수업 흐름] 1차시(자료 읽기·탐색 질문) → 2차시(AI 교차 검증·유형별 쓰기·성찰)`
          : sessionCount === 3
            ? `[3차시${totalTimeSuffix} 확장 수업 흐름] 1차시(자료 독해·질문 생성) → 2차시(AI 탐구·유형별 교차 검증) → 3차시(심화 쓰기·공유 발표·성찰)`
            : sessionCount === 4
              ? `[4차시${totalTimeSuffix} 심화 프로젝트 수업 흐름] 1차시(자료 독해·핵심 근거 탐색) → 2차시(AI 탐구·유형별 교차 검증) → 3차시(${LESSON_MODE_LABELS[input.lessonMode]} 구조화·심화 쓰기) → 4차시(공유 발표·동료 피드백·최종 보완 및 성찰)`
              : `[${sessionCount}차시${totalTimeSuffix} 장기 탐구 수업 흐름] 1차시(자료 독해·탐색 질문) → 2~${sessionCount - 2}차시(AI 심층 탐구·교차 검증·${LESSON_MODE_LABELS[input.lessonMode]} 활동) → ${sessionCount - 1}차시(심화 쓰기·초안 완성) → ${sessionCount}차시(공유 발표·동료 피드백·최종 성찰)`;

  const objectivePrefix =
    sessionScope === 'session1'
      ? '[1차시 배움 목표]'
      : sessionScope === 'session2'
        ? '[2차시 배움 목표]'
        : sessionScope === 'session3'
          ? '[3차시 배움 목표]'
          : sessionScope === 'session4'
            ? '[4차시 배움 목표]'
            : '[오늘의 배움 목표]';

  const objectiveBody =
    sessionScope === 'session1'
      ? `${input.objectives} (이번 1차시에서는 제시된 자료의 핵심 근거를 읽고 구체적인 탐색 질문을 완성합니다.)`
      : sessionScope === 'session2'
        ? `${input.objectives} (이번 2차시에서는 AI 프롬프트 질의·교차 검증과 ${LESSON_MODE_LABELS[input.lessonMode]} 구조화 활동을 수행합니다.)`
        : sessionScope === 'session3'
          ? `${input.objectives} (${sessionCount >= 4 ? '이번 3차시에서는 탐구 근거를 종합해 모둠·개인 구조화 활동과 심화 글쓰기 초안을 완성합니다.' : '이번 3차시에서는 탐구 근거를 종합해 최종 글을 쓰고 자기 점검 및 성찰을 마칩니다.'})`
          : sessionScope === 'session4'
            ? `${input.objectives} (이번 4차시에서는 1~3차시 탐구·글쓰기 결과를 공유·발표하고 동료 피드백을 반영해 최종 보완 및 성찰을 완성합니다.)`
            : input.objectives;

  blocks.push({
    type: 'meta_callout',
    id: 'rw-meta-callout',
    leftCondition: `${LESSON_MODE_LABELS[input.lessonMode]} · ${STUDENT_LEVEL_LABELS[input.studentLevel]} (${diffMeta.short}) · AI ${AI_USAGE_LABELS[input.aiUsageLevel]}`,
    rightTeacher:
      options.includeTeacherNotes && input.teacherName ? `지도교사: ${input.teacherName}` : undefined,
    objectiveLabel: objectivePrefix,
    objectiveText: `${objectiveBody}\n${sessionFlowNotice}`,
    teacherNoteText:
      options.includeTeacherNotes && input.teacherNotes.trim()
        ? input.teacherNotes.trim()
        : undefined,
    marginBottomPx: 16,
  });

  // --------------------------------------------------------------------------
  // Section 1: 읽고·탐색하기 (all 또는 session1에 표시)
  // --------------------------------------------------------------------------
  const includeReadingSection =
    data.readingSection.visible &&
    (sessionScope === 'all' || sessionScope === 'session1') &&
    (visibility.materials || visibility.exploreQuestions);

  if (includeReadingSection) {
    const rawMaterials = data.readingSection.materials;
    const effectiveMaterials =
      sessionScope === 'all' && sessionCount === 1 && rawMaterials.length > 1
        ? rawMaterials.slice(0, 1)
        : rawMaterials;

    const rawQuestions = data.readingSection.questions;
    const effectiveQuestions =
      sessionScope === 'all' && sessionCount === 1 && rawQuestions.length > 2
        ? rawQuestions.slice(0, 2)
        : rawQuestions;

    const readingRightLabel =
      sessionScope === 'all' && sessionCount >= 2 ? '1차시 활동 영역' : undefined;

    blocks.push({
      type: 'section_heading',
      id: `sec-${data.readingSection.id}`,
      sectionId: data.readingSection.id,
      title: data.readingSection.title,
      rightLabel: readingRightLabel,
      guideText:
        diff <= 2
          ? `${data.readingSection.guideText} [기초 안내] 핵심 용어 풀이와 힌트를 먼저 확인하며 천천히 답을 적어 보세요.`
          : diff >= 4
            ? `${data.readingSection.guideText} [심화 안내] 자료 간 상충 관점과 근거의 전제를 비교하며 구체적 수치·사례를 인용하세요.`
            : data.readingSection.guideText,
      keepWithNext: true,
      pageBreakBefore: data.readingSection.pageBreakBefore,
      marginBottomPx: 10,
    });

    if (visibility.materials) {
      effectiveMaterials.forEach((mat) => {
        const [firstPara, ...restParas] = mat.paragraphs;
        const hasTerms = visibility.materialExtras && Boolean(mat.keyTerms && mat.keyTerms.length > 0);
        const hasComparison = visibility.materialExtras && Boolean(mat.comparisonBox);
        const hasFactNotice =
          visibility.materialExtras &&
          (mat.isVirtualCase || mat.factCheckRequired) &&
          (options.includeTeacherNotes || mat.isVirtualCase);
        const hasExtras = hasTerms || hasComparison || hasFactNotice;

        blocks.push({
          type: 'reading_material_head',
          id: `${mat.id}-head`,
          title: mat.title,
          metaLabel: `${mat.materialType} · ${mat.sourceNote}`,
          firstParagraph: firstPara ?? '',
          closeBottom: restParas.length === 0 && !hasExtras,
          marginBottomPx: restParas.length === 0 && !hasExtras ? 14 : 8,
        });

        restParas.forEach((para, idx) => {
          const isLastPara = idx === restParas.length - 1;
          blocks.push({
            type: 'reading_paragraph',
            id: `${mat.id}-p-${idx + 1}`,
            text: para,
            closeBottom: isLastPara && !hasExtras,
            marginBottomPx: isLastPara && !hasExtras ? 14 : 8,
          });
        });

        if (hasExtras) {
          blocks.push({
            type: 'reading_extras',
            id: `${mat.id}-extras`,
            material: mat,
            showFactCheckNotice: options.includeTeacherNotes || mat.isVirtualCase,
            marginBottomPx: 14,
          });
        }
      });
    }

    if (visibility.exploreQuestions) {
      effectiveQuestions.forEach((q) => {
        const autoScaffold =
          q.scaffoldHint ??
          (diff <= 2
            ? '힌트: 읽기 자료에서 핵심 문장을 찾아 괄호나 밑줄로 표시한 뒤, 근거 단어 1개 이상을 넣어 1~2문장으로 적어 보세요.'
            : undefined);

        blocks.push({
          type: 'question_card',
          id: q.id,
          number: q.number,
          promptQuestion: q.promptQuestion,
          instruction: q.instruction,
          scaffoldHint: autoScaffold,
          spaceType: q.spaceType,
          linesCount: sessionCount === 1 && q.linesCount ? Math.min(q.linesCount, 3) : q.linesCount,
          tableColumns: q.tableColumns,
          tableRowLabels: q.tableRowLabels,
          emptyRowCount: q.emptyRowCount,
          marginBottomPx: 12,
        });
      });

      if (sessionScope === 'all' && sessionCount >= 3) {
        blocks.push({
          type: 'question_card',
          id: 'q-session3-extra',
          number: effectiveQuestions.length + 1,
          instruction: `${sessionCount >= 4 ? `${sessionCount}차시` : '3차시'} 확장 탐구를 위해 자료에서 확인되지 않은 추가 궁금증을 1가지 구체적으로 만드세요.`,
          promptQuestion:
            '읽기 자료만으로 해결되지 않아 2차시 AI 탐구에서 검증해 보고 싶은 사실·통계·사례 질문을 조건(대상·기준·비교 축)을 넣어 1가지 작성하시오.',
          scaffoldHint:
            diff <= 2 ? '예시: "(대상)이 (상황)일 때 실제로 지켜야 하는 공식 기준은 무엇인가요?"' : undefined,
          spaceType: 'lines',
          linesCount: 2,
          marginBottomPx: 12,
        });
      }
    }

    if (sessionScope === 'session1') {
      blocks.push({
        type: 'writing_box',
        id: 'rw-s1-wrapup',
        prompt: '[1차시 정리] 오늘 읽은 자료의 핵심 개념 1가지와 2차시 AI 탐구에서 꼭 확인하고 싶은 질문을 정리하세요.',
        linesCount: 3,
        marginBottomPx: 12,
      });
    }
  }

  // --------------------------------------------------------------------------
  // Section 2: AI와 함께 탐구하고·검증하기 (all 또는 session2에 표시)
  // --------------------------------------------------------------------------
  if (sessionScope === 'session2') {
    blocks.push({
      type: 'prose_card',
      id: 'rw-s2-bridge',
      heading: '[1차시 탐구 연결 요약]',
      paragraphs: [
        `주제: ${displayTitle}`,
        '1차시에서 정리한 탐색 질문과 자료의 핵심 쟁점을 바탕으로, 아래 AI 프롬프트 질의 및 신뢰성 교차 검증을 진행합니다.',
      ],
      mutedStyle: true,
      marginBottomPx: 12,
    });
  }

  const includeAiSection =
    data.aiInquirySection.visible &&
    visibility.aiInquiry &&
    (sessionScope === 'all' || sessionScope === 'session2');

  if (includeAiSection) {
    const aiRightLabel =
      sessionScope === 'all' && sessionCount >= 2 ? '2차시 활동 영역' : undefined;

    const aiSteps =
      sessionScope === 'all' && sessionCount === 1 && data.aiInquirySection.steps.length > 1
        ? data.aiInquirySection.steps.slice(0, 1)
        : data.aiInquirySection.steps;

    blocks.push({
      type: 'section_heading',
      id: `sec-${data.aiInquirySection.id}`,
      sectionId: data.aiInquirySection.id,
      title: data.aiInquirySection.title,
      rightLabel: aiRightLabel,
      guideText: modeAdaptation.aiGuideNote || data.aiInquirySection.guideSummary,
      keepWithNext: true,
      pageBreakBefore: data.aiInquirySection.pageBreakBefore,
      marginBottomPx: 10,
    });

    aiSteps.forEach((step) => {
      blocks.push({
        type: 'ai_step_card',
        id: step.id,
        stepNumber: step.stepNumber,
        stepTitle: step.stepTitle,
        instruction: step.instruction,
        promptExample: visibility.promptExamples ? step.promptExample : undefined,
        spaceType: step.spaceType,
        linesCount: step.linesCount,
        tableColumns: step.tableColumns,
        tableRowLabels: step.tableRowLabels,
        marginBottomPx: 12,
      });
    });

    if (data.aiInquirySection.verificationCriteria.length > 0) {
      blocks.push({
        type: 'table_block',
        id: 'rw-verification-table',
        sectionId: data.aiInquirySection.id,
        title: 'AI 답변 신뢰성 검증 기준표',
        headers: ['검증 점검 항목', '사실 확인 방법', '확인(✓)'],
        colWidths: ['34%', '54%', '12%'],
        rows: data.aiInquirySection.verificationCriteria.map((vc) => [
          { content: vc.checkPoint, bold: true },
          { content: vc.howToVerify },
          { content: '□', align: 'center' },
        ]),
        marginBottomPx: 16,
      });
    }

    // 2차시 단독 학습지인 경우 수업 유형별 구조화 표를 바로 배치해 활동 완결성 확보
    if (sessionScope === 'session2' && visibility.writingReflection) {
      modeAdaptation.tables.forEach((st) => {
        const colWidths =
          st.headers.length === 4
            ? ['22%', '20%', '38%', '20%']
            : st.headers.length === 3
              ? ['24%', '36%', '40%']
              : undefined;

        blocks.push({
          type: 'table_block',
          id: `s2-${st.id}`,
          sectionId: data.aiInquirySection.id,
          title: `[${LESSON_MODE_LABELS[input.lessonMode]} 활동표] ${st.title}`,
          subtitle: st.description,
          headers: st.headers,
          colWidths,
          rows: Array.from({ length: st.rowCount }).map((_, rIdx) => {
            const presetLabel = st.presetRowLabels?.[rIdx];
            return st.headers.map((_h, cIdx) =>
              cIdx === 0 && presetLabel
                ? { content: presetLabel, isHeaderCell: true }
                : { content: ' \n ' }
            );
          }),
          marginBottomPx: 14,
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // Section 3: 나의 생각으로 쓰고 성찰하기 (all, session3 또는 session4에 표시)
  // --------------------------------------------------------------------------
  if (sessionScope === 'session3') {
    blocks.push({
      type: 'prose_card',
      id: 'rw-s3-bridge',
      heading: '[1·2차시 활동 연결 안내]',
      paragraphs: [
        `주제: ${displayTitle}`,
        sessionCount >= 4
          ? `1·2차시 자료 탐색과 AI 교차 검증 결과를 종합하여, ${LESSON_MODE_LABELS[input.lessonMode]} 구조화 활동표와 심화 글쓰기 초안을 작성하세요. (4차시에 동료 공유 및 최종 보완으로 이어집니다.)`
          : `1·2차시 자료 탐색과 AI 교차 검증 결과를 종합하여, ${LESSON_MODE_LABELS[input.lessonMode]} 기준에 따라 최종 생각을 서술하고 자기 점검을 완료하세요.`,
      ],
      mutedStyle: true,
      marginBottomPx: 12,
    });
  }

  if (sessionScope === 'session4') {
    blocks.push({
      type: 'prose_card',
      id: 'rw-s4-bridge',
      heading: '[1~3차시 활동 연결 안내 · 발표 및 최종 보완]',
      paragraphs: [
        `주제: ${displayTitle}`,
        `1~3차시 동안 완성한 자료 분석·AI 교차 검증·글쓰기 초안을 바탕으로 친구·모둠과 공유 발표하고, 피드백을 반영해 최종 성찰과 자기 점검을 마칩니다.`,
      ],
      mutedStyle: true,
      marginBottomPx: 12,
    });
  }

  const includeWritingSection =
    data.writingReflectionSection.visible &&
    visibility.writingReflection &&
    (sessionScope === 'all' || sessionScope === 'session3');

  if (includeWritingSection) {
    const writingRightLabel =
      sessionScope === 'all' && sessionCount >= 4
        ? `3~${sessionCount}차시 활동 · ${modeAdaptation.activityLabel}`
        : sessionScope === 'all' && sessionCount === 3
          ? `3차시 활동 · ${modeAdaptation.activityLabel}`
          : modeAdaptation.activityLabel;

    const writingGuide = modeAdaptation.writingPrompt || data.writingReflectionSection.writingPrompt;

    blocks.push({
      type: 'section_heading',
      id: `sec-${data.writingReflectionSection.id}`,
      sectionId: data.writingReflectionSection.id,
      title: data.writingReflectionSection.title,
      rightLabel: writingRightLabel,
      guideText:
        diff >= 4
          ? `${writingGuide} [심화 조건] 근거 출처와 예상되는 반대 의견 1가지에 대한 보완 방안을 함께 포함하세요.`
          : writingGuide,
      keepWithNext: true,
      pageBreakBefore: data.writingReflectionSection.pageBreakBefore,
      marginBottomPx: 10,
    });

    const effectiveStarters =
      data.writingReflectionSection.sentenceStarters &&
      data.writingReflectionSection.sentenceStarters.length > 0
        ? data.writingReflectionSection.sentenceStarters
        : diff <= 2
          ? [
              `1) 내가 자료에서 찾은 가장 중요한 사실은 ______________________________________ 이다.`,
              `2) AI에게 확인한 결과, 반드시 조심해야 할 점은 ______________________________________ 이다.`,
              `3) 따라서 앞으로 나는 ______________________________________ 원칙을 실천하겠다.`,
            ]
          : undefined;

    if (effectiveStarters && effectiveStarters.length > 0) {
      blocks.push({
        type: 'sentence_starters',
        id: 'rw-sentence-starters',
        title: '문장 완성 틀 (아래 빈칸을 채우며 생각을 정리해 보세요)',
        lines: effectiveStarters,
        marginBottomPx: 12,
      });
    }

    const tablesToRender =
      sessionScope === 'all' && sessionCount === 1 && modeAdaptation.tables.length > 1
        ? modeAdaptation.tables.slice(0, 1)
        : modeAdaptation.tables;

    tablesToRender.forEach((st) => {
      const colWidths =
        st.headers.length === 4
          ? ['22%', '20%', '38%', '20%']
          : st.headers.length === 3
            ? ['24%', '36%', '40%']
            : undefined;

      blocks.push({
        type: 'table_block',
        id: st.id,
        sectionId: data.writingReflectionSection.id,
        title: st.title,
        subtitle: st.description,
        headers: st.headers,
        colWidths,
        rows: Array.from({ length: st.rowCount }).map((_, rIdx) => {
          const presetLabel = st.presetRowLabels?.[rIdx];
          return st.headers.map((_h, cIdx) =>
            cIdx === 0 && presetLabel
              ? { content: presetLabel, isHeaderCell: true }
              : { content: ' \n ' }
          );
        }),
        marginBottomPx: 12,
      });
    });

    if (sessionCount === 3 || (sessionScope === 'all' && sessionCount >= 4) || (sessionScope === 'session3' && sessionCount < 4)) {
      blocks.push({
        type: 'table_block',
        id: 'rw-s3-peer-share',
        sectionId: data.writingReflectionSection.id,
        title:
          sessionCount >= 4
            ? `${sessionCount}차시 확장 활동: 발표 공유 · 상호 피드백 및 최종 보완 기록표`
            : '3차시 확장 활동: 동료 의견 교류 및 보완 기록표',
        subtitle: '친구 또는 다른 모둠의 결과물을 확인하고 배운 점과 보완할 점을 기록합니다.',
        headers: ['확인 대상 (학생/모둠)', '인상 깊었던 근거 또는 아이디어', '내 결과물에 반영할 보완점'],
        colWidths: ['24%', '38%', '38%'],
        rows: [
          [{ content: '공유 사례 ①', isHeaderCell: true }, { content: ' \n ' }, { content: ' \n ' }],
          [{ content: '공유 사례 ②', isHeaderCell: true }, { content: ' \n ' }, { content: ' \n ' }],
        ],
        marginBottomPx: 12,
      });
    }

    const linesCount =
      sessionScope === 'all' && sessionCount === 1
        ? Math.min(data.writingReflectionSection.writingLinesCount, 3)
        : sessionCount >= 3
          ? Math.max(data.writingReflectionSection.writingLinesCount, 5)
          : data.writingReflectionSection.writingLinesCount;

    blocks.push({
      type: 'writing_box',
      id: 'rw-reflection-box',
      prompt: data.writingReflectionSection.reflectionPrompt,
      linesCount,
      marginBottomPx: 16,
    });
  }

  // 4차시 단독 학습지(session4)일 때 발표 공유·최종 수정·성찰 블록 구성
  if (sessionScope === 'session4' && data.writingReflectionSection.visible && visibility.writingReflection) {
    blocks.push({
      type: 'section_heading',
      id: 'sec-s4-presentation',
      sectionId: data.writingReflectionSection.id,
      title: '3-2. 발표 공유 · 동료 피드백 및 최종 보완 (4차시)',
      rightLabel: `4차시 활동 · ${modeAdaptation.activityLabel}`,
      guideText: '발표에서 들은 동료의 시각과 보완 제안을 기록한 뒤, 자신의 최종 결론을 완성하세요.',
      keepWithNext: true,
      marginBottomPx: 10,
    });

    blocks.push({
      type: 'table_block',
      id: 'rw-s4-peer-share',
      sectionId: data.writingReflectionSection.id,
      title: '4차시 확장 활동: 발표 공유 · 상호 피드백 및 최종 보완 기록표',
      subtitle: '친구 또는 다른 모둠의 발표를 듣고 인상 깊었던 근거와 내 글에 반영할 보완점을 정리합니다.',
      headers: ['발표 대상 (학생/모둠)', '인상 깊었던 근거 또는 아이디어', '내 결과물에 반영할 보완점'],
      colWidths: ['24%', '38%', '38%'],
      rows: [
        [{ content: '공유 사례 ①', isHeaderCell: true }, { content: ' \n ' }, { content: ' \n ' }],
        [{ content: '공유 사례 ②', isHeaderCell: true }, { content: ' \n ' }, { content: ' \n ' }],
        [{ content: '교사·동료 질문 메모', isHeaderCell: true }, { content: ' \n ' }, { content: ' \n ' }],
      ],
      marginBottomPx: 12,
    });

    blocks.push({
      type: 'writing_box',
      id: 'rw-s4-final-revision',
      prompt: '[4차시 최종 보완 및 성찰] 동료 피드백을 반영해 수정한 핵심 내용과 수업 전체 성찰을 작성하세요.',
      linesCount: 5,
      marginBottomPx: 16,
    });
  }

  // --------------------------------------------------------------------------
  // Section 4: 오늘의 자기 점검 (all, 3차시 이하의 session3, 또는 session4에 표시)
  // --------------------------------------------------------------------------
  const showFinalChecks =
    sessionScope === 'all' ||
    sessionScope === 'session4' ||
    (sessionScope === 'session3' && sessionCount < 4);

  if (
    data.selfCheckSection.visible &&
    visibility.selfCheck &&
    showFinalChecks
  ) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.selfCheckSection.id}`,
      sectionId: data.selfCheckSection.id,
      title: data.selfCheckSection.title,
      guideText: data.selfCheckSection.guideText,
      keepWithNext: true,
      pageBreakBefore: data.selfCheckSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    blocks.push({
      type: 'table_block',
      id: 'rw-self-check-table',
      sectionId: data.selfCheckSection.id,
      headers: ['영역', '점검 항목', '매우 그렇다', '그렇다', '보완 필요'],
      colWidths: ['15%', '57%', '9%', '9%', '10%'],
      rows: data.selfCheckSection.items.map((item) => [
        { content: item.category, isHeaderCell: true },
        { content: item.criterion },
        { content: '□', align: 'center' },
        { content: '□', align: 'center' },
        { content: '□', align: 'center' },
      ]),
      marginBottomPx: 16,
    });
  }

  // --------------------------------------------------------------------------
  // Section 5: 교사 피드백 (all, 3차시 이하의 session3, 또는 session4에 표시)
  // --------------------------------------------------------------------------
  if (
    data.teacherFeedbackSection.visible &&
    visibility.teacherFeedback &&
    showFinalChecks
  ) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.teacherFeedbackSection.id}`,
      sectionId: data.teacherFeedbackSection.id,
      title: data.teacherFeedbackSection.title,
      keepWithNext: true,
      pageBreakBefore: data.teacherFeedbackSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    blocks.push({
      type: 'teacher_feedback_box',
      id: 'rw-teacher-feedback-box',
      guidanceFocus: data.teacherFeedbackSection.guidanceFocus,
      showGuidanceFocus: options.includeTeacherNotes,
      linesCount: data.teacherFeedbackSection.feedbackLinesCount,
      marginBottomPx: 8,
    });
  }

  return blocks;
}

export function buildVocationalProjectBlocks(
  input: CommonLessonInput,
  data: VocationalProjectData,
  options: ProjectBuildOptions
): DocBlock[] {
  const blocks: DocBlock[] = [];
  const visibility = options.visibility ?? DEFAULT_PROJECT_VISIBILITY;
  const diff = resolveDifficultyLevel(input);
  const diffMeta = DIFFICULTY_DETAIL_LABELS[diff];
  const displayTitle = input.topic.trim() || data.documentTitle;

  blocks.push({
    type: 'doc_header',
    id: 'vp-header',
    schoolLine: `${input.schoolName || '인천비즈니스고등학교'} · ${input.subtitleNote || data.documentSubtitle}`,
    rightMeta: '교사용 교수·학습 설계서',
    title: displayTitle,
    keepWithNext: true,
    marginBottomPx: 14,
  });

  // 1. 프로젝트 기본 정보
  if (data.basicInfoSection.visible && visibility.basicInfo) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.basicInfoSection.id}`,
      sectionId: data.basicInfoSection.id,
      title: data.basicInfoSection.title,
      keepWithNext: true,
      pageBreakBefore: data.basicInfoSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    blocks.push({
      type: 'prose_card',
      id: 'vp-basic-info-card',
      listItems: [
        `학교 / 학과 / 학년: ${input.schoolName || '인천비즈니스고등학교'} · ${input.department} · ${input.grade}`,
        `교과명 / 운영 차시: ${input.subject} · ${input.sessions}${input.sessionMinutes ? ` (${input.sessionMinutes})` : ''}`,
        `수업 설계 조건: ${LESSON_MODE_LABELS[input.lessonMode]} · ${STUDENT_LEVEL_LABELS[input.studentLevel]} (${diffMeta.short}) · AI ${AI_USAGE_LABELS[input.aiUsageLevel]}${input.teacherName ? ` · 설계 교사: ${input.teacherName}` : ''}`,
        `난이도 적용 안내: ${diffMeta.desc}`,
        `연계 직무 역할: ${data.basicInfoSection.targetJobRole}`,
        `핵심 직무 역량: ${data.basicInfoSection.ncsOrCoreCompetencies.join(' · ')}`,
      ],
      paragraphs: [`[수업 유형 적용 근거] ${data.basicInfoSection.lessonTypeRationale}`],
      marginBottomPx: 16,
    });
  }

  // 2. 프로젝트 개요, 성취기준 및 학습 목표
  if (data.overviewSection.visible && visibility.overview) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.overviewSection.id}`,
      sectionId: data.overviewSection.id,
      title: data.overviewSection.title,
      keepWithNext: true,
      pageBreakBefore: data.overviewSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    blocks.push({
      type: 'prose_card',
      id: 'vp-overview-bg',
      heading: '기획 배경 및 개요',
      paragraphs: [data.overviewSection.background, data.overviewSection.projectSummary],
      marginBottomPx: 10,
    });

    const objectiveParagraphs: string[] = [];
    if (input.achievementStandard?.trim()) {
      objectiveParagraphs.push(`[과목별 성취기준] ${input.achievementStandard.trim()}`);
    }
    if (input.objectives.trim()) {
      objectiveParagraphs.push(`[교사 설정 중점 목표] ${input.objectives.trim()}`);
    }
    if (input.expectedMastery?.trim()) {
      objectiveParagraphs.push(`[기대 학습목표 도달 정도] ${input.expectedMastery.trim()}`);
    }

    blocks.push({
      type: 'prose_card',
      id: 'vp-overview-objectives',
      heading: '성취기준 및 핵심 학습 목표',
      paragraphs: objectiveParagraphs.length > 0 ? objectiveParagraphs : undefined,
      listItems: data.overviewSection.learningObjectives,
      marginBottomPx: 10,
    });

    blocks.push({
      type: 'prose_card',
      id: 'vp-overview-emphasis',
      heading: '수업 운영 강조 사항 및 수준별 지도',
      listItems: [
        ...data.overviewSection.emphasisPoints,
        `세분화 난이도(${diffMeta.short}) 지도: ${diffMeta.desc}`,
      ],
      mutedStyle: true,
      marginBottomPx: 16,
    });
  }

  // 3. 실무 상황 및 수행 과제
  if (data.scenarioSection.visible && visibility.scenario) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.scenarioSection.id}`,
      sectionId: data.scenarioSection.id,
      title: data.scenarioSection.title,
      keepWithNext: true,
      pageBreakBefore: data.scenarioSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    const scenarioParagraphs = [
      data.scenarioSection.practicalContext,
      `학생 직무 역할 (${LESSON_MODE_LABELS[input.lessonMode]}): ${data.scenarioSection.studentRole}`,
    ];
    if (input.desiredTasks?.trim()) {
      scenarioParagraphs.push(`[교사 지정 중점 수행과제] ${input.desiredTasks.trim()}`);
    }

    blocks.push({
      type: 'prose_card',
      id: 'vp-scenario-context',
      heading: data.scenarioSection.scenarioTitle,
      paragraphs: scenarioParagraphs,
      listTitle: '수행 조건 및 실무 제약',
      listItems: data.scenarioSection.workingConditions,
      mutedStyle: true,
      marginBottomPx: 10,
    });

    blocks.push({
      type: 'table_block',
      id: 'vp-core-tasks-table',
      sectionId: data.scenarioSection.id,
      headers: ['과제 구분', '수행 과제명', '구체적 수행 내용', '연계 산출물'],
      colWidths: ['13%', '23%', '42%', '22%'],
      rows: data.scenarioSection.coreTasks.map((t) => [
        { content: t.taskCode, bold: true },
        { content: t.taskName, bold: true },
        { content: t.description },
        { content: t.deliverable },
      ]),
      marginBottomPx: 16,
    });
  }

  // 4. 차시별 교수·학습 활동
  if (data.sessionsSection.visible && visibility.sessions) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.sessionsSection.id}`,
      sectionId: data.sessionsSection.id,
      title: data.sessionsSection.title,
      rightLabel: `${input.sessions} · ${LESSON_MODE_LABELS[input.lessonMode]}`,
      keepWithNext: true,
      pageBreakBefore: data.sessionsSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    if (options.sessionLayout === 'table') {
      blocks.push({
        type: 'table_block',
        id: 'vp-sessions-table',
        sectionId: data.sessionsSection.id,
        headers: ['차시', '학습 주제 및 구체적 교육 내용', '단계별 학생 활동', '교사 지도·지원', '차시 산출물'],
        colWidths: ['10%', '22%', '30%', '24%', '14%'],
        rows: data.sessionsSection.sessions.map((ses) => [
          { content: ses.sessionLabel, subtext: ses.duration, isHeaderCell: true, align: 'center' },
          { content: ses.title, subtext: ses.learningContent, bold: true },
          { content: ses.studentActivities, isBulletList: true },
          { content: ses.teacherSupport, isBulletList: true },
          { content: ses.sessionOutput },
        ]),
        marginBottomPx: 16,
      });
    } else {
      data.sessionsSection.sessions.forEach((ses) => {
        blocks.push({
          type: 'session_card',
          id: ses.id,
          sessionLabel: ses.sessionLabel,
          title: ses.title,
          duration: ses.duration,
          sessionOutput: ses.sessionOutput,
          learningContent: ses.learningContent,
          studentActivities: ses.studentActivities,
          teacherSupport: ses.teacherSupport,
          marginBottomPx: 10,
        });
      });
    }
  }

  // 5. 최종 산출물 및 제출 기준
  if (data.deliverablesSection.visible && visibility.deliverables) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.deliverablesSection.id}`,
      sectionId: data.deliverablesSection.id,
      title: data.deliverablesSection.title,
      keepWithNext: true,
      pageBreakBefore: data.deliverablesSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    blocks.push({
      type: 'table_block',
      id: 'vp-deliverables-table',
      sectionId: data.deliverablesSection.id,
      headers: ['구분', '제출 기준 및 필수 확인 내용'],
      colWidths: ['24%', '76%'],
      rows: [
        [
          { content: '최종 산출물 명칭', isHeaderCell: true },
          { content: data.deliverablesSection.finalDeliverableName, bold: true },
        ],
        [
          { content: '필수 제출 구성', isHeaderCell: true },
          { content: data.deliverablesSection.requiredComponents, isBulletList: true },
        ],
        [
          { content: '규격 및 품질 기준', isHeaderCell: true },
          { content: data.deliverablesSection.submissionStandards, isBulletList: true },
        ],
        [
          { content: '제출 전 최종 확인', isHeaderCell: true },
          { content: data.deliverablesSection.verificationItems, isBulletList: true },
        ],
      ],
      marginBottomPx: 16,
    });
  }

  // 6. 프로젝트 평가 계획 (성취기준·성취수준·평가지표·4수준 루브릭)
  if (data.evaluationSection.visible && visibility.evaluation) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.evaluationSection.id}`,
      sectionId: data.evaluationSection.id,
      title: data.evaluationSection.title,
      keepWithNext: true,
      pageBreakBefore: data.evaluationSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    const evalNoticeParagraphs = [
      input.achievementStandard?.trim()
        ? `연계 성취기준: ${input.achievementStandard.trim()}`
        : undefined,
      `평가 방법: ${data.evaluationSection.evaluationMethods.join(' · ')}`,
      data.evaluationSection.schoolAlignmentNotice,
    ].filter((p): p is string => Boolean(p));

    blocks.push({
      type: 'prose_card',
      id: 'vp-eval-notice',
      paragraphs: evalNoticeParagraphs,
      mutedStyle: true,
      keepWithNext: true,
      marginBottomPx: 10,
    });

    if (data.evaluationSection.achievementLevels && data.evaluationSection.achievementLevels.length > 0) {
      blocks.push({
        type: 'table_block',
        id: 'vp-achievement-levels-table',
        sectionId: data.evaluationSection.id,
        title: '성취기준 연계 성취수준 기준',
        headers: ['성취수준', '수업 내 도달 기준 설명'],
        colWidths: ['22%', '78%'],
        rows: data.evaluationSection.achievementLevels.map((lvl) => [
          { content: lvl.level, isHeaderCell: true, align: 'center' },
          { content: lvl.description },
        ]),
        marginBottomPx: 10,
      });
    }

    if (
      data.evaluationSection.evaluationIndicators &&
      data.evaluationSection.evaluationIndicators.length > 0
    ) {
      blocks.push({
        type: 'table_block',
        id: 'vp-eval-indicators-table',
        sectionId: data.evaluationSection.id,
        title: '수행평가 핵심 평가지표 및 배점표',
        headers: ['평가 영역', '구체적 평가지표', '평가 방법', '배점'],
        colWidths: ['20%', '48%', '20%', '12%'],
        rows: data.evaluationSection.evaluationIndicators.map((ind) => [
          { content: ind.area, isHeaderCell: true },
          { content: ind.indicator },
          { content: ind.method, align: 'center' },
          { content: ind.points, bold: true, align: 'center' },
        ]),
        marginBottomPx: 10,
      });
    }

    blocks.push({
      type: 'table_block',
      id: 'vp-rubric-table',
      sectionId: data.evaluationSection.id,
      title: '4수준 수행평가 채점 루브릭',
      headers: ['평가 요소', '우수 (4)', '보통 이상 (3)', '기초 (2)', '미도달 (1)'],
      colWidths: ['16%', '21%', '21%', '21%', '21%'],
      rows: data.evaluationSection.rubric.map((row) => [
        {
          content: row.criterion,
          subtext: `반영 비중 ${row.weight}`,
          isHeaderCell: true,
        },
        { content: row.excellent },
        { content: row.good },
        { content: row.basic },
        { content: row.insufficient },
      ]),
      marginBottomPx: 16,
    });
  }

  // 7. 실무 도구 활용 및 교사 지도 유의사항
  if (data.guidanceSection.visible && visibility.guidance) {
    blocks.push({
      type: 'section_heading',
      id: `sec-${data.guidanceSection.id}`,
      sectionId: data.guidanceSection.id,
      title: data.guidanceSection.title,
      keepWithNext: true,
      pageBreakBefore: data.guidanceSection.pageBreakBefore,
      marginBottomPx: 8,
    });

    blocks.push({
      type: 'table_block',
      id: 'vp-tools-table',
      sectionId: data.guidanceSection.id,
      headers: ['도구 구분', '활용 도구 및 환경', '수업 내 활용 목적', '학교 보유 확인'],
      colWidths: ['16%', '34%', '34%', '16%'],
      rows: data.guidanceSection.tools.map((t) => [
        { content: t.category, isHeaderCell: true },
        { content: t.toolName },
        { content: t.purpose },
        {
          content: t.schoolCheckRequired ? '사전 확인 필요' : '일반 웹/교실 활용',
          align: 'center',
        },
      ]),
      marginBottomPx: 10,
    });

    blocks.push({
      type: 'notice_box',
      id: 'vp-guidance-notice',
      lines: [
        { label: '생성형 AI 활용 및 검증 지도', text: data.guidanceSection.aiUsagePolicy },
      ],
      listTitle: '개인정보·저작권·안전 지도 유의사항',
      listItems: data.guidanceSection.safetyAndEthicsPoints,
      footerNote: data.guidanceSection.facilityCheckNotice,
      memoText: input.teacherNotes.trim() || data.guidanceSection.teacherMemo,
      marginBottomPx: 8,
    });
  }

  return blocks;
}

export function buildVocationalStudentBriefBlocks(
  input: CommonLessonInput,
  data: VocationalProjectData,
  visibility: ProjectSectionVisibility = DEFAULT_PROJECT_VISIBILITY
): DocBlock[] {
  const blocks: DocBlock[] = [];
  const diff = resolveDifficultyLevel(input);
  const diffMeta = DIFFICULTY_DETAIL_LABELS[diff];
  const displayTitle = input.topic.trim() || data.documentTitle;

  blocks.push({
    type: 'doc_header',
    id: 'vp-student-header',
    schoolLine: `${input.schoolName || '인천비즈니스고등학교'} · ${input.department} · ${input.grade} · ${input.subject}`,
    rightMeta: `학생용 프로젝트 안내문 · ${input.sessions}`,
    title: `[학생 안내문] ${displayTitle}`,
    keepWithNext: true,
    marginBottomPx: 12,
  });

  const infoFields =
    input.lessonMode === 'group'
      ? ['학년 / 반', '모둠(팀)명', '학번', '성명']
      : input.lessonMode === 'discussion'
        ? ['학년 / 반', '토론 조 / 입장', '학번', '성명']
        : ['학년 / 반', '학번', '성명'];

  blocks.push({
    type: 'student_info_table',
    id: 'vp-student-info',
    fields: infoFields,
    keepWithNext: true,
    marginBottomPx: 12,
  });

  const goalSummary = input.expectedMastery?.trim()
    ? `${input.objectives}\n[이번 프로젝트 도달 기준] ${input.expectedMastery.trim()}`
    : input.objectives;

  blocks.push({
    type: 'meta_callout',
    id: 'vp-student-meta',
    leftCondition: `${LESSON_MODE_LABELS[input.lessonMode]} · ${diffMeta.short} · ${input.sessions}`,
    rightTeacher: input.teacherName ? `담당 교사: ${input.teacherName}` : undefined,
    objectiveLabel: '[프로젝트 목표 및 기대 도달 수준]',
    objectiveText: goalSummary,
    marginBottomPx: 16,
  });

  // 1. 나의 실무 역할과 조건
  if (visibility.scenario) {
    blocks.push({
      type: 'section_heading',
      id: 'vp-stu-sec-scenario',
      sectionId: 'stu-scenario',
      title: '1. 실무 상황과 나의 역할',
      guideText: data.scenarioSection.scenarioTitle,
      keepWithNext: true,
      marginBottomPx: 8,
    });

    const scenarioLines = [
      data.scenarioSection.practicalContext,
      `나의 직무 역할: ${data.scenarioSection.studentRole}`,
    ];
    if (input.desiredTasks?.trim()) {
      scenarioLines.push(`[선생님이 강조하는 핵심 과제] ${input.desiredTasks.trim()}`);
    }

    blocks.push({
      type: 'prose_card',
      id: 'vp-stu-scenario-card',
      paragraphs: scenarioLines,
      listTitle: '꼭 지켜야 할 수행 조건',
      listItems: data.scenarioSection.workingConditions,
      mutedStyle: true,
      marginBottomPx: 12,
    });

    blocks.push({
      type: 'table_block',
      id: 'vp-stu-tasks-table',
      sectionId: 'stu-scenario',
      title: '핵심 수행 과제 안내',
      headers: ['과제', '수행 과제명', '해야 할 일', '제출 산출물'],
      colWidths: ['12%', '24%', '42%', '22%'],
      rows: data.scenarioSection.coreTasks.map((t) => [
        { content: t.taskCode, bold: true },
        { content: t.taskName, bold: true },
        { content: t.description },
        { content: t.deliverable },
      ]),
      marginBottomPx: 16,
    });
  }

  // 2. 차시별 진행 일정 요약
  if (visibility.sessions) {
    blocks.push({
      type: 'section_heading',
      id: 'vp-stu-sec-sessions',
      sectionId: 'stu-sessions',
      title: '2. 차시별 진행 일정 및 확인 산출물',
      keepWithNext: true,
      marginBottomPx: 8,
    });

    blocks.push({
      type: 'table_block',
      id: 'vp-stu-sessions-table',
      sectionId: 'stu-sessions',
      headers: ['차시', '수업 주제 및 학생 활동 요약', '차시 확인 산출물'],
      colWidths: ['12%', '62%', '26%'],
      rows: data.sessionsSection.sessions.map((ses) => [
        { content: ses.sessionLabel, subtext: ses.duration, isHeaderCell: true, align: 'center' },
        { content: ses.title, subtext: ses.studentActivities[0] ?? ses.learningContent, bold: true },
        { content: ses.sessionOutput },
      ]),
      marginBottomPx: 16,
    });
  }

  // 3. 최종 제출 기준 및 평가 안내
  if (visibility.deliverables || visibility.evaluation) {
    blocks.push({
      type: 'section_heading',
      id: 'vp-stu-sec-submit',
      sectionId: 'stu-submit',
      title: '3. 최종 제출물 체크리스트 및 주요 평가 기준',
      keepWithNext: true,
      marginBottomPx: 8,
    });

    if (visibility.deliverables) {
      blocks.push({
        type: 'table_block',
        id: 'vp-stu-deliverables-table',
        sectionId: 'stu-submit',
        headers: ['구분', '학생 제출 확인 사항'],
        colWidths: ['24%', '76%'],
        rows: [
          [
            { content: '최종 산출물', isHeaderCell: true },
            { content: data.deliverablesSection.finalDeliverableName, bold: true },
          ],
          [
            { content: '필수 제출 서류·파일', isHeaderCell: true },
            { content: data.deliverablesSection.requiredComponents, isBulletList: true },
          ],
          [
            { content: '제출 전 스스로 점검', isHeaderCell: true },
            { content: [...data.deliverablesSection.submissionStandards, ...data.deliverablesSection.verificationItems], isBulletList: true },
          ],
        ],
        marginBottomPx: 12,
      });
    }

    if (visibility.evaluation) {
      const indicators = data.evaluationSection.evaluationIndicators;
      if (indicators && indicators.length > 0) {
        blocks.push({
          type: 'table_block',
          id: 'vp-stu-eval-table',
          sectionId: 'stu-submit',
          title: '주요 평가 기준 및 배점 안내',
          headers: ['평가 영역', '잘 받기 위한 핵심 포인트', '배점'],
          colWidths: ['24%', '62%', '14%'],
          rows: indicators.map((ind) => [
            { content: ind.area, isHeaderCell: true },
            { content: ind.indicator },
            { content: ind.points, bold: true, align: 'center' },
          ]),
          marginBottomPx: 12,
        });
      }
    }
  }

  if (visibility.guidance) {
    blocks.push({
      type: 'notice_box',
      id: 'vp-stu-safety',
      lines: [
        { label: 'AI 활용 약속', text: data.guidanceSection.aiUsagePolicy },
      ],
      listTitle: '실습 안전·저작권·개인정보 유의사항',
      listItems: data.guidanceSection.safetyAndEthicsPoints,
      marginBottomPx: 8,
    });
  }

  return blocks;
}
