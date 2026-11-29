import React, { useEffect, useMemo, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { getToolModuleById } from '../../shell/modules';
import {
  generateQuestOnStudentHtml,
  getQuestOnDownloadFilename,
  validateQuestOnLessonForDownload,
} from './htmlGenerator';
import { QuestOnInputTab } from './QuestOnInputTab';
import {
  cloneSampleQuestOnLesson,
  createBlankQuestOnLesson,
} from './sampleLesson';
import { loadQuestOnState, saveQuestOnState } from './storage';
import {
  getEffectiveAllowedInquiryTypes,
  QuestOnAiPromptOptions,
  QuestOnInquiryType,
  QuestOnLesson,
  QuestOnMaterialCreationMode,
} from './types';

interface QuestOnToolProps {
  onGoHome?: () => void;
}

const PREVIEW_STEPS: { id: number; label: string }[] = [
  { id: 1, label: '1단계' },
  { id: 2, label: '2단계' },
  { id: 3, label: '3단계' },
  { id: 4, label: '4단계' },
  { id: 5, label: '5단계' },
  { id: 6, label: '보고서' },
];

export const QuestOnTool: React.FC<QuestOnToolProps> = () => {
  const tool = getToolModuleById('queston');
  const accentColor = tool.accentColor;

  const [initial] = useState(() => loadQuestOnState());
  const [lesson, setLesson] = useState<QuestOnLesson>(initial.lesson);
  const [aiOptions, setAiOptions] = useState<QuestOnAiPromptOptions>(initial.aiOptions);
  const [materialMode, setMaterialMode] = useState<QuestOnMaterialCreationMode>(
    initial.materialMode ?? 'ai'
  );

  const allowedTypes = useMemo(() => getEffectiveAllowedInquiryTypes(lesson), [lesson]);

  const [previewType, setPreviewType] = useState<QuestOnInquiryType>(() => allowedTypes[0]);
  const [previewStep, setPreviewStep] = useState<number>(1);
  const [previewResetKey, setPreviewResetKey] = useState(0);

  // Keep previewType synchronized within allowedTypes
  const activePreviewType = allowedTypes.includes(previewType)
    ? previewType
    : allowedTypes[0];

  const [debouncedHtml, setDebouncedHtml] = useState<string>(() =>
    generateQuestOnStudentHtml(initial.lesson, {
      isPreview: true,
      previewType: allowedTypes[0],
      previewStep: 1,
    })
  );
  const [isSyncingPreview, setIsSyncingPreview] = useState(false);

  // Persist exclusively to suup_studio:queston:state:v2
  useEffect(() => {
    saveQuestOnState({ lesson, aiOptions, materialMode });
  }, [lesson, aiOptions, materialMode]);

  // Debounce student HTML preview refresh by 0.5s after lesson edits or immediately on preview controls
  useEffect(() => {
    setIsSyncingPreview(true);
    const timer = window.setTimeout(() => {
      setDebouncedHtml(
        generateQuestOnStudentHtml(lesson, {
          isPreview: true,
          previewType: activePreviewType,
          previewStep,
        })
      );
      setIsSyncingPreview(false);
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [lesson, activePreviewType, previewStep, previewResetKey]);

  const validation = useMemo(
    () => validateQuestOnLessonForDownload(lesson),
    [lesson]
  );

  const handleDownloadHtml = () => {
    if (!validation.valid) return;
    // Generate clean student HTML without any preview-mode test answers
    const htmlContent = generateQuestOnStudentHtml(lesson);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = getQuestOnDownloadFilename(lesson.title);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-6 py-6">
      <div className="grid grid-cols-1 xl:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
        {/* Left Pane (~460px): Unified Lesson & Inquiry Material Designer */}
        <section className="w-full">
          <QuestOnInputTab
            lesson={lesson}
            aiOptions={aiOptions}
            materialMode={materialMode}
            accentColor={accentColor}
            validation={validation}
            onChangeLesson={setLesson}
            onChangeAiOptions={setAiOptions}
            onChangeMaterialMode={setMaterialMode}
            onStartBlank={() => setLesson(createBlankQuestOnLesson())}
            onLoadExample={(exampleId) => setLesson(cloneSampleQuestOnLesson(exampleId))}
            onDownloadHtml={handleDownloadHtml}
          />
        </section>

        {/* Right Pane (Sticky on Desktop): Teacher Interactive Preview & Clean Student Export */}
        <section className="min-w-0 w-full flex flex-col xl:sticky xl:top-6">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 mb-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <h2 className="text-sm font-bold text-slate-900 whitespace-nowrap">
                  교사용 학생 화면 미리보기
                </h2>
                <span className="text-xs text-slate-400" aria-hidden="true">·</span>
                <span className="text-xs text-slate-500 truncate">
                  {isSyncingPreview
                    ? '변경 내용 반영 중...'
                    : getQuestOnDownloadFilename(lesson.title)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleDownloadHtml}
                disabled={!validation.valid}
                style={validation.valid ? { backgroundColor: accentColor } : undefined}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-95 disabled:bg-slate-300 disabled:cursor-not-allowed transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>학생용 HTML 내려받기</span>
              </button>
            </div>

            {/* Teacher Preview Controls: Switch Allowed Inquiry Type & Inspect Steps/Report */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-slate-600">유형 미리보기:</span>
                {allowedTypes.map((qt) => {
                  const active = activePreviewType === qt;
                  return (
                    <button
                      key={qt}
                      type="button"
                      onClick={() => {
                        setPreviewType(qt);
                        setPreviewResetKey((k) => k + 1);
                      }}
                      style={
                        active
                          ? { backgroundColor: accentColor, color: '#fff', borderColor: accentColor }
                          : undefined
                      }
                      className={`px-2 py-1 rounded border font-medium transition-colors cursor-pointer ${
                        active
                          ? ''
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {qt}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {PREVIEW_STEPS.map((st) => {
                  const active = previewStep === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setPreviewStep(st.id);
                        setPreviewResetKey((k) => k + 1);
                      }}
                      style={active ? { color: accentColor, borderColor: accentColor } : undefined}
                      className={`px-2 py-1 rounded border font-medium cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#EBF5F6] font-semibold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setPreviewResetKey((k) => k + 1)}
                  title="미리보기 화면 새로고침"
                  className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                  aria-label="미리보기 새로고침"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <iframe
              key={`${activePreviewType}-${previewStep}-${previewResetKey}`}
              title="QUEST ON 학생 화면 미리보기"
              srcDoc={debouncedHtml}
              sandbox="allow-scripts allow-downloads allow-modals"
              className="w-full h-[760px] xl:h-[calc(100vh-230px)] min-h-[660px] border-0 bg-[#F4F6F9]"
            />
          </div>
        </section>
      </div>
    </main>
  );
};
