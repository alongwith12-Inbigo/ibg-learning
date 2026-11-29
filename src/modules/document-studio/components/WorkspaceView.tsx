import React, { useEffect, useState } from 'react';
import {
  CommonLessonInput,
  DocumentPromptOptions,
  DocumentType,
  LessonDocumentPayload,
  ProjectOutputTarget,
  ProjectSectionVisibility,
  ReadingSectionVisibility,
  SessionScope,
  WorkspaceLayoutMode,
} from '../types/document';
import { SamplePreset } from '../data/sampleDocuments';
import {
  DEFAULT_PROJECT_VISIBILITY,
  DEFAULT_READING_VISIBILITY,
  DocOrientation,
} from '../utils/docBlocks';
import { LessonInputForm } from './LessonInputForm';
import { PromptPastePanel } from './PromptPastePanel';
import { DocumentBodyEditor } from './DocumentBodyEditor';
import { A4DocumentShell } from './preview/A4DocumentShell';
import { ReadingWorksheetPreview } from './preview/ReadingWorksheetPreview';
import { VocationalProjectPreview } from './preview/VocationalProjectPreview';
import { StepTabs } from '../../../shell/ui/StepTabs';

type LeftWorkspaceTab = 'input' | 'prompt' | 'edit';

const WORKSPACE_STEP_TABS: { id: LeftWorkspaceTab; label: string }[] = [
  { id: 'input', label: '1. 조건 입력' },
  { id: 'prompt', label: '2. 프롬프트·붙여넣기' },
  { id: 'edit', label: '3. 본문 직접 수정' },
];

