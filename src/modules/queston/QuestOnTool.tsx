import React, { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolModuleById } from '../../shell/modules';
import { StepTabs } from '../../shell/ui/StepTabs';
import {
  generateQuestOnStudentHtml,
  getQuestOnDownloadFilename,
  validateQuestOnLessonForDownload,
} from './htmlGenerator';
import { QuestOnAiTab } from './QuestOnAiTab';
import { QuestOnInputTab } from './QuestOnInputTab';
import {
  cloneSampleQuestOnLesson,
  createBlankQuestOnLesson,
} from './sampleLesson';
import { loadQuestOnState, saveQuestOnState } from './storage';
import { QuestOnAiPromptOptions, QuestOnLesson } from './types';

interface QuestOnToolProps {
  onGoHome?: () => void;
}

type QuestOnTabId = 'input' | 'ai';

const QUESTON_TABS: { id: QuestOnTabId; label: string }[] = [
  { id: 'input', label: '1. 수업 내용 입력' },
  { id: 'ai', label: '2. AI로 채우기' },
];

export const QuestOnTool: React.FC<QuestOnToolProps> = () => {
  const tool = getToolModuleById('queston');
  const accentColor = tool.accentColor;

  const [initial] = useState(() => loadQuestOnState());
  const [lesson, setLesson] = useState<QuestOnLesson>(initial.lesson);
  const [aiOptions, setAiOptions] = useState<QuestOnAiPromptOptions>(initial.aiOptions);
  const [activeTab, setActiveTab] = useState<QuestOnTabId>('input');

  const [debouncedHtml, setDebouncedHtml] = useState<string>(() =>
    generateQuestOnStudentHtml(initial.lesson)
  );
  const [isSyncingPreview, setIsSyncingPreview] = useState(false);

  // Persist to suup_studio:queston:state:v2
  useEffect(() => {
    saveQuestOnState({ lesson, aiOptions });
  }, [lesson, aiOptions]);

  // Debounce student HTML preview refresh by 0.5s after edits stop
  useEffect(() => {
    setIsSyncingPreview(true);
    const timer = window.setTimeout(() => {
      setDebouncedHtml(generateQuestOnStudentHtml(lesson));
      setIsSyncingPreview(false);
    }, 500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [lesson]);

  const validation = useMemo(
    () => validateQuestOnLessonForDownload(lesson),
    [lesson]
  );

  const handleDownloadHtml = () => {
    if (!validation.valid) return;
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
        {/* Left Pane (~460px): Lesson Input / AI Fill */}
        <section className="space-y-3 w-full">
          <StepTabs
            items={QUESTON_TABS}
            activeId={activeTab}
            onChange={setActiveTab}
            accentColor={accentColor}
          />

          {activeTab === 'input' ? (
            <QuestOnInputTab
              lesson={lesson}
              accentColor={accentColor}
              validation={validation}
              onChangeLesson={setLesson}
              onStartBlank={() => setLesson(createBlankQuestOnLesson())}
              onLoadSample={() => setLesson(cloneSampleQuestOnLesson())}
              onDownloadHtml={handleDownloadHtml}
            />
          ) : (
            <QuestOnAiTab
              lesson={lesson}
              aiOptions={aiOptions}
              accentColor={accentColor}
              onChangeAiOptions={setAiOptions}
              onApplyParsedLesson={(nextLesson) => {
                setLesson(nextLesson);
              }}
              onOpenInputTab={() => setActiveTab('input')}
            />
          )}
        </section>

        {/* Right Pane: Live Student HTML Preview */}
        <section className="min-w-0 w-full flex flex-col">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <h2 className="text-sm font-bold text-slate-900 whitespace-nowrap">
                학생 화면 미리보기
              </h2>
              <span className="text-xs text-slate-400" aria-hidden="true">·</span>
              <span className="text-xs text-slate-500 truncate">
                {isSyncingPreview
                  ? '입력 내용 반영 중...'
                  : `${getQuestOnDownloadFilename(lesson.title)}`}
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

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <iframe
              title="QUEST ON 학생 화면 미리보기"
              srcDoc={debouncedHtml}
              sandbox="allow-scripts allow-downloads allow-modals"
              className="w-full h-[760px] xl:h-[calc(100vh-190px)] min-h-[680px] border-0 bg-[#F4F6F9]"
            />
          </div>
        </section>
      </div>
    </main>
  );
};
