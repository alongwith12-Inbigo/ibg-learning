import React, { useEffect, useState } from 'react';
import {
  READING_WORKSHEET_PRESETS,
  VOCATIONAL_PROJECT_PRESETS,
} from './data/sampleDocuments';
import {
  CommonLessonInput,
  DocumentType,
  LessonDocumentPayload,
  WorkspaceLayoutMode,
} from './types/document';
import { normalizeDocumentPayload } from './utils/documentAdapter';
import {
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
  const [layoutMode, setLayoutMode] = useState<WorkspaceLayoutMode>('split');

  useEffect(() => {
    saveDocumentToolState(toolId, {
      presetId,
      document: activeDocument,
    });
  }, [toolId, presetId, activeDocument]);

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
      presets={presets}
      activePresetId={presetId}
      layoutMode={layoutMode}
      onChangeLayoutMode={setLayoutMode}
      onChangeInput={handleChangeInput}
      onUpdateDocument={handleUpdateDocument}
      onSelectPreset={handleSelectPreset}
      onPrint={handlePrint}
    />
  );
};