interface WorkspaceViewProps {
  documentType: DocumentType;
  accentColor: string;
  activeDocument: LessonDocumentPayload;
  promptOptions: DocumentPromptOptions;
  presets: SamplePreset[];
  activePresetId: string;
  layoutMode: WorkspaceLayoutMode;
  onChangeLayoutMode: (mode: WorkspaceLayoutMode) => void;
  onChangeInput: (updated: CommonLessonInput) => void;
  onChangePromptOptions: (updated: DocumentPromptOptions) => void;
  onUpdateDocument: (updated: LessonDocumentPayload) => void;
  onSelectPreset: (presetId: string) => void;
  onPrint: () => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  documentType,
  accentColor,
  activeDocument,
  promptOptions,
  presets,
  activePresetId,
  layoutMode,
  onChangeLayoutMode,
  onChangeInput,
  onChangePromptOptions,
  onUpdateDocument,
  onSelectPreset,
  onPrint,
}) => {
  const [leftTab, setLeftTab] = useState<LeftWorkspaceTab>('input');
  const [zoom, setZoom] = useState<number>(0.78);
  const [orientation, setOrientation] = useState<DocOrientation>(
    activeDocument.layoutOptions?.orientation ?? 'portrait'
  );
  const [pageCount, setPageCount] = useState<number>(1);
  const [includeTeacherNotes, setIncludeTeacherNotes] = useState<boolean>(false);
  const [sessionScope, setSessionScope] = useState<SessionScope>('all');
  const [projectOutputTarget, setProjectOutputTarget] =
    useState<ProjectOutputTarget>('teacher_plan');
  const [sessionLayout, setSessionLayout] = useState<'auto' | 'table' | 'cards'>('auto');
  const [readingVisibility, setReadingVisibility] = useState<ReadingSectionVisibility>(
    DEFAULT_READING_VISIBILITY
  );
  const [projectVisibility, setProjectVisibility] = useState<ProjectSectionVisibility>(
    DEFAULT_PROJECT_VISIBILITY
  );

  // 프리셋이나 문서 유형이 바뀔 때 용지 방향·배치·차시 옵션을 기본값으로 초기화
  useEffect(() => {
    setOrientation(activeDocument.layoutOptions?.orientation ?? 'portrait');
    setSessionLayout('auto');
    setSessionScope('all');
    setProjectOutputTarget('teacher_plan');
  }, [activeDocument.id, activeDocument.layoutOptions?.orientation]);

  const showForm = layoutMode === 'split' || layoutMode === 'form';
  const showPreview = layoutMode === 'split' || layoutMode === 'preview';

  const effectiveZoom =
    orientation === 'landscape' && layoutMode === 'split'
      ? Math.min(zoom, 0.78)
      : zoom;

  return (
    <main className="max-w-[1440px] mx-auto px-6 py-6">
      <div
        className={`grid gap-6 items-start ${
          layoutMode === 'split'
            ? 'grid-cols-1 xl:grid-cols-[440px_minmax(0,1fr)]'
            : 'grid-cols-1'
        }`}
      >
        {/* Left Pane: Condition Input / Prompt & Paste / Inline Body Editor */}
        {showForm && (
          <section
            className={`no-print space-y-3 ${
              layoutMode === 'form' ? 'max-w-3xl mx-auto w-full' : 'w-full'
            }`}
          >
            {/* 3-Step Tab Bar */}
            <StepTabs
              items={WORKSPACE_STEP_TABS}
              activeId={leftTab}
              onChange={setLeftTab}
              accentColor={accentColor}
            />

            {leftTab === 'input' && (
              <LessonInputForm
                documentType={documentType}
                accentColor={accentColor}
                input={activeDocument.input}
                presets={presets}
                activePresetId={activePresetId}
                readingVisibility={readingVisibility}
                projectVisibility={projectVisibility}
                onChangeInput={onChangeInput}
                onChangeReadingVisibility={setReadingVisibility}
                onChangeProjectVisibility={setProjectVisibility}
                onSelectPreset={onSelectPreset}
                onGoToPrompt={() => setLeftTab('prompt')}
              />
            )}

            {leftTab === 'prompt' && (
              <PromptPastePanel
                documentType={documentType}
                accentColor={accentColor}
                activeDocument={activeDocument}
                promptOptions={promptOptions}
                readingVisibility={readingVisibility}
                projectVisibility={projectVisibility}
                onChangePromptOptions={onChangePromptOptions}
                onApplyDocument={onUpdateDocument}
                onOpenBodyEditor={() => setLeftTab('edit')}
              />
            )}

            {leftTab === 'edit' && (
              <DocumentBodyEditor
                documentType={documentType}
                activeDocument={activeDocument}
                onUpdateDocument={onUpdateDocument}
              />
            )}

            {layoutMode === 'form' && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => onChangeLayoutMode('split')}
                  style={{ backgroundColor: accentColor }}
                  className="px-4 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
                >
                  분할 화면에서 A4 미리보기 확인
                </button>
              </div>
            )}
          </section>
        )}

        {/* Right Pane: A4 Document Preview */}
        {showPreview && (
          <section className="min-w-0 w-full">
            <A4DocumentShell
              documentType={documentType}
              accentColor={accentColor}
              zoom={effectiveZoom}
              onChangeZoom={setZoom}
              layoutMode={layoutMode}
              onChangeLayoutMode={onChangeLayoutMode}
              orientation={orientation}
              onChangeOrientation={setOrientation}
              pageCount={pageCount}
              includeTeacherNotes={includeTeacherNotes}
              onChangeIncludeTeacherNotes={setIncludeTeacherNotes}
              sessionScope={sessionScope}
              onChangeSessionScope={setSessionScope}
              projectOutputTarget={projectOutputTarget}
              onChangeProjectOutputTarget={setProjectOutputTarget}
              sessionLayout={sessionLayout}
              onChangeSessionLayout={setSessionLayout}
              onPrint={onPrint}
              documentLabel={activeDocument.input.topic || '새 수업 자료'}
            >
              {documentType === 'reading_worksheet' && activeDocument.readingWorksheet ? (
                <ReadingWorksheetPreview
                  key={activeDocument.id}
                  input={activeDocument.input}
                  data={activeDocument.readingWorksheet}
                  orientation={orientation}
                  includeTeacherNotes={includeTeacherNotes}
                  sessionScope={sessionScope}
                  visibility={readingVisibility}
                  onPageCountChange={setPageCount}
                />
              ) : null}

              {documentType === 'vocational_project' && activeDocument.vocationalProject ? (
                <VocationalProjectPreview
                  key={activeDocument.id}
                  input={activeDocument.input}
                  data={activeDocument.vocationalProject}
                  orientation={orientation}
                  outputTarget={projectOutputTarget}
                  visibility={projectVisibility}
                  sessionLayoutOverride={sessionLayout}
                  onPageCountChange={setPageCount}
                />
              ) : null}
            </A4DocumentShell>
          </section>
        )}
      </div>
    </main>
  );
};
