import { QuestOnLesson } from './types';

export interface QuestOnDownloadValidation {
  valid: boolean;
  missingReasons: string[];
}

export function validateQuestOnLessonForDownload(
  lesson: QuestOnLesson
): QuestOnDownloadValidation {
  const missingReasons: string[] = [];

  if (!lesson.title.trim()) {
    missingReasons.push('수업 제목을 입력해 주세요.');
  }
  if (!lesson.topic.trim()) {
    missingReasons.push('탐구 주제(핵심 질문)를 입력해 주세요.');
  }
  if (lesson.cards.length < 2) {
    missingReasons.push('자료 카드를 2장 이상 추가해 주세요.');
  } else {
    const emptyCardIndexes = lesson.cards
      .map((c, idx) => (!c.title.trim() || !c.text.trim() ? idx + 1 : null))
      .filter((v): v is number => v !== null);

    if (emptyCardIndexes.length > 0) {
      missingReasons.push(
        `비어 있는 자료 카드(${emptyCardIndexes.join(', ')}번)의 제목과 내용을 모두 채워 주세요.`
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

export function generateQuestOnStudentHtml(lesson: QuestOnLesson): string {
  const safePageTitle = escapeHtmlAttr(lesson.title.trim() || 'QUEST ON 1.0 탐구 활동');
  const serializedLesson = safeJsonForHtmlScript(lesson);

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safePageTitle} - QUEST ON 1.0</title>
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

    @media (max-width: 600px) {
      .stance-row { grid-template-columns: 1fr; }
    }

    .stance-btn {
      padding: 9px 10px;
      font-family: inherit;
      font-size: 13px;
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
        <div class="brand-title">QUEST ON 1.0</div>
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
      var STORAGE_KEY = "queston:" + LESSON.id;
      var MAX_JSON_BYTES = 1024 * 1024;

      var STEP_NAMES = [
        { num: 1, title: "궁금증 발견" },
        { num: 2, title: "질문 발전" },
        { num: 3, title: "근거 탐구" },
        { num: 4, title: "생각 확장" },
        { num: 5, title: "성찰·보고서" }
      ];

      var QUESTION_TYPES = [
        { id: "원인 탐색", desc: "왜 이런 현상이나 결과가 나타나는지 까닭을 파고듭니다." },
        { id: "비교 분석", desc: "서로 다른 사례·입장의 공통점과 차이점을 비교합니다." },
        { id: "문제 해결", desc: "한계나 부작용을 줄이고 더 나은 대안을 찾습니다." },
        { id: "근거 확인", desc: "주장이나 정보의 사실 여부와 출처의 타당성을 따집니다." }
      ];

      var STANCE_LABELS = {
        support: "주장을 뒷받침함",
        oppose: "주장과 반대됨",
        uncertain: "판단하기 어려움"
      };

      function createDefaultState() {
        var cardResponses = {};
        for (var i = 0; i < LESSON.cards.length; i++) {
          cardResponses[LESSON.cards[i].id] = { stance: "", reason: "" };
        }
        return {
          currentStep: 1,
          maxReachedStep: 1,
          reportMode: false,
          studentId: "",
          studentName: "",
          initialQuestion: "",
          preThought: "",
          questionType: "비교 분석",
          developedQuestion: "",
          claim: "",
          cardResponses: cardResponses,
          counterPerspective: "",
          finalThought: "",
          reflection1: "",
          reflection2: ""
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

      function loadState() {
        var base = createDefaultState();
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

      function mergeState(base, incoming) {
        var next = createDefaultState();
        var keys = [
          "studentId", "studentName", "initialQuestion", "preThought",
          "questionType", "developedQuestion", "claim",
          "counterPerspective", "finalThought", "reflection1", "reflection2"
        ];
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i];
          if (typeof incoming[k] === "string") next[k] = incoming[k];
        }
        if (typeof incoming.currentStep === "number" && incoming.currentStep >= 1 && incoming.currentStep <= 5) {
          next.currentStep = incoming.currentStep;
        }
        if (typeof incoming.maxReachedStep === "number" && incoming.maxReachedStep >= 1 && incoming.maxReachedStep <= 5) {
          next.maxReachedStep = Math.max(next.currentStep, incoming.maxReachedStep);
        }
        if (typeof incoming.reportMode === "boolean") {
          next.reportMode = incoming.reportMode;
        }
        if (incoming.cardResponses && typeof incoming.cardResponses === "object") {
          for (var j = 0; j < LESSON.cards.length; j++) {
            var cid = LESSON.cards[j].id;
            var resp = incoming.cardResponses[cid];
            if (resp && typeof resp === "object") {
              next.cardResponses[cid] = {
                stance: (resp.stance === "support" || resp.stance === "oppose" || resp.stance === "uncertain") ? resp.stance : "",
                reason: typeof resp.reason === "string" ? resp.reason : ""
              };
            }
          }
        }
        return next;
      }

      var state = loadState();
      var uiNotice = null;
      var confirmReset = false;

      function persist() {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
          // Ignore storage errors in restricted preview sandboxes
        }
      }

      function validateStep(step) {
        var missing = [];
        if (step === 1) {
          if (!state.initialQuestion.trim()) missing.push("최초 질문");
          if (!state.preThought.trim()) missing.push("탐구 전 나의 생각");
        } else if (step === 2) {
          if (!state.questionType.trim()) missing.push("질문 발전 방향");
          if (!state.developedQuestion.trim()) missing.push("발전시킨 탐구 질문");
        } else if (step === 3) {
          if (!state.claim.trim()) missing.push("나의 잠정 주장");
          for (var i = 0; i < LESSON.cards.length; i++) {
            var card = LESSON.cards[i];
            var r = state.cardResponses[card.id] || { stance: "", reason: "" };
            if (!r.stance) missing.push("자료 " + (i + 1) + " 입장 선택");
            if (!r.reason.trim()) missing.push("자료 " + (i + 1) + " 판단 이유");
          }
        } else if (step === 4) {
          if (!state.counterPerspective.trim()) missing.push("미처 생각하지 못했던 다른 관점");
          if (!state.finalThought.trim()) missing.push("탐구를 마친 후 나의 최종 생각");
        } else if (step === 5) {
          if (!state.reflection1.trim()) missing.push("성찰 질문 1 답변");
          if (!state.reflection2.trim()) missing.push("성찰 질문 2 답변");
        }
        return missing;
      }

      function exportJsonFile() {
        var payload = {
          app: "QUEST ON 1.0",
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
        return (
          '<section class="lesson-banner">' +
            '<h1 class="lesson-title">' + escapeHtml(LESSON.title) + '</h1>' +
            '<p class="lesson-topic">탐구 주제: ' + escapeHtml(LESSON.topic) + '</p>' +
            (LESSON.context ? '<p class="lesson-context">' + escapeHtml(LESSON.context) + '</p>' : '') +
          '</section>'
        );
      }

      function renderStepNav() {
        var html = '<nav class="step-nav no-print" aria-label="탐구 단계">';
        for (var i = 0; i < STEP_NAMES.length; i++) {
          var s = STEP_NAMES[i];
          var isActive = !state.reportMode && state.currentStep === s.num;
          var isDone = s.num < state.maxReachedStep || state.reportMode;
          var isLocked = s.num > state.maxReachedStep;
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
                '<button type="button" class="btn btn-outline" id="btnCancelReset">취소</button>' +
                '<button type="button" class="btn btn-danger-outline" id="btnConfirmReset">초기화 실행</button>' +
              '</div>' +
            '</div>';
        }
        if (uiNotice) {
          out += '<div class="' + (uiNotice.type === "error" ? "alert-error" : "alert-success") + ' no-print">' + escapeHtml(uiNotice.text) + '</div>';
        }
        return out;
      }

      function renderStep1() {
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
              '<div class="field-hint">왜 궁금한지, 무엇이 가장 먼저 확인하고 싶은지 질문 형태로 적어 보세요.</div>' +
              '<textarea id="inpInitialQuestion" rows="3" placeholder="예: AI를 사용하면 공부 시간은 줄어들까, 아니면 오히려 생각할 기회가 줄어들까?">' + escapeHtml(state.initialQuestion) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpPreThought">자료를 읽기 전, 나의 처음 생각<span class="req">*</span></label>' +
              '<textarea id="inpPreThought" rows="4" placeholder="현재 내가 가지고 있는 입장이나 예상 이유를 적어 보세요.">' + escapeHtml(state.preThought) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<span class="field-hint" style="margin:0;">* 표시는 필수 입력 항목입니다.</span>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">2단계: 질문 발전으로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderStep2() {
        var qTypesHtml = '<div class="choice-grid">';
        for (var i = 0; i < QUESTION_TYPES.length; i++) {
          var qt = QUESTION_TYPES[i];
          var selected = state.questionType === qt.id;
          qTypesHtml +=
            '<button type="button" class="choice-btn' + (selected ? ' selected' : '') + '" data-qtype="' + escapeHtml(qt.id) + '">' +
              '<span class="choice-title">' + escapeHtml(qt.id) + '</span>' +
              '<span class="choice-sub">' + escapeHtml(qt.desc) + '</span>' +
            '</button>';
        }
        qTypesHtml += '</div>';

        return (
          '<section class="card">' +
            '<h2 class="section-title">2단계. 질문 발전</h2>' +
            '<p class="section-desc">탐구 방향을 하나 고르고, 근거 자료로 검증할 수 있는 구체적인 질문으로 다듬어 보세요.</p>' +
            '<div class="compare-box" style="margin-bottom:18px;">' +
              '<div class="compare-label">1단계에서 작성한 최초 질문</div>' +
              '<p class="compare-text">' + escapeHtml(state.initialQuestion) + '</p>' +
            '</div>' +
            '<div class="field-group">' +
              '<span class="field-label">질문 발전 방향 선택<span class="req">*</span></span>' +
              qTypesHtml +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpDevelopedQuestion">발전시킨 탐구 질문<span class="req">*</span></label>' +
              '<div class="field-hint">선택한 방향(' + escapeHtml(state.questionType) + ')에 맞춰 더 구체적이고 검증 가능한 질문으로 고쳐 써 보세요.</div>' +
              '<textarea id="inpDevelopedQuestion" rows="3" placeholder="예: AI 학습 도구가 효과가 있으려면 어떤 조건(사용 방식·검증 태도)이 필요할까?">' + escapeHtml(state.developedQuestion) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">3단계: 근거 탐구로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderStep3() {
        var virtualHtml = LESSON.virtualNotice
          ? '<div class="notice-box"><strong>※ 가상 사례 안내:</strong> 아래 자료 카드는 수업 탐구 활동을 위해 구성된 가상 사례(또는 재구성 사례)입니다. 주장의 근거로 활용할 때 조건과 맥락을 꼼꼼히 따져 보세요.</div>'
          : '';

        var cardsHtml = "";
        for (var i = 0; i < LESSON.cards.length; i++) {
          var c = LESSON.cards[i];
          var resp = state.cardResponses[c.id] || { stance: "", reason: "" };
          cardsHtml +=
            '<article class="evidence-card">' +
              '<div class="evidence-head">' +
                '<div class="evidence-title">자료 ' + (i + 1) + '. ' + escapeHtml(c.title) + '</div>' +
                (c.source ? '<div class="evidence-source">출처: ' + escapeHtml(c.source) + '</div>' : '') +
              '</div>' +
              '<p class="evidence-text">' + escapeHtml(c.text) + '</p>' +
              '<div class="field-label">이 자료는 나의 주장에 대해 어떤 입장인가요?<span class="req">*</span></div>' +
              '<div class="stance-row">' +
                '<button type="button" class="stance-btn' + (resp.stance === 'support' ? ' selected' : '') + '" data-card-stance="' + escapeHtml(c.id) + ':support">주장을 뒷받침함</button>' +
                '<button type="button" class="stance-btn' + (resp.stance === 'oppose' ? ' selected' : '') + '" data-card-stance="' + escapeHtml(c.id) + ':oppose">주장과 반대됨</button>' +
                '<button type="button" class="stance-btn' + (resp.stance === 'uncertain' ? ' selected' : '') + '" data-card-stance="' + escapeHtml(c.id) + ':uncertain">판단하기 어려움</button>' +
              '</div>' +
              '<label class="field-label" for="reason-' + escapeHtml(c.id) + '">그렇게 판단한 이유<span class="req">*</span></label>' +
              '<textarea id="reason-' + escapeHtml(c.id) + '" data-card-reason="' + escapeHtml(c.id) + '" rows="2" placeholder="자료 속 어떤 문장이나 사실 때문에 그렇게 판단했는지 적어 보세요.">' + escapeHtml(resp.reason) + '</textarea>' +
            '</article>';
        }

        return (
          '<section class="card">' +
            '<h2 class="section-title">3단계. 근거 탐구</h2>' +
            '<p class="section-desc">나의 잠정 주장을 먼저 세운 뒤, 자료 카드를 하나씩 읽으며 내 주장을 뒷받침하는지 판단해 보세요.</p>' +
            virtualHtml +
            '<div class="field-group">' +
              '<label class="field-label" for="inpClaim">나의 잠정 주장<span class="req">*</span></label>' +
              '<textarea id="inpClaim" rows="2" placeholder="발전 질문에 대한 현재까지의 나의 잠정 결론을 한두 문장으로 적어 보세요.">' + escapeHtml(state.claim) + '</textarea>' +
            '</div>' +
            cardsHtml +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">4단계: 생각 확장으로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderStep4() {
        var stanceSummary = '<ul style="margin:6px 0 0;padding-left:18px;font-size:13px;">';
        for (var i = 0; i < LESSON.cards.length; i++) {
          var c = LESSON.cards[i];
          var r = state.cardResponses[c.id] || { stance: "", reason: "" };
          stanceSummary += '<li><strong>' + escapeHtml(c.title) + '</strong>: ' + escapeHtml(STANCE_LABELS[r.stance] || "미선택") + '</li>';
        }
        stanceSummary += '</ul>';

        return (
          '<section class="card">' +
            '<h2 class="section-title">4단계. 생각 확장</h2>' +
            '<p class="section-desc">탐구 전 생각과 근거 검토 결과를 나란히 비교하며, 다른 관점까지 담아 최종 생각을 정리해 보세요.</p>' +
            '<div class="grid-2" style="margin-bottom:18px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">탐구 전 나의 처음 생각</div>' +
                '<p class="compare-text">' + escapeHtml(state.preThought) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">3단계 주장 및 자료 검토 요약</div>' +
                '<p class="compare-text"><strong>주장:</strong> ' + escapeHtml(state.claim) + '</p>' +
                stanceSummary +
              '</div>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpCounter">근거를 살피며 새롭게 고려한 다른 관점·반론<span class="req">*</span></label>' +
              '<textarea id="inpCounter" rows="3" placeholder="내 주장과 반대되거나 판단이 어려웠던 자료가 보여 주는 한계·조건을 적어 보세요.">' + escapeHtml(state.counterPerspective) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpFinalThought">탐구를 마친 후 나의 최종 생각<span class="req">*</span></label>' +
              '<textarea id="inpFinalThought" rows="4" placeholder="처음 생각이 어떻게 깊어졌거나 바뀌었는지 근거와 함께 정리해 보세요.">' + escapeHtml(state.finalThought) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnNextStep">5단계: 성찰·보고서로 이동 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderStep5() {
        return (
          '<section class="card">' +
            '<h2 class="section-title">5단계. 성찰 및 보고서 완성</h2>' +
            '<p class="section-desc">질문과 생각의 변화를 확인하고, 이번 탐구에서 얻은 배움을 두 가지 성찰로 마무리하세요.</p>' +
            '<div class="grid-2" style="margin-bottom:14px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">질문 변화 (최초 → 발전)</div>' +
                '<p class="compare-text"><strong>최초:</strong> ' + escapeHtml(state.initialQuestion) + '<br /><strong>발전(' + escapeHtml(state.questionType) + '):</strong> ' + escapeHtml(state.developedQuestion) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">생각 변화 (처음 → 최종)</div>' +
                '<p class="compare-text"><strong>처음:</strong> ' + escapeHtml(state.preThought) + '<br /><strong>최종:</strong> ' + escapeHtml(state.finalThought) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpReflection1">성찰 1. 이번 탐구 과정에서 가장 의미 있었던 발견이나 생각의 변화는 무엇인가요?<span class="req">*</span></label>' +
              '<textarea id="inpReflection1" rows="3" placeholder="근거 자료를 비교하면서 달라진 점이나 새롭게 깨달은 기준을 적어 보세요.">' + escapeHtml(state.reflection1) + '</textarea>' +
            '</div>' +
            '<div class="field-group">' +
              '<label class="field-label" for="inpReflection2">성찰 2. 이 주제에 대해 더 확인하고 싶거나 실제 생활·수업에 적용할 점은 무엇인가요?<span class="req">*</span></label>' +
              '<textarea id="inpReflection2" rows="3" placeholder="앞으로 지켜야 할 실천 원칙이나 추가 조사 계획을 적어 보세요.">' + escapeHtml(state.reflection2) + '</textarea>' +
            '</div>' +
            '<div class="step-footer">' +
              '<button type="button" class="btn btn-outline" id="btnPrevStep">← 이전 단계</button>' +
              '<button type="button" class="btn btn-primary" id="btnFinishReport">탐구·성찰 보고서 완성하기 →</button>' +
            '</div>' +
          '</section>'
        );
      }

      function renderReport() {
        var studentLine = [];
        if (state.studentId.trim()) studentLine.push("학번: " + escapeHtml(state.studentId));
        if (state.studentName.trim()) studentLine.push("이름: " + escapeHtml(state.studentName));

        var tableRows = "";
        for (var i = 0; i < LESSON.cards.length; i++) {
          var c = LESSON.cards[i];
          var r = state.cardResponses[c.id] || { stance: "", reason: "" };
          tableRows +=
            '<tr>' +
              '<td><strong>' + escapeHtml(c.title) + '</strong>' + (c.source ? '<div style="font-size:11px;color:#64748B;">' + escapeHtml(c.source) + '</div>' : '') + '</td>' +
              '<td>' + escapeHtml(STANCE_LABELS[r.stance] || "-") + '</td>' +
              '<td style="white-space:pre-line;">' + escapeHtml(r.reason) + '</td>' +
            '</tr>';
        }

        return (
          '<section class="card">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid var(--accent);padding-bottom:12px;margin-bottom:18px;">' +
              '<div>' +
                '<div style="font-size:12px;font-weight:700;color:var(--accent);">QUEST ON 1.0 탐구·성찰 보고서</div>' +
                '<h2 style="font-size:20px;font-weight:800;margin:4px 0 0;">' + escapeHtml(LESSON.title) + '</h2>' +
              '</div>' +
              '<div style="font-size:13px;color:var(--muted);text-align:right;">' +
                (studentLine.length ? studentLine.join(" · ") : "학생 정보 미입력") +
              '</div>' +
            '</div>' +

            '<div class="field-group">' +
              '<div class="compare-label">탐구 주제</div>' +
              '<p class="compare-text" style="font-weight:700;">' + escapeHtml(LESSON.topic) + '</p>' +
            '</div>' +

            '<div class="grid-2" style="margin-bottom:16px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">1단계 최초 질문</div>' +
                '<p class="compare-text">' + escapeHtml(state.initialQuestion) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">2단계 발전 질문 (' + escapeHtml(state.questionType) + ')</div>' +
                '<p class="compare-text">' + escapeHtml(state.developedQuestion) + '</p>' +
              '</div>' +
            '</div>' +

            '<div class="field-group">' +
              '<div class="compare-label">3단계 나의 주장 및 근거 판단</div>' +
              '<div class="compare-box" style="margin-bottom:8px;"><p class="compare-text"><strong>주장:</strong> ' + escapeHtml(state.claim) + '</p></div>' +
              '<table class="report-table">' +
                '<thead><tr><th style="width:28%;">자료 카드</th><th style="width:20%;">입장 판단</th><th>판단 이유</th></tr></thead>' +
                '<tbody>' + tableRows + '</tbody>' +
              '</table>' +
            '</div>' +

            '<div class="grid-2" style="margin-bottom:16px;">' +
              '<div class="compare-box">' +
                '<div class="compare-label">탐구 전 생각</div>' +
                '<p class="compare-text">' + escapeHtml(state.preThought) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">고려한 다른 관점</div>' +
                '<p class="compare-text">' + escapeHtml(state.counterPerspective) + '</p>' +
              '</div>' +
            '</div>' +

            '<div class="compare-box" style="margin-bottom:16px;">' +
              '<div class="compare-label">최종 정리한 나의 생각</div>' +
              '<p class="compare-text">' + escapeHtml(state.finalThought) + '</p>' +
            '</div>' +

            '<div class="grid-2">' +
              '<div class="compare-box">' +
                '<div class="compare-label">성찰 1. 가장 의미 있었던 발견·변화</div>' +
                '<p class="compare-text">' + escapeHtml(state.reflection1) + '</p>' +
              '</div>' +
              '<div class="compare-box">' +
                '<div class="compare-label">성찰 2. 추가 확인·적용 계획</div>' +
                '<p class="compare-text">' + escapeHtml(state.reflection2) + '</p>' +
              '</div>' +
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

      function bindLiveInputs() {
        var map = [
          ["inpStudentId", "studentId"],
          ["inpStudentName", "studentName"],
          ["inpInitialQuestion", "initialQuestion"],
          ["inpPreThought", "preThought"],
          ["inpDevelopedQuestion", "developedQuestion"],
          ["inpClaim", "claim"],
          ["inpCounter", "counterPerspective"],
          ["inpFinalThought", "finalThought"],
          ["inpReflection1", "reflection1"],
          ["inpReflection2", "reflection2"]
        ];
        for (var i = 0; i < map.length; i++) {
          (function (elId, key) {
            var el = document.getElementById(elId);
            if (el) {
              el.addEventListener("input", function (e) {
                state[key] = e.target.value;
                persist();
              });
            }
          })(map[i][0], map[i][1]);
        }

        var reasonEls = document.querySelectorAll("[data-card-reason]");
        for (var j = 0; j < reasonEls.length; j++) {
          reasonEls[j].addEventListener("input", function (e) {
            var cid = e.target.getAttribute("data-card-reason");
            if (!state.cardResponses[cid]) state.cardResponses[cid] = { stance: "", reason: "" };
            state.cardResponses[cid].reason = e.target.value;
            persist();
          });
        }

        var qTypeBtns = document.querySelectorAll("[data-qtype]");
        for (var k = 0; k < qTypeBtns.length; k++) {
          qTypeBtns[k].addEventListener("click", function (e) {
            var qt = e.currentTarget.getAttribute("data-qtype");
            state.questionType = qt;
            uiNotice = null;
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
            if (!state.cardResponses[cid]) state.cardResponses[cid] = { stance: "", reason: "" };
            state.cardResponses[cid].stance = stance;
            uiNotice = null;
            persist();
            render();
          });
        }

        var stepBtns = document.querySelectorAll("[data-goto-step]");
        for (var s = 0; s < stepBtns.length; s++) {
          stepBtns[s].addEventListener("click", function (e) {
            var target = Number(e.currentTarget.getAttribute("data-goto-step"));
            if (target >= 1 && target <= state.maxReachedStep) {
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

        root.innerHTML = renderBanner() + renderStepNav() + renderNotices() + bodyHtml;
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
            uiNotice = { type: "error", text: "JSON 파일을 읽는 중 오류가 발생했습니다." };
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
