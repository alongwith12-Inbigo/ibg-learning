import { useEffect, useState } from 'react';
import {
  AppStep,
  CommonLessonInput,
  DocumentType,
  LessonDocumentPayload,
  WorkspaceLayoutMode,
} from './types/document';
import {
  READING_WORKSHEET_PRESETS,
  SamplePreset,
  VOCATIONAL_PROJECT_PRESETS,
} from './data/sampleDocuments';
import { TopNavBar } from './components/TopNavBar';
import { TypeSelectionView } from './components/TypeSelectionView';
import { WorkspaceView } from './components/WorkspaceView';
import { normalizeDocumentPayload } from './utils/documentAdapter';

const STORAGE_KEY = 'suup_studio_saved_v1';

interface SavedWorkspaceState {
  selectedType: DocumentType;
  readingPresetId: string;
  projectPresetId: string;
  readingDoc: LessonDocumentPayload;
  projectDoc: LessonDocumentPayload;
}

function clonePayload(preset: SamplePreset): LessonDocumentPayload {
  return normalizeDocumentPayload(preset.payload, 'preset');
}

function loadSavedState(): SavedWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedWorkspaceState>;
    if (!parsed.readingDoc?.readingWorksheet || !parsed.projectDoc?.vocationalProject) {
      return null;
    }
    return {
      selectedType:
        parsed.selectedType === 'vocational_project' ? 'vocational_project' : 'reading_worksheet',
      readingPresetId: parsed.readingPresetId || READING_WORKSHEET_PRESETS[0].id,
      projectPresetId: parsed.projectPresetId || VOCATIONAL_PROJECT_PRESETS[0].id,
      readingDoc: normalizeDocumentPayload(parsed.readingDoc),
      projectDoc: normalizeDocumentPayload(parsed.projectDoc),
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [savedInitial] = useState<SavedWorkspaceState | null>(() => loadSavedState());

  const [currentStep, setCurrentStep] = useState<AppStep>('select');
  const [selectedType, setSelectedType] = useState<DocumentType>(
    savedInitial?.selectedType ?? 'reading_worksheet'
  );
  const [layoutMode, setLayoutMode] = useState<WorkspaceLayoutMode>('split');

  const [readingPresetId, setReadingPresetId] = useState<string>(
    savedInitial?.readingPresetId ?? READING_WORKSHEET_PRESETS[0].id
  );
  const [projectPresetId, setProjectPresetId] = useState<string>(
    savedInitial?.projectPresetId ?? VOCATIONAL_PROJECT_PRESETS[0].id
  );

  const [readingDoc, setReadingDoc] = useState<LessonDocumentPayload>(
    () => savedInitial?.readingDoc ?? clonePayload(READING_WORKSHEET_PRESETS[0])
  );
  const [projectDoc, setProjectDoc] = useState<LessonDocumentPayload>(
    () => savedInitial?.projectDoc ?? clonePayload(VOCATIONAL_PROJECT_PRESETS[0])
  );

  useEffect(() => {
    try {
      const stateToSave: SavedWorkspaceState = {
        selectedType,
        readingPresetId,
        projectPresetId,
        readingDoc,
        projectDoc,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota / private mode issues
    }
  }, [selectedType, readingPresetId, projectPresetId, readingDoc, projectDoc]);

  const activeDocument =
    selectedType === 'reading_worksheet' ? readingDoc : projectDoc;
  const activePresets =
    selectedType === 'reading_worksheet'
      ? READING_WORKSHEET_PRESETS
      : VOCATIONAL_PROJECT_PRESETS;
  const activePresetId =
    selectedType === 'reading_worksheet' ? readingPresetId : projectPresetId;

  const handleSelectTypeFromHome = (type: DocumentType) => {
    setSelectedType(type);
    setLayoutMode('split');
    setCurrentStep('workspace');
  };

  const handleNavigateStep = (step: AppStep, nextLayout?: WorkspaceLayoutMode) => {
    setCurrentStep(step);
    if (nextLayout) {
      setLayoutMode(nextLayout);
    }
  };

  const handleChangeDocumentType = (type: DocumentType) => {
    setSelectedType(type);
  };

  const handleChangeInput = (updatedInput: CommonLessonInput) => {
    if (selectedType === 'reading_worksheet') {
      setReadingDoc((prev) => ({
        ...prev,
        input: updatedInput,
      }));
    } else {
      setProjectDoc((prev) => ({
        ...prev,
        input: updatedInput,
      }));
    }
  };

  const handleUpdateDocument = (updatedDoc: LessonDocumentPayload) => {
    if (updatedDoc.documentType === 'reading_worksheet') {
      setReadingDoc(updatedDoc);
    } else {
      setProjectDoc(updatedDoc);
    }
  };

  const handleSelectPreset = (presetId: string) => {
    if (selectedType === 'reading_worksheet') {
      const found = READING_WORKSHEET_PRESETS.find((p) => p.id === presetId);
      if (found) {
        setReadingPresetId(found.id);
        setReadingDoc(clonePayload(found));
      }
    } else {
      const found = VOCATIONAL_PROJECT_PRESETS.find((p) => p.id === presetId);
      if (found) {
        setProjectPresetId(found.id);
        setProjectDoc(clonePayload(found));
      }
    }
  };

  const handlePrint = () => {
    if (currentStep !== 'workspace') {
      setCurrentStep('workspace');
      setLayoutMode('preview');
      setTimeout(() => {
        window.print();
      }, 150);
    } else {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col">
      <TopNavBar
        currentStep={currentStep}
        selectedType={selectedType}
        layoutMode={layoutMode}
        onNavigateStep={handleNavigateStep}
        onPrint={handlePrint}
      />

      <div className="flex-1">
        {currentStep === 'select' ? (
          <TypeSelectionView
            selectedType={selectedType}
            onSelectType={handleSelectTypeFromHome}
          />
        ) : (
          <WorkspaceView
            documentType={selectedType}
            activeDocument={activeDocument}
            presets={activePresets}
            activePresetId={activePresetId}
            layoutMode={layoutMode}
            onChangeLayoutMode={setLayoutMode}
            onChangeInput={handleChangeInput}
            onUpdateDocument={handleUpdateDocument}
            onSelectPreset={handleSelectPreset}
            onChangeDocumentType={handleChangeDocumentType}
            onPrint={handlePrint}
          />
        )}
      </div>
    </div>
  );
}
