import {
  getEffectiveAllowedInquiryTypes,
  LESSON_FORMAT_LABELS,
  QUESTON_INQUIRY_TYPES,
  QuestOnInquiryType,
  QuestOnLesson,
  STUDENT_LEVEL_LABELS,
} from './types';

export interface QuestOnDownloadValidation {
  valid: boolean;
  missingReasons: string[];
}

export interface QuestOnHtmlPreviewOptions {
  isPreview?: boolean;
  previewType?: QuestOnInquiryType;
  previewStep?: number; // 1..5 or 6 (report)
}

export function validateQuestOnLessonForDownload(
  lesson: QuestOnLesson
): QuestOnDownloadValidation {
  const missingReasons: string[] = [];

  if (!lesson.title.trim()) {
    missingReasons.push('활동지 제목을 입력해 주세요.');
  }
  if (!lesson.topic.trim()) {
    missingReasons.push('탐구 주제(핵심 질문)를 입력해 주세요.');
  }
  if (
    lesson.directionMode === 'restricted' &&
    Array.from(new Set(lesson.allowedInquiryTypes)).length < 2
  ) {
    missingReasons.push(
      '제한 선택형에서는 학생이 고를 수 있는 탐구 유형을 2개 이상 선택해 주세요.'
    );
  }
  if (lesson.cards.length < 2) {
    missingReasons.push('자료 카드를 2장 이상 추가해 주세요.');
  } else {
    const emptyCardIndexes = lesson.cards
      .map((c, idx) => (!c.title.trim() || !c.text.trim() ? idx + 1 : null))
      .filter((v): v is number => v !== null);

    if (emptyCardIndexes.length > 0) {
      missingReasons.push(
        `비어 있는 자료 카드(${emptyCardIndexes.join(', ')}번)의 제목과 본문을 모두 채워 주세요.`
      );
    }
  }

  return {
    valid: missingReasons.length === 0,
    missingReasons,
  };
}

