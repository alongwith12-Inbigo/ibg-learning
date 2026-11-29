import React, { useEffect, useState } from 'react';
import {
  READING_WORKSHEET_PRESETS,
  VOCATIONAL_PROJECT_PRESETS,
} from './data/sampleDocuments';
import {
  CommonLessonInput,
  DocumentPromptOptions,
  DocumentType,
  LessonDocumentPayload,
  WorkspaceLayoutMode,
} from './types/document';
import { normalizeDocumentPayload } from './utils/documentAdapter';
import {
  DEFAULT_DOCUMENT_PROMPT_OPTIONS,
  DocumentToolId,
  loadDocumentToolState,
  saveDocumentToolState,
} from './storage';
import { WorkspaceView } from './components/WorkspaceView';

interface DocumentStudioToolProps {
  toolId: DocumentToolId;
  fixedDocumentType: DocumentType;
  accentColor: string;
}

export const DocumentStudioTool: React.FC<DocumentStudioToolProps> = ({
  toolId,
  fixedDocumentType,
  accentColor,
}) => {
  const presets =
    fixedDocumentType === 'reading_worksheet'
      ? READING_WORKSHEET_PRESETS
      : VOCATIONAL_PROJECT_PRESETS;

  const [initialState] = useState(() =>
    loadDocumentToolState(toolId, fixedDocumentType)
  );
  const [presetId, setPresetId] = useState<string>(initialState.presetId);
  const [activeDocument, setActiveDocument] = useState<LessonDocumentPayload>(
    initialState.document
  );
  const [promptOptions, setPromptOptions] = useState<DocumentPromptOptions>(
    initialState.promptOptions ?? DEFAULT_DOCUMENT_PROMPT_OPTIONS
  );
  const [layoutMode, setLayoutMode] = useState<WorkspaceLayoutMode>('split');

  useEffect(() => {
    saveDocumentToolState(toolId, {
      presetId,
      document: activeDocument,
      promptOptions,
    });
  }, [toolId, presetId, activeDocument, promptOptions]);

  const handleChangeInput = (updatedInput: CommonLessonInput) => {
    setActiveDocument((prev) => ({
      ...prev,
      input: updatedInput,
    }));
  };

  const handleUpdateDocument = (updatedDoc: LessonDocumentPayload) => {
    if (updatedDoc.documentType !== fixedDocumentType) {
      return;
    }
    setActiveDocument(updatedDoc);
  };

  const handleSelectPreset = (nextPresetId: string) => {
    const found = presets.find((p) => p.id === nextPresetId);
    if (!found) return;
    setPresetId(found.id);
    setActiveDocument(normalizeDocumentPayload(found.payload, 'preset'));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <WorkspaceView
      documentType={fixedDocumentType}
      accentColor={accentColor}
      activeDocument={activeDocument}
      promptOptions={promptOptions}
      presets={presets}
      activePresetId={presetId}
      layoutMode={layoutMode}
      onChangeLayoutMode={setLayoutMode}
      onChangeInput={handleChangeInput}
      onChangePromptOptions={setPromptOptions}
      onUpdateDocument={handleUpdateDocument}
      onSelectPreset={handleSelectPreset}
      onPrint={handlePrint}
    />
  );
};