export function getQuestOnDownloadFilename(title: string): string {
  const cleaned = title
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 60);
  return `QUESTON_${cleaned || '탐구활동'}.html`;
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForHtmlScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function generateQuestOnStudentHtml(
  lesson: QuestOnLesson,
  previewOptions?: QuestOnHtmlPreviewOptions
): string {
  const safePageTitle = escapeHtmlAttr(lesson.title.trim() || 'QUEST ON 탐구 활동지');
  const allowedTypes = getEffectiveAllowedInquiryTypes(lesson);
  const embeddedLesson = {
    id: lesson.id,
    title: lesson.title,
    subject: lesson.subject,
    grade: lesson.grade,
    topic: lesson.topic,
    learningGoal: lesson.learningGoal,
    studentLevel: lesson.studentLevel || 'standard',
    lessonFormat: lesson.lessonFormat || 'individual',
    context: lesson.context,
    directionMode: lesson.directionMode || 'student_free',
    fixedInquiryType: lesson.fixedInquiryType || '비교 분석',
    allowedInquiryTypes: allowedTypes,
    virtualNotice: lesson.virtualNotice,
    cards: lesson.cards,
  };

  const serializedLesson = safeJsonForHtmlScript(embeddedLesson);
  const serializedMeta = safeJsonForHtmlScript({
    inquiryTypes: QUESTON_INQUIRY_TYPES,
    levelLabel: STUDENT_LEVEL_LABELS[embeddedLesson.studentLevel],
    formatLabel: LESSON_FORMAT_LABELS[embeddedLesson.lessonFormat],
    isPreview: Boolean(previewOptions?.isPreview),
    previewType:
      previewOptions?.previewType && allowedTypes.includes(previewOptions.previewType)
        ? previewOptions.previewType
        : allowedTypes[0],
    previewStep: previewOptions?.previewStep ?? null,
  });

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safePageTitle} - QUEST ON</title>
  <style>
    :root {
      --accent: #176A72;
      --accent-dark: #115157;
      --accent-soft: #EBF5F6;
      --bg: #F4F6F9;
      --surface: #FFFFFF;
      --text: #0F172A;
      --muted: #475569;
      --border: #CBD5E1;
      --border-light: #E2E8F0;
      --danger: #B91C1C;
      --danger-bg: #FEF2F2;
      --success: #047857;
      --success-bg: #ECFDF5;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      font-family: 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', system-ui, -apple-system, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      line-height: 1.6;
    }

    .app-header {
      background: var(--surface);
      border-bottom: 1px solid var(--border-light);
      position: sticky;
      top: 0;
      z-index: 20;
    }

    .header-inner {
      max-width: 920px;
      margin: 0 auto;
      padding: 14px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .brand-title {
      font-size: 18px;
      font-weight: 800;
      color: var(--accent);
      letter-spacing: -0.02em;
    }

    .brand-sub {
      font-size: 12px;
      color: var(--muted);
      margin-top: 2px;
    }

    .header-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid transparent;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s, border-color 0.15s, opacity 0.15s;
    }

    .btn-sm {
      font-size: 12px;
      padding: 6px 10px;
    }

    .btn-primary {
      background: var(--accent);
      color: #fff;
    }

    .btn-primary:hover { background: var(--accent-dark); }

    .btn-outline {
      background: #fff;
      color: var(--text);
      border-color: var(--border);
    }

    .btn-outline:hover { background: #F8FAFC; }

    .btn-danger-outline {
      background: #fff;
      color: var(--danger);
      border-color: #FECACA;
    }

    .btn-danger-outline:hover { background: var(--danger-bg); }

    .container {
      max-width: 920px;
      margin: 0 auto;
      padding: 24px 20px 60px;
    }

    .step-nav {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 20px;
    }

    @media (max-width: 720px) {
      .step-nav {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .step-pill {
      padding: 10px 8px;
      border-radius: 10px;
      border: 1px solid var(--border-light);
      background: var(--surface);
      text-align: left;
      font-family: inherit;
      cursor: pointer;
      transition: border-color 0.15s, background-color 0.15s;
    }

    .step-pill.active {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

    .step-pill.done {
      border-color: #99D1D6;
    }

    .step-pill.locked {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .step-num {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: var(--accent);
    }

    .step-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--text);
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border-light);
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 16px;
    }

    .lesson-banner {
      background: var(--surface);
      border: 1px solid var(--border-light);
      border-top: 3px solid var(--accent);
      border-radius: 12px;
      padding: 20px 24px;
      margin-bottom: 20px;
    }

    .meta-line {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;
    }

    .meta-tag {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 6px;
      background: #F1F5F9;
      color: #334155;
    }

    .meta-tag.accent {
      background: var(--accent-soft);
      color: var(--accent-dark);
    }

    .lesson-title {
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 8px;
      color: var(--text);
    }

    .lesson-topic {
      font-size: 15px;
      font-weight: 700;
      color: var(--accent);
      margin: 0 0 8px;
    }

    .lesson-context {
      font-size: 14px;
      color: var(--muted);
      margin: 0;
      white-space: pre-line;
    }

    .lesson-goal {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--border-light);
      font-size: 12.5px;
      color: var(--muted);
    }

    .section-title {
      font-size: 17px;
      font-weight: 700;
      margin: 0 0 6px;
      color: var(--text);
    }

    .section-desc {
      font-size: 13px;
      color: var(--muted);
      margin: 0 0 18px;
    }

    .field-group {
      margin-bottom: 18px;
    }

    .field-label {
      display: block;
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 6px;
      color: var(--text);
    }

    .req {
      color: var(--danger);
      margin-left: 3px;
    }

    .field-hint {
      font-size: 12px;
      color: var(--muted);
      margin-bottom: 6px;
    }

    .starter-hint {
      font-size: 12px;
      color: var(--accent-dark);
      background: var(--accent-soft);
      border-radius: 6px;
      padding: 6px 10px;
      margin-bottom: 6px;
    }

    input[type="text"], textarea {
      width: 100%;
      font-family: inherit;
      font-size: 14px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: #fff;
      color: var(--text);
      line-height: 1.5;
    }

    input[type="text"]:focus, textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 2px rgba(23, 106, 114, 0.12);
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }

    @media (max-width: 640px) {
      .grid-2 { grid-template-columns: 1fr; }
    }

    .choice-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    @media (max-width: 600px) {
      .choice-grid { grid-template-columns: 1fr; }
    }

    .choice-btn {
      text-align: left;
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: #fff;
      cursor: pointer;
      font-family: inherit;
    }

    .choice-btn.selected {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

    .choice-title {
      display: block;
      font-size: 14px;
      font-weight: 700;
      color: var(--text);
    }

    .choice-sub {
      display: block;
      font-size: 12px;
      color: var(--muted);
      margin-top: 2px;
    }

    .guide-box {
      background: #F8FAFC;
      border: 1px solid var(--border-light);
      border-left: 3px solid var(--accent);
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 16px;
      font-size: 13px;
      color: var(--text);
    }

    .guide-box ul {
      margin: 6px 0 0;
      padding-left: 18px;
      color: var(--muted);
      font-size: 12.5px;
    }

    .evidence-card {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 18px;
      margin-bottom: 16px;
      background: #FAFCFD;
    }

    .evidence-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 1px solid var(--border-light);
    }

    .evidence-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text);
    }

    .evidence-source {
      font-size: 12px;
      color: var(--muted);
    }

    .evidence-text {
      font-size: 14px;
      color: #1E293B;
      white-space: pre-line;
      margin: 0 0 14px;
    }

    .stance-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 12px;
    }

    .stance-row.cols-4 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: 600px) {
      .stance-row, .stance-row.cols-4 { grid-template-columns: 1fr; }
    }

    .stance-btn {
      padding: 9px 10px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--text);
      cursor: pointer;
    }

    .stance-btn.selected {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
    }

    .cmp-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      font-size: 13px;
    }

    .cmp-table th, .cmp-table td {
      border: 1px solid var(--border-light);
      padding: 6px;
      vertical-align: middle;
    }

    .cmp-table th {
      background: #F1F5F9;
      font-weight: 700;
      font-size: 12px;
      text-align: left;
    }

    .cmp-table input[type="text"] {
      padding: 6px 8px;
      font-size: 13px;
    }

    .notice-box {
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 16px;
      border: 1px solid var(--border-light);
      background: #F8FAFC;
      color: var(--muted);
    }

    .alert-error {
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 16px;
      background: var(--danger-bg);
      border: 1px solid #FECACA;
      color: var(--danger);
    }

    .alert-success {
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 16px;
      background: var(--success-bg);
      border: 1px solid #A7F3D0;
      color: var(--success);
    }

    .compare-box {
      background: #F8FAFC;
      border: 1px solid var(--border-light);
      border-radius: 8px;
      padding: 14px;
    }

    .compare-label {
      font-size: 12px;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 4px;
    }

    .compare-text {
      font-size: 13px;
      color: var(--text);
      white-space: pre-line;
      margin: 0;
    }

    .step-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid var(--border-light);
    }

    .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      margin-top: 8px;
    }

    .report-table th, .report-table td {
      border: 1px solid var(--border);
      padding: 8px 10px;
      text-align: left;
      vertical-align: top;
    }

    .report-table th {
      background: #F1F5F9;
      font-weight: 700;
    }

    .confirm-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 8px;
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      color: #92400E;
      font-size: 13px;
      margin-bottom: 16px;
    }

    .public-tip {
      margin-top: 8px;
      font-size: 12px;
      color: var(--muted);
      text-align: center;
    }

    @media print {
      body { background: #fff; }
      .no-print { display: none !important; }
      .container { max-width: none; padding: 0; }
      .card, .lesson-banner { border: 1px solid #CBD5E1; break-inside: avoid; }
    }
  </style>
</head>
<body>
  <header class="app-header no-print">
    <div class="header-inner">
      <div>
        <div class="brand-title">QUEST ON</div>
        <div class="brand-sub">질문으로 시작해, 탐구로 넓히고, 성찰로 완성하다.</div>
      </div>
      <div class="header-actions">
        <input type="file" id="jsonImportInput" accept=".json,application/json" style="display:none" />
        <button type="button" class="btn btn-outline" id="btnImportJson">활동 불러오기</button>
        <button type="button" class="btn btn-outline" id="btnExportJson">활동 저장 (JSON)</button>
        <button type="button" class="btn btn-danger-outline" id="btnResetRequest">초기화</button>
      </div>
    </div>
  </header>

  <main class="container" id="appRoot"></main>

  <script>
    (function () {
      var LESSON = ${serializedLesson};
      var META = ${serializedMeta};
      var ALLOWED_TYPES = Array.isArray(LESSON.allowedInquiryTypes) && LESSON.allowedInquiryTypes.length > 0
        ? LESSON.allowedInquiryTypes
        : ["비교 분석"];
      var LEVEL = LESSON.studentLevel || "standard";
      var STORAGE_KEY = (META.isPreview ? "queston-preview:" : "queston:") + LESSON.id;
      var MAX_JSON_BYTES = 1024 * 1024;

      var STEP_NAMES = [
        { num: 1, title: "궁금증 발견" },
        { num: 2, title: "질문 발전" },
        { num: 3, title: "근거 탐구" },
        { num: 4, title: "생각 확장" },
        { num: 5, title: "성찰·보고서" }
      ];

      var TYPE_META = {
        "원인 탐색": {
          desc: "어떤 현상이 발생한 이유와 영향을 탐구합니다.",
          guideQ: "왜 이러한 현상이 발생했을까? 어떤 요인이 영향을 주었을까?",
          examples: [
            "이 현상이 나타나게 된 가장 직접적인 원인은 무엇일까?",
            "겉으로 보이는 이유 외에 숨어 있는 배경 요인은 없을까?"
          ],
          reportTitle: "원인 분석 보고서",
          stances: [
            { id: "cause_support", label: "원인을 뒷받침하는 자료" },
            { id: "cause_other", label: "다른 원인을 보여 주는 자료" },
            { id: "cause_insufficient", label: "판단하기에 부족한 자료" }
          ]
        },
        "비교 분석": {
          desc: "서로 다른 사례, 관점, 방법의 공통점과 차이점을 탐구합니다.",
          guideQ: "무엇이 비슷하고 무엇이 다를까? 어떤 기준으로 비교할 수 있을까?",
          examples: [
            "두 사례를 같은 기준으로 나란히 놓으면 어떤 차이가 보일까?",
            "공통점보다 차이점이 더 중요하게 드러나는 부분은 어디일까?"
          ],
          reportTitle: "비교 분석 보고서",
          stances: [
            { id: "comp_common", label: "공통점을 보여 주는 자료" },
            { id: "comp_diff", label: "차이점을 보여 주는 자료" },
            { id: "comp_need_check", label: "비교 판단에 추가 확인이 필요한 자료" }
          ]
        },
        "문제 해결": {
          desc: "문제를 분석하고 적절한 해결 방안을 탐색합니다.",
          guideQ: "어떤 문제가 있으며 어떻게 해결할 수 있을까?",
          examples: [
            "현재 상황에서 가장 시급하게 해결해야 할 핵심 문제는 무엇일까?",
            "이 해결 방법을 적용했을 때 생길 수 있는 한계는 어떻게 줄일까?"
          ],
          reportTitle: "문제 해결 제안서",
          stances: [
            { id: "prob_cause", label: "문제 원인을 보여 주는 자료" },
            { id: "prob_solution", label: "해결 방안에 도움이 되는 자료" },
            { id: "prob_limit", label: "해결 방안의 한계나 제약을 보여 주는 자료" },
            { id: "prob_need_check", label: "추가 확인이 필요한 자료" }
          ]
        },
        "근거 확인": {
          desc: "주장이나 정보가 타당한지 근거를 통해 검증합니다.",
          guideQ: "이 주장은 사실인가? 어떤 근거로 판단할 수 있을까?",
          examples: [
            "이 주장을 뒷받침하는 구체적인 사실과 출처는 믿을 수 있을까?",
            "주장과 어긋나는 반례나 빠진 조건은 없을까?"
          ],
          reportTitle: "주장 검증 보고서",
          stances: [
            { id: "ev_support", label: "주장을 뒷받침함" },
            { id: "ev_oppose", label: "주장을 반박함" },
            { id: "ev_hold", label: "판단 유보" }
          ]
        }
      };

      var THOUGHT_CHANGE_OPTIONS = [
        { id: "expanded", label: "새로운 근거와 다른 관점을 더해 생각이 넓어졌다" },
        { id: "strengthened", label: "확인한 근거를 통해 처음 생각이 더욱 확고해졌다" },
        { id: "changed", label: "탐구 과정을 거치며 처음 생각이 달라졌다" }
      ];

      function createEmptyCardResponses() {
        var map = {};
        for (var i = 0; i < LESSON.cards.length; i++) {
          map[LESSON.cards[i].id] = { stance: "", reason: "" };
        }
        return map;
      }

      function createEmptyTypeWorkspace() {
        return {
          developedQuestion: "",
          cardResponses: createEmptyCardResponses(),
          cause: {
            phenomenon: "",
            expectedCause: "",
            causeRelation: "",
            mainCause: ""
          },
          compare: {
            targets: "",
            criteria: "",
            rows: [
              { criterion: "", a: "", b: "" },
              { criterion: "", a: "", b: "" }
            ],
            summary: "",
            interpretation: ""
          },
          problem: {
            problemDef: "",
            problemCause: "",
            solutions: "",
            prosCons: "",
            proposedSolution: ""
          },
          evidence: {
            claim: "",
            supportSummary: "",
            opposeSummary: "",
            reliability: "",
            verificationResult: ""
          },
          step4: {
            ext1: "",
            ext2: "",
            ext3: "",
            changeType: "expanded",
            finalThought: ""
          },
          reflection1: "",
          reflection2: "",
          reflection3: ""
        };
      }

      function createDefaultState() {
        var defaultType = LESSON.directionMode === "teacher_fixed"
          ? LESSON.fixedInquiryType
          : (META.previewType && ALLOWED_TYPES.indexOf(META.previewType) !== -1 ? META.previewType : ALLOWED_TYPES[0]);
        var byType = {};
        var allTypeKeys = ["원인 탐색", "비교 분석", "문제 해결", "근거 확인"];
        for (var i = 0; i < allTypeKeys.length; i++) {
          byType[allTypeKeys[i]] = createEmptyTypeWorkspace();
        }
        var initialStep = 1;
        var initialReport = false;
        var maxStep = 1;
        if (META.isPreview && typeof META.previewStep === "number") {
          if (META.previewStep === 6) {
            initialStep = 5;
            initialReport = true;
            maxStep = 5;
          } else if (META.previewStep >= 1 && META.previewStep <= 5) {
            initialStep = META.previewStep;
            maxStep = META.previewStep;
          }
        }
        return {
          version: 2,
          currentStep: initialStep,
          maxReachedStep: maxStep,
          reportMode: initialReport,
          studentId: "",
          studentName: "",
          initialQuestion: "",
          preThought: "",
          questionType: defaultType,
          byType: byType
        };
      }

      function escapeHtml(str) {
        if (str === null || str === undefined) return "";
        return String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function getStanceLabel(type, stanceId) {
        var info = TYPE_META[type] || TYPE_META["근거 확인"];
        for (var i = 0; i < info.stances.length; i++) {
          if (info.stances[i].id === stanceId) return info.stances[i].label;
        }
        if (stanceId === "support") return "주장을 뒷받침함";
        if (stanceId === "oppose") return "주장과 반대됨";
        if (stanceId === "uncertain") return "판단하기 어려움";
        return "";
      }

      function sanitizeCardResponses(incomingMap) {
        var out = createEmptyCardResponses();
        if (!incomingMap || typeof incomingMap !== "object") return out;
        for (var i = 0; i < LESSON.cards.length; i++) {
          var cid = LESSON.cards[i].id;
          var r = incomingMap[cid];
          if (r && typeof r === "object") {
            out[cid] = {
              stance: typeof r.stance === "string" ? r.stance : "",
              reason: typeof r.reason === "string" ? r.reason : ""
            };
          }
        }
        return out;
      }

      function mergeTypeWorkspace(baseWs, inc) {
        if (!inc || typeof inc !== "object") return baseWs;
        var out = createEmptyTypeWorkspace();
        if (typeof inc.developedQuestion === "string") out.developedQuestion = inc.developedQuestion;
        out.cardResponses = sanitizeCardResponses(inc.cardResponses);
        if (inc.cause && typeof inc.cause === "object") {
          if (typeof inc.cause.phenomenon === "string") out.cause.phenomenon = inc.cause.phenomenon;
          if (typeof inc.cause.expectedCause === "string") out.cause.expectedCause = inc.cause.expectedCause;
          if (typeof inc.cause.causeRelation === "string") out.cause.causeRelation = inc.cause.causeRelation;
          if (typeof inc.cause.mainCause === "string") out.cause.mainCause = inc.cause.mainCause;
        }
        if (inc.compare && typeof inc.compare === "object") {
          if (typeof inc.compare.targets === "string") out.compare.targets = inc.compare.targets;
          if (typeof inc.compare.criteria === "string") out.compare.criteria = inc.compare.criteria;
          if (Array.isArray(inc.compare.rows) && inc.compare.rows.length > 0) {
            out.compare.rows = [];
            for (var rIdx = 0; rIdx < Math.min(inc.compare.rows.length, 5); rIdx++) {
              var row = inc.compare.rows[rIdx] || {};
              out.compare.rows.push({
                criterion: typeof row.criterion === "string" ? row.criterion : "",
                a: typeof row.a === "string" ? row.a : "",
                b: typeof row.b === "string" ? row.b : ""
              });
            }
          }
          if (typeof inc.compare.summary === "string") out.compare.summary = inc.compare.summary;
          if (typeof inc.compare.interpretation === "string") out.compare.interpretation = inc.compare.interpretation;
        }
        if (inc.problem && typeof inc.problem === "object") {
          if (typeof inc.problem.problemDef === "string") out.problem.problemDef = inc.problem.problemDef;
          if (typeof inc.problem.problemCause === "string") out.problem.problemCause = inc.problem.problemCause;
          if (typeof inc.problem.solutions === "string") out.problem.solutions = inc.problem.solutions;
          if (typeof inc.problem.prosCons === "string") out.problem.prosCons = inc.problem.prosCons;
          if (typeof inc.problem.proposedSolution === "string") out.problem.proposedSolution = inc.problem.proposedSolution;
        }
        if (inc.evidence && typeof inc.evidence === "object") {
          if (typeof inc.evidence.claim === "string") out.evidence.claim = inc.evidence.claim;
          if (typeof inc.evidence.supportSummary === "string") out.evidence.supportSummary = inc.evidence.supportSummary;
          if (typeof inc.evidence.opposeSummary === "string") out.evidence.opposeSummary = inc.evidence.opposeSummary;
          if (typeof inc.evidence.reliability === "string") out.evidence.reliability = inc.evidence.reliability;
          if (typeof inc.evidence.verificationResult === "string") out.evidence.verificationResult = inc.evidence.verificationResult;
        }
        if (inc.step4 && typeof inc.step4 === "object") {
          if (typeof inc.step4.ext1 === "string") out.step4.ext1 = inc.step4.ext1;
          if (typeof inc.step4.ext2 === "string") out.step4.ext2 = inc.step4.ext2;
          if (typeof inc.step4.ext3 === "string") out.step4.ext3 = inc.step4.ext3;
          if (inc.step4.changeType === "expanded" || inc.step4.changeType === "strengthened" || inc.step4.changeType === "changed") {
            out.step4.changeType = inc.step4.changeType;
          }
          if (typeof inc.step4.finalThought === "string") out.step4.finalThought = inc.step4.finalThought;
        }
        if (typeof inc.reflection1 === "string") out.reflection1 = inc.reflection1;
        if (typeof inc.reflection2 === "string") out.reflection2 = inc.reflection2;
        if (typeof inc.reflection3 === "string") out.reflection3 = inc.reflection3;
        return out;
      }

      function mergeState(base, incoming) {
        var next = createDefaultState();
        if (!incoming || typeof incoming !== "object") return next;

        if (typeof incoming.studentId === "string") next.studentId = incoming.studentId;
        if (typeof incoming.studentName === "string") next.studentName = incoming.studentName;
        if (typeof incoming.initialQuestion === "string") next.initialQuestion = incoming.initialQuestion;
        if (typeof incoming.preThought === "string") next.preThought = incoming.preThought;

        // Enforce allowed inquiry type rules
        if (LESSON.directionMode === "teacher_fixed") {
          next.questionType = LESSON.fixedInquiryType;
        } else if (typeof incoming.questionType === "string" && ALLOWED_TYPES.indexOf(incoming.questionType) !== -1) {
          next.questionType = incoming.questionType;
        }

        if (!META.isPreview) {
          if (typeof incoming.currentStep === "number" && incoming.currentStep >= 1 && incoming.currentStep <= 5) {
            next.currentStep = incoming.currentStep;
          }
          if (typeof incoming.maxReachedStep === "number" && incoming.maxReachedStep >= 1 && incoming.maxReachedStep <= 5) {
            next.maxReachedStep = Math.max(next.currentStep, incoming.maxReachedStep);
          }
          if (typeof incoming.reportMode === "boolean") {
            next.reportMode = incoming.reportMode;
          }
        }

        // v2 format
        if (incoming.byType && typeof incoming.byType === "object") {
          var keys = ["원인 탐색", "비교 분석", "문제 해결", "근거 확인"];
          for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            if (incoming.byType[k]) {
              next.byType[k] = mergeTypeWorkspace(next.byType[k], incoming.byType[k]);
            }
          }
        } else {
          // v1 legacy migration
          var targetWs = next.byType[next.questionType];
          if (typeof incoming.developedQuestion === "string") targetWs.developedQuestion = incoming.developedQuestion;
          if (typeof incoming.claim === "string") targetWs.evidence.claim = incoming.claim;
          if (incoming.cardResponses) targetWs.cardResponses = sanitizeCardResponses(incoming.cardResponses);
          if (typeof incoming.counterPerspective === "string") targetWs.step4.ext1 = incoming.counterPerspective;
          if (typeof incoming.finalThought === "string") targetWs.step4.finalThought = incoming.finalThought;
          if (typeof incoming.reflection1 === "string") targetWs.reflection1 = incoming.reflection1;
          if (typeof incoming.reflection2 === "string") targetWs.reflection2 = incoming.reflection2;
        }

        return next;
      }

      function loadState() {
        var base = createDefaultState();
        if (META.isPreview) {
          return base;
        }
        try {
          var raw = window.localStorage.getItem(STORAGE_KEY);
          if (!raw) return base;
          var parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== "object") return base;
          return mergeState(base, parsed);
        } catch (e) {
          return base;
        }
      }

      var state = loadState();
      var uiNotice = null;
      var confirmReset = false;
      var pendingTypeSwitch = null;

      function getWs() {
        if (!state.byType[state.questionType]) {
          state.byType[state.questionType] = createEmptyTypeWorkspace();
        }
        return state.byType[state.questionType];
      }

      function hasWorkspaceWork(type) {
        var ws = state.byType[type];
        if (!ws) return false;
        if (ws.developedQuestion.trim() || ws.step4.finalThought.trim() || ws.reflection1.trim() || ws.reflection2.trim()) {
          return true;
        }
        if (ws.cause.phenomenon.trim() || ws.cause.expectedCause.trim() || ws.cause.mainCause.trim()) return true;
        if (ws.compare.targets.trim() || ws.compare.summary.trim() || ws.compare.interpretation.trim()) return true;
        if (ws.problem.problemDef.trim() || ws.problem.proposedSolution.trim()) return true;
        if (ws.evidence.claim.trim() || ws.evidence.verificationResult.trim()) return true;
        for (var i = 0; i < LESSON.cards.length; i++) {
          var r = ws.cardResponses[LESSON.cards[i].id];
          if (r && (r.stance || r.reason.trim())) return true;
        }
        return false;
      }

      function persist() {
        if (META.isPreview) return;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
          // Ignore storage errors in restricted sandboxes
        }
      }

      function validateStep(step) {
        var missing = [];
        var ws = getWs();
        var t = state.questionType;

        if (step === 1) {
          if (!state.initialQuestion.trim()) missing.push("최초 질문");
          if (!state.preThought.trim()) missing.push("탐구 전 나의 생각");
        } else if (step === 2) {
          if (!state.questionType || ALLOWED_TYPES.indexOf(state.questionType) === -1) {
            missing.push("허용된 탐구 유형");
          }
          if (!ws.developedQuestion.trim()) missing.push("발전시킨 탐구 질문");
        } else if (step === 3) {
          if (t === "원인 탐색") {
            if (!ws.cause.phenomenon.trim()) missing.push("탐구 대상 현상");
            if (!ws.cause.mainCause.trim()) missing.push(LEVEL === "basic" ? "가장 중요하다고 생각한 원인" : "가장 중요한 원인 판단");
          } else if (t === "비교 분석") {
            if (!ws.compare.targets.trim()) missing.push("비교 대상");
            if (!ws.compare.summary.trim()) missing.push("공통점과 차이점 정리");
          } else if (t === "문제 해결") {
            if (!ws.problem.problemDef.trim()) missing.push("해결하고자 하는 문제");
            if (!ws.problem.proposedSolution.trim()) missing.push("제안하는 해결 방안");
          } else {
            if (!ws.evidence.claim.trim()) missing.push("검증하고자 하는 주장");
            if (!ws.evidence.verificationResult.trim()) missing.push("현재까지의 검증 결과");
          }

          var selectedCount = 0;
          for (var i = 0; i < LESSON.cards.length; i++) {
            var c = LESSON.cards[i];
            var r = ws.cardResponses[c.id] || { stance: "", reason: "" };
            if (!r.stance) {
              missing.push("자료 " + (i + 1) + " 분류 선택");
            } else {
              selectedCount += 1;
            }
          }
          if (selectedCount === LESSON.cards.length) {
            var reasonCount = 0;
            for (var j = 0; j < LESSON.cards.length; j++) {
              var r2 = ws.cardResponses[LESSON.cards[j].id] || { reason: "" };
              if (r2.reason.trim()) reasonCount += 1;
            }
            if (reasonCount === 0) {
              missing.push("최소 1개 이상 자료의 판단 이유");
            }
          }
        } else if (step === 4) {
          if (!ws.step4.ext1.trim()) missing.push("생각 확장 첫 번째 질문 답변");
          if (!ws.step4.finalThought.trim()) missing.push("최종 생각 정리");
        } else if (step === 5) {
          if (!ws.reflection1.trim()) missing.push("새롭게 알게 된 점과 핵심 근거");
          if (!ws.reflection2.trim()) missing.push("탐구 과정 성찰");
        }
        return missing;
      }

      function exportJsonFile() {
        var payload = {
          app: "QUEST ON 2.0",
          version: 2,
          lessonId: LESSON.id,
          lessonTitle: LESSON.title,
          savedAt: new Date().toISOString(),
          data: state
        };
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        var safeTitle = (LESSON.title || "탐구활동").replace(/[\\\\/:*?"<>|]/g, "_").slice(0, 40);
        a.href = url;
        a.download = "QUESTON_활동_" + safeTitle + ".json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        uiNotice = { type: "success", text: "현재까지의 탐구 활동 내용을 JSON 파일로 저장했습니다." };
        render();
      }

      function renderBanner() {
        var modeBadge = LESSON.directionMode === "teacher_fixed"
          ? "지정 탐구: " + LESSON.fixedInquiryType
          : (LESSON.directionMode === "restricted"
              ? "선택 가능: " + ALLOWED_TYPES.join(" · ")
              : "자유 선택형 (4개 유형)");

        var tags = "";
        if (LESSON.subject) tags += '<span class="meta-tag">' + escapeHtml(LESSON.subject) + '</span>';
        if (LESSON.grade) tags += '<span class="meta-tag">' + escapeHtml(LESSON.grade) + '</span>';
        tags += '<span class="meta-tag">수준: ' + escapeHtml(META.levelLabel) + '</span>';
        tags += '<span class="meta-tag">수업: ' + escapeHtml(META.formatLabel) + '</span>';
        tags += '<span class="meta-tag accent">' + escapeHtml(modeBadge) + '</span>';

        return (
          '<section class="lesson-banner">' +
            '<div class="meta-line">' + tags + '</div>' +
            '<h1 class="lesson-title">' + escapeHtml(LESSON.title) + '</h1>' +
            '<p class="lesson-topic">탐구 주제: ' + escapeHtml(LESSON.topic) + '</p>' +
            (LESSON.context ? '<p class="lesson-context">' + escapeHtml(LESSON.context) + '</p>' : '') +
            (LESSON.learningGoal ? '<div class="lesson-goal"><strong>수업 목표:</strong> ' + escapeHtml(LESSON.learningGoal) + '</div>' : '') +
          '</section>'
        );
      }

      function renderStepNav() {
        var html = '<nav class="step-nav no-print" aria-label="탐구 단계">';
        for (var i = 0; i < STEP_NAMES.length; i++) {
          var s = STEP_NAMES[i];
          var isActive = !state.reportMode && state.currentStep === s.num;
          var isDone = s.num < state.maxReachedStep || state.reportMode;
          var isLocked = !META.isPreview && s.num > state.maxReachedStep;
          var cls = "step-pill" + (isActive ? " active" : "") + (isDone ? " done" : "") + (isLocked ? " locked" : "");
          html +=
            '<button type="button" class="' + cls + '" data-goto-step="' + s.num + '"' + (isLocked ? ' disabled' : '') + '>' +
              '<span class="step-num">' + s.num + '단계</span>' +
              '<span class="step-label">' + escapeHtml(s.title) + '</span>' +
            '</button>';
        }
        html += '</nav>';
        return html;
      }

      function renderNotices() {
        var out = "";
        if (confirmReset) {
          out +=
            '<div class="confirm-bar no-print">' +
              '<span>지금까지 작성한 모든 탐구 내용을 초기화할까요? 저장하지 않은 기록은 사라집니다.</span>' +
              '<div style="display:flex;gap:8px;">' +
                '<button type="button" class="btn btn-outline btn-sm" id="btnCancelReset">취소</button>' +
                '<button type="button" class="btn btn-danger-outline btn-sm" id="btnConfirmReset">초기화 실행</button>' +
              '</div>' +
            '</div>';
        }
        if (pendingTypeSwitch) {
          out +=
            '<div class="confirm-bar no-print">' +
              '<span>탐구 유형을 <strong>' + escapeHtml(state.questionType) + '</strong>에서 <strong>' + escapeHtml(pendingTypeSwitch) + '</strong>(으)로 바꿀까요? 1단계 내용과 기존 유형의 작성 내용은 따로 보관되어 다시 돌아오면 복원됩니다.</span>' +
              '<div style="display:flex;gap:8px;">' +
                '<button type="button" class="btn btn-outline btn-sm" id="btnCancelTypeSwitch">유지하기</button>' +
                '<button type="button" class="btn btn-primary btn-sm" id="btnConfirmTypeSwitch">유형 변경</button>' +
              '</div>' +
            '</div>';
        }
        if (uiNotice) {
          out += '<div class="' + (uiNotice.type === "error" ? "alert-error" : "alert-success") + ' no-print">' + escapeHtml(uiNotice.text) + '</div>';
        }
        return out;
      }

      function renderStep1() {
        var qStarter = LEVEL === "basic" ? '<div class="starter-hint">문장 시작 예시: "왜 ~할까?" 또는 "~하면 어떤 점이 달라질까?"</div>' : '';
        var tStarter = LEVEL === "basic" ? '<div class="starter-hint">문장 시작 예시: "나는 ~라고 생각한다. 왜냐하면 ~이기 때문이다."</div>' : '';
        return (
          '<section class="card">' +
            '<h2 class="section-title">1단계. 궁금증 발견</h2>' +
            '<p class="section-desc">탐구 주제를 읽고 지금 떠오르는 첫 질문과 처음 생각을 자유롭게 적어 보세요.</p>' +
            '<div class="grid-2">' +
              '<div class="field-group">' +
                '<label class="field-label" for="inpStudentId">학번 (선택)</label>' +
                '<input type="text" id="inpStudentId" value="' + escapeHtml(state.studentId) + '" placeholder="예: 10205" />' +
              '</div>' +
              '<div class="field-group">' +
                '<label class="field-label" for="inpStudentName">이름 (선택)</label>' +
                '<input type="text" id="inpStudentName" value="' + escapeHtml(state.studentName) + '" placeholder="예: 홍길동" />' +
              '</div>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpInitialQuestion">주제를 보고 떠오른 나의 최초 질문<span class="req">*</span></label>' +
              qStarter +
              '<textarea id="inpInitialQuestion" rows="3" placeholder="지금 가장 궁금한 점을 질문 한 문장으로 적어 보세요.">' + escapeHtml(state.initialQuestion) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpPreThought">자료를 읽기 전, 나의 처음 생각<span class="req">*</span></label>' +
              tStarter +
              '<textarea id="inpPreThought" rows="4" placeholder="현재 내가 가지고 있는 생각이나 예상 이유를 적어 보세요.">' + escapeHtml(state.preThought) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<span class="field-hint" style="margin:0;">* 표시는 필수 입력 항목입니다.</span>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">2단계: 질문 발전으로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderStep2() {
        var ws = getWs();
        var activeInfo = TYPE_META[state.questionType] || TYPE_META["비교 분석"];
        var typeSelectorHtml = "";

        if (LESSON.directionMode === "teacher_fixed") {
          typeSelectorHtml =
            '<div class="guide-box">' +
              '<div style="font-weight:700;color:var(--accent);margin-bottom:4px;">교사 지정 탐구 방향: ' + escapeHtml(state.questionType) + '</div>' +
              '<div>' + escapeHtml(activeInfo.desc) + '</div>' +
            '</div>';
        } else {
          var titleNote = LESSON.directionMode === "restricted"
            ? "교사가 지정한 탐구 유형 중에서 선택하세요"
            : "탐구 유형 선택";
          typeSelectorHtml = '<div class="field-group"><span class="field-label">' + titleNote + '<span class="req">*</span></span><div class="choice-grid">';
          for (var i = 0; i < ALLOWED_TYPES.length; i++) {
            var tId = ALLOWED_TYPES[i];
            var tMeta = TYPE_META[tId];
            var selected = state.questionType === tId;
            typeSelectorHtml +=
              '<button type="button" class="choice-btn' + (selected ? ' selected' : '') + '" data-qtype="' + escapeHtml(tId) + '">' +
                '<span class="choice-title">' + escapeHtml(tId) + '</span>' +
                '<span class="choice-sub">' + escapeHtml(tMeta.desc) + '</span>' +
              '</button>';
          }
          typeSelectorHtml += '</div></div>';
        }

        var examplesHtml = "";
        for (var j = 0; j < activeInfo.examples.length; j++) {
          examplesHtml += '<li>' + escapeHtml(activeInfo.examples[j]) + '</li>';
        }

        return (
          '<section class="card">' +
            '<h2 class="section-title">2단계. 질문 발전</h2>' +
            '<p class="section-desc">탐구 방향에 맞춰 자료로 검증할 수 있는 구체적인 탐구 질문으로 발전시켜 보세요.</p>' +
            '<div class="compare-box" style="margin-bottom:18px;">' +
              '<div class="compare-label">1단계에서 작성한 최초 질문</div>' +
              '<p class="compare-text">' + escapeHtml(state.initialQuestion || "(아직 입력 전)") + '</p>' +
            '</div>' +
            typeSelectorHtml +
            '<div class="guide-box">' +
              '<div><strong>' + escapeHtml(state.questionType) + ' 질문 방향:</strong> ' + escapeHtml(activeInfo.guideQ) + '</div>' +
              '<ul>' + examplesHtml + '</ul>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpDevelopedQuestion">내가 발전시킨 탐구 질문<span class="req">*</span></label>' +
              '<div class="field-hint">위 질문 예시를 참고하여, 내가 직접 탐구할 질문을 스스로 작성해 보세요.</div>' +
              '<textarea id="inpDevelopedQuestion" rows="3" placeholder="자료 카드를 바탕으로 답을 찾아볼 수 있는 구체적인 질문을 적어 보세요.">' + escapeHtml(ws.developedQuestion) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">3단계: 근거 탐구로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderStep3Cards(ws, typeInfo) {
        var stanceClass = typeInfo.stances.length === 4 ? "stance-row cols-4" : "stance-row";
        var html = "";
        for (var i = 0; i < LESSON.cards.length; i++) {
          var c = LESSON.cards[i];
          var resp = ws.cardResponses[c.id] || { stance: "", reason: "" };
          var btns = "";
          for (var b = 0; b < typeInfo.stances.length; b++) {
            var st = typeInfo.stances[b];
            btns += '<button type="button" class="stance-btn' + (resp.stance === st.id ? ' selected' : '') + '" data-card-stance="' + escapeHtml(c.id) + ':' + escapeHtml(st.id) + '">' + escapeHtml(st.label) + '</button>';
          }
          html +=
            '<article class="evidence-card">' +
              '<div class="evidence-head">' +
                '<div class="evidence-title">자료 ' + (i + 1) + '. ' + escapeHtml(c.title) + '</div>' +
                (c.source ? '<div class="evidence-source">출처: ' + escapeHtml(c.source) + '</div>' : '') +
              '</div>' +
              '<p class="evidence-text">' + escapeHtml(c.text) + '</p>' +
              '<div class="field-label">이 자료는 나의 탐구에 어떤 단서를 주나요?<span class="req">*</span></div>' +
              '<div class="' + stanceClass + '">' + btns + '</div>' +
              '<label class="field-label" for="reason-' + escapeHtml(c.id) + '">판단 이유 <span style="font-weight:400;color:var(--muted);">(핵심 근거 위주로 간단히 작성)</span></label>' +
              '<textarea id="reason-' + escapeHtml(c.id) + '" data-card-reason="' + escapeHtml(c.id) + '" rows="2" placeholder="자료의 어떤 내용 때문에 그렇게 분류했는지 1~2문장으로 적어 보세요. (관련이 적다면 그 이유만 간단히)">' + escapeHtml(resp.reason) + '</textarea>' +
            '</article>';
        }
        return html;
      }

      function renderStep3() {
        var ws = getWs();
        var t = state.questionType;
        var typeInfo = TYPE_META[t] || TYPE_META["근거 확인"];
        var virtualHtml = LESSON.virtualNotice
          ? '<div class="notice-box"><strong>※ 안내:</strong> 아래 자료에는 수업용 가상 사례 또는 교육용 재구성 자료가 포함되어 있습니다. 출처와 조건을 함께 확인하며 탐구하세요.</div>'
          : '';

        var cardsHtml = renderStep3Cards(ws, typeInfo);
        var typeFieldsHtml = "";

        if (t === "원인 탐색") {
          var c = ws.cause;
          typeFieldsHtml =
            '<div class="field-group">' +
              '<label class="field-label" for="inpCausePhenomenon">탐구 대상이 되는 현상이나 결과<span class="req">*</span></label>' +
              (LEVEL === "basic" ? '<div class="starter-hint">예시: "이 자료들에서 우리가 이유를 찾고 싶은 현상은 ~이다."</div>' : '') +
              '<textarea id="inpCausePhenomenon" rows="2" placeholder="왜 발생했는지 파고들 핵심 현상을 한두 문장으로 정리하세요.">' + escapeHtml(c.phenomenon) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpCauseExpected">자료를 살펴보기 전·후로 떠오른 예상 원인</label>' +
              '<textarea id="inpCauseExpected" rows="2" placeholder="가능성이 있는 여러 원인을 적어 보세요.">' + escapeHtml(c.expectedCause) + '</textarea>' +
            '</div>' +
            cardsHtml +
            (LEVEL !== "basic"
              ? '<div class="field-group">' +
                  '<label class="field-label" for="inpCauseRelation">자료 속 원인과 결과의 관계 정리</label>' +
                  '<textarea id="inpCauseRelation" rows="2" placeholder="어떤 원인이 어떤 결과로 이어졌는지, 예외 사례는 없었는지 연결해 적어 보세요.">' + escapeHtml(c.causeRelation) + '</textarea>' +
                '</div>'
              : '') +
            '<div class="field-group">' +
              '<label class="field-label" for="inpCauseMain">가장 중요한 원인에 대한 나의 판단<span class="req">*</span></label>' +
              '<textarea id="inpCauseMain" rows="3" placeholder="자료에서 찾은 근거를 바탕으로 가장 핵심적인 원인과 그 이유를 정리하세요.">' + escapeHtml(c.mainCause) + '</textarea>' +
            '</div>';
        } else if (t === "비교 분석") {
          var cmp = ws.compare;
          var tableRowsHtml = "";
          for (var ri = 0; ri < cmp.rows.length; ri++) {
            var row = cmp.rows[ri];
            tableRowsHtml +=
              '<tr>' +
                '<td><input type="text" data-cmp-row="' + ri + ':criterion" value="' + escapeHtml(row.criterion) + '" placeholder="예: 목적 / 대상 / 효과" /></td>' +
                '<td><input type="text" data-cmp-row="' + ri + ':a" value="' + escapeHtml(row.a) + '" placeholder="첫 번째 대상 특징" /></td>' +
                '<td><input type="text" data-cmp-row="' + ri + ':b" value="' + escapeHtml(row.b) + '" placeholder="두 번째 대상 특징" /></td>' +
                '<td style="width:46px;text-align:center;">' +
                  (cmp.rows.length > 1
                    ? '<button type="button" class="btn btn-outline btn-sm" data-cmp-del="' + ri + '" aria-label="비교 행 삭제">×</button>'
                    : '') +
                '</td>' +
              '</tr>';
          }

          typeFieldsHtml =
            '<div class="grid-2">' +
              '<div class="field-group">' +
                '<label class="field-label" for="inpCmpTargets">비교할 대상<span class="req">*</span></label>' +
                '<input type="text" id="inpCmpTargets" value="' + escapeHtml(cmp.targets) + '" placeholder="예: 사례 A와 사례 B (또는 두 관점)" />' +
              '</div>' +
              '<div class="field-group">' +
                '<label class="field-label" for="inpCmpCriteria">비교 기준</label>' +
                '<input type="text" id="inpCmpCriteria" value="' + escapeHtml(cmp.criteria) + '" placeholder="예: 비용, 정확성, 사용자 경험" />' +
              '</div>' +
            '</div>' +
            cardsHtml +
            '<div class="field-group">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<span class="field-label" style="margin:0;">비교 정리표 (기준별 주요 특징 나란히 보기)</span>' +
                (cmp.rows.length < 5 ? '<button type="button" class="btn btn-outline btn-sm" id="btnAddCmpRow">+ 기준 추가</button>' : '') +
              '</div>' +
              '<table class="cmp-table"><thead><tr><th>비교 기준</th><th>비교 대상 A</th><th>비교 대상 B</th><th>삭제</th></tr></thead><tbody>' + tableRowsHtml + '</tbody></table>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpCmpSummary">발견한 공통점과 차이점<span class="req">*</span></label>' +
              (LEVEL === "basic" ? '<div class="starter-hint">예시: "두 자료는 ~점이 비슷하지만, ~점에서는 다르다."</div>' : '') +
              '<textarea id="inpCmpSummary" rows="3" placeholder="자료를 비교했을 때 드러나는 핵심 공통점과 차이점을 정리하세요.">' + escapeHtml(cmp.summary) + '</textarea>' +
            '</div>' +
            (LEVEL !== "basic"
              ? '<div class="field-group">' +
                  '<label class="field-label" for="inpCmpInterp">비교 결과에 대한 나의 해석</label>' +
                  '<textarea id="inpCmpInterp" rows="2" placeholder="이러한 공통점과 차이점이 무엇을 의미하는지 나의 해석을 적어 보세요.">' + escapeHtml(cmp.interpretation) + '</textarea>' +
                '</div>'
              : '');
        } else if (t === "문제 해결") {
          var p = ws.problem;
          typeFieldsHtml =
            '<div class="field-group">' +
              '<label class="field-label" for="inpProbDef">해결하고자 하는 핵심 문제<span class="req">*</span></label>' +
              '<textarea id="inpProbDef" rows="2" placeholder="현재 상황에서 개선이 필요한 문제가 무엇인지 구체적으로 적으세요.">' + escapeHtml(p.problemDef) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpProbCause">자료에서 파악한 문제의 발생 원인</label>' +
              '<textarea id="inpProbCause" rows="2" placeholder="문제가 생기는 까닭이나 제약 조건을 정리하세요.">' + escapeHtml(p.problemCause) + '</textarea>' +
            '</div>' +
            cardsHtml +
            (LEVEL !== "basic"
              ? '<div class="field-group">' +
                  '<label class="field-label" for="inpProbSolutions">탐색한 해결 방안 및 방안별 장점·한계</label>' +
                  '<textarea id="inpProbSolutions" rows="3" placeholder="자료에서 찾은 여러 대안과 각각의 장점·한계를 비교해 적어 보세요.">' + escapeHtml(p.prosCons || p.solutions) + '</textarea>' +
                '</div>'
              : '') +
            '<div class="field-group">' +
              '<label class="field-label" for="inpProbProposed">내가 제안하는 최종 해결 방안과 근거<span class="req">*</span></label>' +
              (LEVEL === "basic" ? '<div class="starter-hint">예시: "나는 ~방법을 제안한다. 왜냐하면 ~하기 때문이다."</div>' : '') +
              '<textarea id="inpProbProposed" rows="3" placeholder="자료 근거를 바탕으로 가장 효과적인 해결 방안과 선택 이유를 작성하세요.">' + escapeHtml(p.proposedSolution) + '</textarea>' +
            '</div>';
        } else {
          var ev = ws.evidence;
          typeFieldsHtml =
            '<div class="field-group">' +
              '<label class="field-label" for="inpEvClaim">검증하고자 하는 주장<span class="req">*</span></label>' +
              (LEVEL === "basic" ? '<div class="starter-hint">예시: "나는 ~라는 주장이 사실인지 확인해 보려고 한다."</div>' : '') +
              '<textarea id="inpEvClaim" rows="2" placeholder="이번 탐구에서 사실 여부와 타당성을 검증할 주장을 한두 문장으로 적으세요.">' + escapeHtml(ev.claim) + '</textarea>' +
            '</div>' +
            cardsHtml +
            (LEVEL !== "basic"
              ? '<div class="grid-2">' +
                  '<div class="field-group">' +
                    '<label class="field-label" for="inpEvSupport">주장을 뒷받침하는 핵심 근거</label>' +
                    '<textarea id="inpEvSupport" rows="2" placeholder="주장을 지지하는 자료의 핵심 사실을 정리하세요.">' + escapeHtml(ev.supportSummary) + '</textarea>' +
                  '</div>' +
                  '<div class="field-group">' +
                    '<label class="field-label" for="inpEvOppose">주장을 반박하거나 제한하는 근거</label>' +
                    '<textarea id="inpEvOppose" rows="2" placeholder="반박 근거 또는 예외 조건을 정리하세요.">' + escapeHtml(ev.opposeSummary) + '</textarea>' +
                  '</div>' +
                '</div>'
              : '') +
            (LEVEL === "advanced"
              ? '<div class="field-group">' +
                  '<label class="field-label" for="inpEvReliability">자료의 출처와 신뢰성 판단</label>' +
                  '<textarea id="inpEvReliability" rows="2" placeholder="자료의 출처, 표본 크기, 가상/실제 여부 등 신뢰성과 한계를 평가해 보세요.">' + escapeHtml(ev.reliability) + '</textarea>' +
                '</div>'
              : '') +
            '<div class="field-group">' +
              '<label class="field-label" for="inpEvResult">현재까지의 검증 결과<span class="req">*</span></label>' +
              '<textarea id="inpEvResult" rows="3" placeholder="근거를 종합했을 때 해당 주장이 어느 정도 타당한지 결론을 적어 보세요.">' + escapeHtml(ev.verificationResult) + '</textarea>' +
            '</div>';
        }

        return (
          '<section class="card">' +
            '<h2 class="section-title">3단계. 근거 탐구 (' + escapeHtml(t) + ')</h2>' +
            '<p class="section-desc">2단계에서 세운 탐구 질문("' + escapeHtml(ws.developedQuestion || LESSON.topic) + '")과 연결해 자료 카드를 분석하고 생각을 정리하세요.</p>' +
            virtualHtml +
            typeFieldsHtml +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">4단계: 생각 확장으로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function getStep3SummaryText(ws, t) {
        if (t === "원인 탐색") return ws.cause.mainCause || ws.cause.phenomenon || "(작성 전)";
        if (t === "비교 분석") return ws.compare.summary || ws.compare.targets || "(작성 전)";
        if (t === "문제 해결") return ws.problem.proposedSolution || ws.problem.problemDef || "(작성 전)";
        return ws.evidence.verificationResult || ws.evidence.claim || "(작성 전)";
      }

      function renderStep4() {
        var ws = getWs();
        var t = state.questionType;
        var s4 = ws.step4;

        var stanceSummary = '<ul style="margin:6px 0 0;padding-left:18px;font-size:13px;">';
        for (var i = 0; i < LESSON.cards.length; i++) {
          var c = LESSON.cards[i];
          var r = ws.cardResponses[c.id] || { stance: "" };
          stanceSummary += '<li><strong>' + escapeHtml(c.title) + '</strong>: ' + escapeHtml(getStanceLabel(t, r.stance) || "미선택") + '</li>';
        }
        stanceSummary += '</ul>';

        var prompts = {};
        if (t === "원인 탐색") {
          prompts = {
            q1: "처음 예상한 원인 외에 다른 원인이나 여러 요인이 서로 영향을 주고 있지는 않나요?",
            p1: "다른 원인이나 복합적으로 얽힌 요인을 적어 보세요.",
            q2: "현재 자료만으로 원인과 결과의 관계를 단정할 수 있을까요?",
            p2: "추가로 확인하고 싶은 사실이나 예외 조건을 적어 보세요.",
            q3: "여러 원인 중 가장 결정적인 요인과 덜 중요한 요인을 구분해 본다면?"
          };
        } else if (t === "비교 분석") {
          prompts = {
            q1: "다른 비교 기준을 적용하면 결과가 달라질까요? 비교 대상의 차이가 나타난 이유는 무엇인가요?",
            p1: "비교 기준이나 상황에 따라 결과가 어떻게 달라지는지 적어 보세요.",
            q2: "처음 생각과 비교했을 때 새롭게 발견한 차이점이나 조건은 무엇인가요?",
            p2: "탐구 전 생각과 달라진 점 또는 보완된 점을 적어 보세요.",
            q3: "비교 결과에 영향을 미치는 핵심 조건을 한 가지 더 든다면?"
          };
        } else if (t === "문제 해결") {
          prompts = {
            q1: "제안한 해결 방안 외에 다른 대안은 없나요? 선택한 방안의 장점과 한계는 무엇인가요?",
            p1: "해결 방안의 장점과 예상되는 한계·부작용을 적어 보세요.",
            q2: "실제로 적용할 때 예상되는 어려움은 무엇이며 어떻게 보완할 수 있을까요?",
            p2: "현실적 어려움과 이를 줄이기 위한 보완 방법을 적어 보세요.",
            q3: "이해관계자 모두가 수용할 수 있도록 조정할 점은 무엇인가요?"
          };
        } else {
          prompts = {
            q1: "내 판단과 반대되는 근거는 없나요? 자료의 출처나 내용에 한계는 없나요?",
            p1: "반대 근거와 자료 자체가 지닌 한계를 짚어 보세요.",
            q2: "자신의 판단에 편견이나 성급한 일반화가 들어 있지 않은지, 추가로 검증할 점은 무엇인가요?",
            p2: "성급한 결론을 피하기 위해 추가로 확인할 내용을 적어 보세요.",
            q3: "신뢰할 수 있는 근거와 부족한 근거를 나누어 본다면?"
          };
        }

        var changeBtns = '<div class="stance-row" style="margin-top:6px;">';
        for (var ci = 0; ci < THOUGHT_CHANGE_OPTIONS.length; ci++) {
          var opt = THOUGHT_CHANGE_OPTIONS[ci];
          changeBtns += '<button type="button" class="stance-btn' + (s4.changeType === opt.id ? ' selected' : '') + '" data-change-type="' + opt.id + '">' + escapeHtml(opt.label) + '</button>';
        }
        changeBtns += '</div>';

        return (
          '<section class="card">' +
            '<h2 class="section-title">4단계. 생각 확장 (' + escapeHtml(t) + ')</h2>' +
            '<p class="section-desc">처음 생각과 3단계 분석 결과를 견주어 보며, 다른 관점과 한계까지 담아 최종 생각을 완성하세요.</p>' +
            '<div class="grid-2" style="margin-bottom:18px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">1단계 탐구 전 나의 처음 생각</div>' +
                '<p class="compare-text">' + escapeHtml(state.preThought || "(미입력)") + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">3단계 ' + escapeHtml(t) + ' 핵심 정리</div>' +
                '<p class="compare-text">' + escapeHtml(getStep3SummaryText(ws, t)) + '</p>' +
                stanceSummary +
              '</div>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpStep4Ext1">' + escapeHtml(prompts.q1) + '<span class="req">*</span></label>' +
              '<textarea id="inpStep4Ext1" rows="3" placeholder="' + escapeHtml(prompts.p1) + '">' + escapeHtml(s4.ext1) + '</textarea>' +
            '</div>' +
            (LEVEL !== "basic"
              ? '<div class="field-group">' +
                  '<label class="field-label" for="inpStep4Ext2">' + escapeHtml(prompts.q2) + '</label>' +
                  '<textarea id="inpStep4Ext2" rows="2" placeholder="' + escapeHtml(prompts.p2) + '">' + escapeHtml(s4.ext2) + '</textarea>' +
                '</div>'
              : '') +
            (LEVEL === "advanced"
              ? '<div class="field-group">' +
                  '<label class="field-label" for="inpStep4Ext3">' + escapeHtml(prompts.q3) + '</label>' +
                  '<textarea id="inpStep4Ext3" rows="2" placeholder="심화 관점에서 추가 분석 내용을 적어 보세요.">' + escapeHtml(s4.ext3) + '</textarea>' +
                '</div>'
              : '') +
            '<div class="field-group">' +
              '<span class="field-label">탐구 후 나의 생각 변화</span>' +
              '<div class="field-hint">새로운 근거를 통해 처음 생각이 더 확고해진 경우도 의미 있는 탐구 결과입니다.</div>' +
              changeBtns +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpFinalThought">탐구를 마친 후 나의 최종 생각<span class="req">*</span></label>' +
              (LEVEL === "basic" ? '<div class="starter-hint">예시: "자료를 살펴보니 ~라는 점에서 내 최종 생각은 ~이다."</div>' : '') +
              '<textarea id="inpFinalThought" rows="4" placeholder="핵심 근거와 다른 관점을 종합하여 최종 생각을 한 문단으로 정리하세요.">' + escapeHtml(s4.finalThought) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">5단계: 성찰·보고서로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderStep5() {
        var ws = getWs();
        var t = state.questionType;
        var reportTitle = (TYPE_META[t] || TYPE_META["근거 확인"]).reportTitle;

        return (
          '<section class="card">' +
            '<h2 class="section-title">5단계. 성찰 및 ' + escapeHtml(reportTitle) + ' 완성</h2>' +
            '<p class="section-desc">질문과 생각의 변화를 확인하고, 탐구 과정을 돌아보며 나만의 맞춤형 보고서를 완성하세요.</p>' +
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">질문 변화 (최초 → ' + escapeHtml(t) + ')</div>' +
                '<p class="compare-text"><strong>최초:</strong> ' + escapeHtml(state.initialQuestion || "-") + '<br /><strong>발전:</strong> ' + escapeHtml(ws.developedQuestion || "-") + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">생각 변화 (처음 → 최종)</div>' +
                '<p class="compare-text"><strong>처음:</strong> ' + escapeHtml(state.preThought || "-") + '<br /><strong>최종:</strong> ' + escapeHtml(ws.step4.finalThought || "-") + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpReflection1">성찰 1. 내 판단에 가장 큰 영향을 준 근거와 새롭게 알게 된 점은 무엇인가요?<span class="req">*</span></label>' +
              '<textarea id="inpReflection1" rows="3" placeholder="자료 분석을 통해 새롭게 이해한 사실이나 핵심 근거를 적어 보세요.">' + escapeHtml(ws.reflection1) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpReflection2">성찰 2. 이번 탐구 과정(질문 세우기·자료 판단·생각 확장)을 돌아보며 느낀 점은 무엇인가요?<span class="req">*</span></label>' +
              '<textarea id="inpReflection2" rows="3" placeholder="잘된 점, 생각이 달라지거나 단단해진 과정, 다음 탐구에서 보완할 점을 적어 보세요.">' + escapeHtml(ws.reflection2) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpReflection3">성찰 3. 이 주제와 관련해 추가로 더 확인하거나 탐구하고 싶은 내용은 무엇인가요? (선택)</label>' +
              '<textarea id="inpReflection3" rows="2" placeholder="더 찾아보고 싶은 자료나 이어지는 궁금증을 적어 보세요.">' + escapeHtml(ws.reflection3) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnFinishReport">' + escapeHtml(reportTitle) + ' 완성하기 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function valOrEmpty(v) {
        return v && String(v).trim() ? escapeHtml(String(v).trim()) : '<span style="color:#94A3B8;">(작성하지 않음)</span>';
      }

      function renderReport() {
        var ws = getWs();
        var t = state.questionType;
        var typeInfo = TYPE_META[t] || TYPE_META["근거 확인"];
        var studentLine = [];
        if (state.studentId.trim()) studentLine.push("학번: " + escapeHtml(state.studentId));
        if (state.studentName.trim()) studentLine.push("이름: " + escapeHtml(state.studentName));

        var changeLabel = THOUGHT_CHANGE_OPTIONS[0].label;
        for (var ci = 0; ci < THOUGHT_CHANGE_OPTIONS.length; ci++) {
          if (THOUGHT_CHANGE_OPTIONS[ci].id === ws.step4.changeType) {
            changeLabel = THOUGHT_CHANGE_OPTIONS[ci].label;
          }
        }

        var tableRows = "";
        for (var i = 0; i < LESSON.cards.length; i++) {
          var c = LESSON.cards[i];
          var r = ws.cardResponses[c.id] || { stance: "", reason: "" };
          tableRows +=
            '<tr>' +
              '<td><strong>' + escapeHtml(c.title) + '</strong>' + (c.source ? '<div style="font-size:11px;color:#64748B;">' + escapeHtml(c.source) + '</div>' : '') + '</td>' +
              '<td>' + escapeHtml(getStanceLabel(t, r.stance) || "미선택") + '</td>' +
              '<td style="white-space:pre-line;">' + valOrEmpty(r.reason) + '</td>' +
            '</tr>';
        }

        var typeSpecificReportHtml = "";
        if (t === "원인 탐색") {
          var ca = ws.cause;
          typeSpecificReportHtml =
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">탐구 대상 현상</div><p class="compare-text">' + valOrEmpty(ca.phenomenon) + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">예상 원인 후보</div><p class="compare-text">' + valOrEmpty(ca.expectedCause) + '</p></div>' +
            '</div>' +
            '<div class="field-group">' +
              '<div class="compare-label">자료별 원인 관련 근거 분석</div>' +
              '<table class="report-table"><thead><tr><th style="width:28%;">자료 카드</th><th style="width:24%;">원인 관련 분류</th><th>판단 근거</th></tr></thead><tbody>' + tableRows + '</tbody></table>' +
            '</div>' +
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">원인과 결과의 관계 · 가장 중요한 원인 판단</div><p class="compare-text">' + valOrEmpty(ca.mainCause) + (ca.causeRelation.trim() ? '<br /><br /><strong>관계 정리:</strong> ' + escapeHtml(ca.causeRelation) : '') + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">다른 원인과 복합적 요인 · 추가 확인 검토</div><p class="compare-text">' + valOrEmpty(ws.step4.ext1) + (ws.step4.ext2.trim() ? '<br /><br />' + escapeHtml(ws.step4.ext2) : '') + '</p></div>' +
            '</div>';
        } else if (t === "비교 분석") {
          var cmp = ws.compare;
          var cmpRowsHtml = "";
          for (var rj = 0; rj < cmp.rows.length; rj++) {
            var crow = cmp.rows[rj];
            if (crow.criterion.trim() || crow.a.trim() || crow.b.trim()) {
              cmpRowsHtml += '<tr><td>' + valOrEmpty(crow.criterion) + '</td><td>' + valOrEmpty(crow.a) + '</td><td>' + valOrEmpty(crow.b) + '</td></tr>';
            }
          }
          typeSpecificReportHtml =
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">비교 대상</div><p class="compare-text">' + valOrEmpty(cmp.targets) + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">비교 기준</div><p class="compare-text">' + valOrEmpty(cmp.criteria) + '</p></div>' +
            '</div>' +
            (cmpRowsHtml
              ? '<div class="field-group"><div class="compare-label">주요 비교 결과표</div><table class="report-table"><thead><tr><th style="width:24%;">비교 기준</th><th style="width:38%;">비교 대상 A</th><th style="width:38%;">비교 대상 B</th></tr></thead><tbody>' + cmpRowsHtml + '</tbody></table></div>'
              : '') +
            '<div class="field-group">' +
              '<div class="compare-label">자료별 공통점·차이점 근거 정리</div>' +
              '<table class="report-table"><thead><tr><th style="width:28%;">자료 카드</th><th style="width:24%;">비교 분류</th><th>판단 근거</th></tr></thead><tbody>' + tableRows + '</tbody></table>' +
            '</div>' +
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">공통점과 차이점</div><p class="compare-text">' + valOrEmpty(cmp.summary) + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">비교 결과 해석 및 조건 확장</div><p class="compare-text">' + valOrEmpty(cmp.interpretation || ws.step4.ext1) + (cmp.interpretation.trim() && ws.step4.ext1.trim() ? '<br /><br /><strong>기준·조건 확장:</strong> ' + escapeHtml(ws.step4.ext1) : '') + '</p></div>' +
            '</div>';
        } else if (t === "문제 해결") {
          var pr = ws.problem;
          typeSpecificReportHtml =
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">문제 상황</div><p class="compare-text">' + valOrEmpty(pr.problemDef) + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">문제의 발생 원인</div><p class="compare-text">' + valOrEmpty(pr.problemCause) + '</p></div>' +
            '</div>' +
            '<div class="field-group">' +
              '<div class="compare-label">자료별 원인·해결 방안·제약 검토</div>' +
              '<table class="report-table"><thead><tr><th style="width:28%;">자료 카드</th><th style="width:26%;">역할 분류</th><th>판단 근거</th></tr></thead><tbody>' + tableRows + '</tbody></table>' +
            '</div>' +
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">탐색한 해결 방안 및 장점·한계</div><p class="compare-text">' + valOrEmpty(pr.prosCons || ws.step4.ext1) + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">최종 해결 방안 및 선택 근거</div><p class="compare-text">' + valOrEmpty(pr.proposedSolution) + '</p></div>' +
            '</div>' +
            '<div class="compare-box" style="margin-bottom:14px;"><div class="compare-label">실현 가능성 및 보완 방안</div><p class="compare-text">' + valOrEmpty(ws.step4.ext2 || ws.step4.ext1) + '</p></div>';
        } else {
          var ev = ws.evidence;
          typeSpecificReportHtml =
            '<div class="compare-box" style="margin-bottom:14px;"><div class="compare-label">검증 대상 주장</div><p class="compare-text">' + valOrEmpty(ev.claim) + '</p></div>' +
            '<div class="field-group">' +
              '<div class="compare-label">자료별 지지·반박 근거 검증</div>' +
              '<table class="report-table"><thead><tr><th style="width:28%;">자료 카드</th><th style="width:22%;">검증 분류</th><th>판단 근거</th></tr></thead><tbody>' + tableRows + '</tbody></table>' +
            '</div>' +
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">지지 근거와 반박 근거 요약</div><p class="compare-text"><strong>지지:</strong> ' + valOrEmpty(ev.supportSummary) + '<br /><strong>반박:</strong> ' + valOrEmpty(ev.opposeSummary) + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">자료의 신뢰성 및 한계 검토</div><p class="compare-text">' + valOrEmpty(ev.reliability || ws.step4.ext1) + '</p></div>' +
            '</div>' +
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box"><div class="compare-label">최종 검증 결과</div><p class="compare-text">' + valOrEmpty(ev.verificationResult) + '</p></div>' +
              '<div class="compare-box"><div class="compare-label">편견 점검 및 추가 확인 사항</div><p class="compare-text">' + valOrEmpty(ws.step4.ext2 || ws.step4.ext1) + '</p></div>' +
            '</div>';
        }

        return (
          '<section class="card">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid var(--accent);padding-bottom:12px;margin-bottom:18px;">' +
              '<div>' +
                '<div style="font-size:12px;font-weight:700;color:var(--accent);">QUEST ON ' + escapeHtml(typeInfo.reportTitle) + '</div>' +
                '<h2 style="font-size:20px;font-weight:800;margin:4px 0 0;">' + escapeHtml(LESSON.title) + '</h2>' +
              '</div>' +
              '<div style="font-size:13px;color:var(--muted);text-align:right;">' +
                (studentLine.length ? studentLine.join(" · ") : "학생 정보 미입력") +
                '<div style="font-size:11px;margin-top:2px;">탐구 유형: ' + escapeHtml(t) + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="field-group">' +
              '<div class="compare-label">탐구 주제</div>' +
              '<p class="compare-text" style="font-weight:700;">' + escapeHtml(LESSON.topic) + '</p>' +
            '</div>' +

            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">1단계 최초 질문</div>' +
                '<p class="compare-text">' + valOrEmpty(state.initialQuestion) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">2단계 발전된 탐구 질문 (' + escapeHtml(t) + ')</div>' +
                '<p class="compare-text">' + valOrEmpty(ws.developedQuestion) + '</p>' +
              '</div>' +
            '</div>' +

            typeSpecificReportHtml +

            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">탐구 전 나의 생각</div>' +
                '<p class="compare-text">' + valOrEmpty(state.preThought) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">최종 생각 (' + escapeHtml(changeLabel) + ')</div>' +
                '<p class="compare-text">' + valOrEmpty(ws.step4.finalThought) + '</p>' +
              '</div>' +
            '</div>' +

            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">새롭게 알게 된 점과 핵심 근거</div>' +
                '<p class="compare-text">' + valOrEmpty(ws.reflection1) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">탐구 과정에 대한 성찰</div>' +
                '<p class="compare-text">' + valOrEmpty(ws.reflection2) + '</p>' +
              '</div>' +
            '</div>' +

            '<div class="compare-box">' +
              '<div class="compare-label">추가로 탐구하고 싶은 내용</div>' +
              '<p class="compare-text">' + valOrEmpty(ws.reflection3) + '</p>' +
            '</div>' +

            '<div class="step-footer no-print">' +
              '<button type="button" class="btn btn-outline" id="btnBackToEdit">← 수정하기</button>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
                '<button type="button" class="btn btn-outline" id="btnReportJson">JSON 저장</button>' +
                '<button type="button" class="btn btn-primary" id="btnPrintReport">인쇄 / PDF 저장</button>' +
              '</div>' +
            '</div>' +
          '</section>'
        );
      }

      function bindValueInput(elId, getter, setter) {
        var el = document.getElementById(elId);
        if (el) {
          el.addEventListener("input", function (e) {
            setter(e.target.value);
            persist();
          });
        }
      }

      function bindLiveInputs() {
        var ws = getWs();

        bindValueInput("inpStudentId", function () { return state.studentId; }, function (v) { state.studentId = v; });
        bindValueInput("inpStudentName", function () { return state.studentName; }, function (v) { state.studentName = v; });
        bindValueInput("inpInitialQuestion", function () { return state.initialQuestion; }, function (v) { state.initialQuestion = v; });
        bindValueInput("inpPreThought", function () { return state.preThought; }, function (v) { state.preThought = v; });

        bindValueInput("inpDevelopedQuestion", function () { return ws.developedQuestion; }, function (v) { ws.developedQuestion = v; });

        // Cause fields
        bindValueInput("inpCausePhenomenon", function () { return ws.cause.phenomenon; }, function (v) { ws.cause.phenomenon = v; });
        bindValueInput("inpCauseExpected", function () { return ws.cause.expectedCause; }, function (v) { ws.cause.expectedCause = v; });
        bindValueInput("inpCauseRelation", function () { return ws.cause.causeRelation; }, function (v) { ws.cause.causeRelation = v; });
        bindValueInput("inpCauseMain", function () { return ws.cause.mainCause; }, function (v) { ws.cause.mainCause = v; });

        // Compare fields
        bindValueInput("inpCmpTargets", function () { return ws.compare.targets; }, function (v) { ws.compare.targets = v; });
        bindValueInput("inpCmpCriteria", function () { return ws.compare.criteria; }, function (v) { ws.compare.criteria = v; });
        bindValueInput("inpCmpSummary", function () { return ws.compare.summary; }, function (v) { ws.compare.summary = v; });
        bindValueInput("inpCmpInterp", function () { return ws.compare.interpretation; }, function (v) { ws.compare.interpretation = v; });

        // Problem fields
        bindValueInput("inpProbDef", function () { return ws.problem.problemDef; }, function (v) { ws.problem.problemDef = v; });
        bindValueInput("inpProbCause", function () { return ws.problem.problemCause; }, function (v) { ws.problem.problemCause = v; });
        bindValueInput("inpProbSolutions", function () { return ws.problem.prosCons; }, function (v) { ws.problem.prosCons = v; ws.problem.solutions = v; });
        bindValueInput("inpProbProposed", function () { return ws.problem.proposedSolution; }, function (v) { ws.problem.proposedSolution = v; });

        // Evidence fields
        bindValueInput("inpEvClaim", function () { return ws.evidence.claim; }, function (v) { ws.evidence.claim = v; });
        bindValueInput("inpEvSupport", function () { return ws.evidence.supportSummary; }, function (v) { ws.evidence.supportSummary = v; });
        bindValueInput("inpEvOppose", function () { return ws.evidence.opposeSummary; }, function (v) { ws.evidence.opposeSummary = v; });
        bindValueInput("inpEvReliability", function () { return ws.evidence.reliability; }, function (v) { ws.evidence.reliability = v; });
        bindValueInput("inpEvResult", function () { return ws.evidence.verificationResult; }, function (v) { ws.evidence.verificationResult = v; });

        // Step 4 & 5 fields
        bindValueInput("inpStep4Ext1", function () { return ws.step4.ext1; }, function (v) { ws.step4.ext1 = v; });
        bindValueInput("inpStep4Ext2", function () { return ws.step4.ext2; }, function (v) { ws.step4.ext2 = v; });
        bindValueInput("inpStep4Ext3", function () { return ws.step4.ext3; }, function (v) { ws.step4.ext3 = v; });
        bindValueInput("inpFinalThought", function () { return ws.step4.finalThought; }, function (v) { ws.step4.finalThought = v; });
        bindValueInput("inpReflection1", function () { return ws.reflection1; }, function (v) { ws.reflection1 = v; });
        bindValueInput("inpReflection2", function () { return ws.reflection2; }, function (v) { ws.reflection2 = v; });
        bindValueInput("inpReflection3", function () { return ws.reflection3; }, function (v) { ws.reflection3 = v; });

        // Compare table cell inputs
        var cmpInputs = document.querySelectorAll("[data-cmp-row]");
        for (var ci = 0; ci < cmpInputs.length; ci++) {
          cmpInputs[ci].addEventListener("input", function (e) {
            var attr = e.target.getAttribute("data-cmp-row") || "";
            var parts = attr.split(":");
            var rIdx = Number(parts[0]);
            var field = parts[1];
            if (ws.compare.rows[rIdx] && (field === "criterion" || field === "a" || field === "b")) {
              ws.compare.rows[rIdx][field] = e.target.value;
              persist();
            }
          });
        }

        var btnAddRow = document.getElementById("btnAddCmpRow");
        if (btnAddRow) {
          btnAddRow.addEventListener("click", function () {
            if (ws.compare.rows.length < 5) {
              ws.compare.rows.push({ criterion: "", a: "", b: "" });
              persist();
              render();
            }
          });
        }

        var delRowBtns = document.querySelectorAll("[data-cmp-del]");
        for (var dr = 0; dr < delRowBtns.length; dr++) {
          delRowBtns[dr].addEventListener("click", function (e) {
            var rIdx = Number(e.currentTarget.getAttribute("data-cmp-del"));
            if (ws.compare.rows.length > 1) {
              ws.compare.rows.splice(rIdx, 1);
              persist();
              render();
            }
          });
        }

        var reasonEls = document.querySelectorAll("[data-card-reason]");
        for (var j = 0; j < reasonEls.length; j++) {
          reasonEls[j].addEventListener("input", function (e) {
            var cid = e.target.getAttribute("data-card-reason");
            if (!ws.cardResponses[cid]) ws.cardResponses[cid] = { stance: "", reason: "" };
            ws.cardResponses[cid].reason = e.target.value;
            persist();
          });
        }

        var qTypeBtns = document.querySelectorAll("[data-qtype]");
        for (var k = 0; k < qTypeBtns.length; k++) {
          qTypeBtns[k].addEventListener("click", function (e) {
            if (LESSON.directionMode === "teacher_fixed") return;
            var qt = e.currentTarget.getAttribute("data-qtype");
            if (ALLOWED_TYPES.indexOf(qt) === -1 || qt === state.questionType) return;
            if (hasWorkspaceWork(state.questionType)) {
              pendingTypeSwitch = qt;
              uiNotice = null;
              render();
              window.scrollTo({ top: 0 });
              return;
            }
            state.questionType = qt;
            pendingTypeSwitch = null;
            uiNotice = null;
            persist();
            render();
          });
        }

        var btnCancelSwitch = document.getElementById("btnCancelTypeSwitch");
        if (btnCancelSwitch) {
          btnCancelSwitch.addEventListener("click", function () {
            pendingTypeSwitch = null;
            render();
          });
        }

        var btnConfirmSwitch = document.getElementById("btnConfirmTypeSwitch");
        if (btnConfirmSwitch) {
          btnConfirmSwitch.addEventListener("click", function () {
            if (pendingTypeSwitch && ALLOWED_TYPES.indexOf(pendingTypeSwitch) !== -1) {
              state.questionType = pendingTypeSwitch;
              uiNotice = {
                type: "success",
                text: "탐구 유형을 '" + state.questionType + "'(으)로 전환했습니다. 이전 유형의 답변은 그대로 보관됩니다."
              };
            }
            pendingTypeSwitch = null;
            persist();
            render();
          });
        }

        var stanceBtns = document.querySelectorAll("[data-card-stance]");
        for (var m = 0; m < stanceBtns.length; m++) {
          stanceBtns[m].addEventListener("click", function (e) {
            var raw = e.currentTarget.getAttribute("data-card-stance");
            var idx = raw.lastIndexOf(":");
            var cid = raw.slice(0, idx);
            var stance = raw.slice(idx + 1);
            if (!ws.cardResponses[cid]) ws.cardResponses[cid] = { stance: "", reason: "" };
            ws.cardResponses[cid].stance = stance;
            uiNotice = null;
            persist();
            render();
          });
        }

        var changeTypeBtns = document.querySelectorAll("[data-change-type]");
        for (var ct = 0; ct < changeTypeBtns.length; ct++) {
          changeTypeBtns[ct].addEventListener("click", function (e) {
            ws.step4.changeType = e.currentTarget.getAttribute("data-change-type");
            persist();
            render();
          });
        }

        var stepBtns = document.querySelectorAll("[data-goto-step]");
        for (var s = 0; s < stepBtns.length; s++) {
          stepBtns[s].addEventListener("click", function (e) {
            var target = Number(e.currentTarget.getAttribute("data-goto-step"));
            if (target >= 1 && (META.isPreview || target <= state.maxReachedStep)) {
              state.currentStep = target;
              state.reportMode = false;
              uiNotice = null;
              persist();
              render();
              window.scrollTo({ top: 0 });
            }
          });
        }

        var btnPrev = document.getElementById("btnPrevStep");
        if (btnPrev) {
          btnPrev.addEventListener("click", function () {
            if (state.currentStep > 1) {
              state.currentStep -= 1;
              uiNotice = null;
              persist();
              render();
              window.scrollTo({ top: 0 });
            }
          });
        }

        var btnNext = document.getElementById("btnNextStep");
        if (btnNext) {
          btnNext.addEventListener("click", function () {
            if (!META.isPreview) {
              var missing = validateStep(state.currentStep);
              if (missing.length > 0) {
                uiNotice = {
                  type: "error",
                  text: "다음 단계로 이동하려면 필수 항목을 모두 입력해 주세요: " + missing.join(", ")
                };
                render();
                window.scrollTo({ top: 0 });
                return;
              }
            }
            state.currentStep += 1;
            state.maxReachedStep = Math.max(state.maxReachedStep, state.currentStep);
            uiNotice = null;
            persist();
            render();
            window.scrollTo({ top: 0 });
          });
        }

        var btnFinish = document.getElementById("btnFinishReport");
        if (btnFinish) {
          btnFinish.addEventListener("click", function () {
            if (!META.isPreview) {
              var missing = validateStep(5);
              if (missing.length > 0) {
                uiNotice = {
                  type: "error",
                  text: "보고서를 완성하려면 필수 항목을 모두 입력해 주세요: " + missing.join(", ")
                };
                render();
                window.scrollTo({ top: 0 });
                return;
              }
            }
            state.reportMode = true;
            uiNotice = null;
            persist();
            render();
            window.scrollTo({ top: 0 });
          });
        }

        var btnBackToEdit = document.getElementById("btnBackToEdit");
        if (btnBackToEdit) {
          btnBackToEdit.addEventListener("click", function () {
            state.reportMode = false;
            state.currentStep = 5;
            uiNotice = null;
            persist();
            render();
            window.scrollTo({ top: 0 });
          });
        }

        var btnReportJson = document.getElementById("btnReportJson");
        if (btnReportJson) {
          btnReportJson.addEventListener("click", exportJsonFile);
        }

        var btnPrint = document.getElementById("btnPrintReport");
        if (btnPrint) {
          btnPrint.addEventListener("click", function () {
            window.print();
          });
        }

        var btnCancelReset = document.getElementById("btnCancelReset");
        if (btnCancelReset) {
          btnCancelReset.addEventListener("click", function () {
            confirmReset = false;
            render();
          });
        }

        var btnConfirmReset = document.getElementById("btnConfirmReset");
        if (btnConfirmReset) {
          btnConfirmReset.addEventListener("click", function () {
            state = createDefaultState();
            confirmReset = false;
            pendingTypeSwitch = null;
            uiNotice = { type: "success", text: "활동 내용을 처음 상태로 초기화했습니다." };
            persist();
            render();
          });
        }
      }

      function render() {
        var root = document.getElementById("appRoot");
        var bodyHtml = "";
        if (state.reportMode) {
          bodyHtml = renderReport();
        } else if (state.currentStep === 1) {
          bodyHtml = renderStep1();
        } else if (state.currentStep === 2) {
          bodyHtml = renderStep2();
        } else if (state.currentStep === 3) {
          bodyHtml = renderStep3();
        } else if (state.currentStep === 4) {
          bodyHtml = renderStep4();
        } else {
          bodyHtml = renderStep5();
        }

        var footerNote = META.isPreview
          ? '<p class="public-tip no-print">교사용 미리보기 화면입니다. 미리보기에서 입력한 테스트 답변은 내려받는 학생용 파일에 포함되지 않습니다.</p>'
          : '<p class="public-tip no-print">작성 내용은 이 브라우저에만 저장되며 외부 서버로 전송되지 않습니다. 공용 컴퓨터에서 활동했다면 저장 후 상단 초기화 버튼으로 기록을 삭제하세요.</p>';

        root.innerHTML = renderBanner() + renderStepNav() + renderNotices() + bodyHtml + footerNote;
        bindLiveInputs();
      }

      document.getElementById("btnExportJson").addEventListener("click", exportJsonFile);

      document.getElementById("btnResetRequest").addEventListener("click", function () {
        confirmReset = true;
        uiNotice = null;
        render();
      });

      document.getElementById("btnImportJson").addEventListener("click", function () {
        document.getElementById("jsonImportInput").click();
      });

      document.getElementById("jsonImportInput").addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!file) return;

        if (file.size > MAX_JSON_BYTES) {
          uiNotice = { type: "error", text: "파일 크기가 1MB를 초과하여 불러올 수 없습니다." };
          render();
          return;
        }

        var reader = new FileReader();
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || ""));
            if (!parsed || typeof parsed !== "object" || parsed.lessonId !== LESSON.id) {
              uiNotice = {
                type: "error",
                text: "현재 수업(ID: " + LESSON.id + ")과 일치하지 않는 활동 파일입니다. 같은 수업에서 저장한 JSON 파일만 불러올 수 있습니다."
              };
              render();
              return;
            }
            if (!parsed.data || typeof parsed.data !== "object") {
              uiNotice = { type: "error", text: "활동 기록 데이터 형식이 올바르지 않습니다." };
              render();
              return;
            }
            state = mergeState(createDefaultState(), parsed.data);
            uiNotice = { type: "success", text: "저장된 탐구 활동 기록을 성공적으로 불러왔습니다." };
            persist();
            render();
          } catch (err) {
            uiNotice = { type: "error", text: "JSON 파일을 읽는 중 오류가 발생했습니다. 파일 형식이 올바른지 확인해 주세요." };
            render();
          }
        };
        reader.readAsText(file, "utf-8");
      });

      render();
    })();
  </script>
</body>
</html>`;
}
