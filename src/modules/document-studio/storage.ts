import { READING_WORKSHEET_PRESETS, SamplePreset, VOCATIONAL_PROJECT_PRESETS } from './data/sampleDocuments';
import {
  DocumentPromptOptions,
  DocumentType,
  LessonDocumentPayload,
} from './types/document';
import { normalizeDocumentPayload } from './utils/documentAdapter';

export type DocumentToolId = 'reading' | 'project';

export const DEFAULT_DOCUMENT_PROMPT_OPTIONS: DocumentPromptOptions = {
  creationMode: 'collaborative',
  promptLevel: 'detailed',
  outputMode: 'studio_json',
};

export interface DocumentToolPersistedState {
  presetId: string;
  document: LessonDocumentPayload;
  promptOptions?: DocumentPromptOptions;
}

function normalizePromptOptions(raw?: Partial<DocumentPromptOptions>): DocumentPromptOptions {
  return {
    creationMode: raw?.creationMode === 'direct' ? 'direct' : 'collaborative',
    promptLevel: raw?.promptLevel === 'basic' ? 'basic' : 'detailed',
    outputMode: raw?.outputMode === 'direct_ai' ? 'direct_ai' : 'studio_json',
  };
}

const LEGACY_STORAGE_KEY = 'suup_studio_saved_v1';
const LEGACY_MIGRATED_MARKER = 'suup_studio:legacy_v1_migrated';

export function getDocumentToolStorageKey(toolId: DocumentToolId): string {
  return `suup_studio:${toolId}:state:v2`;
}

function getDefaultPreset(documentType: DocumentType): SamplePreset {
  return documentType === 'reading_worksheet'
    ? READING_WORKSHEET_PRESETS[0]
    : VOCATIONAL_PROJECT_PRESETS[0];
}

function createInitialPayload(documentType: DocumentType): DocumentToolPersistedState {
  const preset = getDefaultPreset(documentType);
  return {
    presetId: preset.id,
    document: normalizeDocumentPayload(preset.payload, 'preset'),
    promptOptions: { ...DEFAULT_DOCUMENT_PROMPT_OPTIONS },
  };
}

interface LegacySavedWorkspaceState {
  readingPresetId?: string;
  projectPresetId?: string;
  readingDoc?: LessonDocumentPayload;
  projectDoc?: LessonDocumentPayload;
}

/**
 * 예전 통합 저장 키(suup_studio_saved_v1)가 존재하면
 * 활동지는 suup_studio:reading:state:v2 로,
 * 설계서는 suup_studio:project:state:v2 로 각각 한 번만 분리 이전합니다.
 */
export function migrateLegacyWorkspaceOnce(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem(LEGACY_MIGRATED_MARKER)) return;

    const rawLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!rawLegacy) {
      window.localStorage.setItem(LEGACY_MIGRATED_MARKER, '1');
      return;
    }

    const parsed = JSON.parse(rawLegacy) as LegacySavedWorkspaceState;
    const readingKey = getDocumentToolStorageKey('reading');
    const projectKey = getDocumentToolStorageKey('project');

    if (
      parsed.readingDoc?.readingWorksheet &&
      !window.localStorage.getItem(readingKey)
    ) {
      const migratedReading: DocumentToolPersistedState = {
        presetId: parsed.readingPresetId || READING_WORKSHEET_PRESETS[0].id,
        document: normalizeDocumentPayload({
          ...parsed.readingDoc,
          documentType: 'reading_worksheet',
          vocationalProject: undefined,
        }),
      };
      window.localStorage.setItem(readingKey, JSON.stringify(migratedReading));
    }

    if (
      parsed.projectDoc?.vocationalProject &&
      !window.localStorage.getItem(projectKey)
    ) {
      const migratedProject: DocumentToolPersistedState = {
        presetId: parsed.projectPresetId || VOCATIONAL_PROJECT_PRESETS[0].id,
        document: normalizeDocumentPayload({
          ...parsed.projectDoc,
          documentType: 'vocational_project',
          readingWorksheet: undefined,
        }),
      };
      window.localStorage.setItem(projectKey, JSON.stringify(migratedProject));
    }

    window.localStorage.setItem(LEGACY_MIGRATED_MARKER, '1');
  } catch {
    // Ignore storage quota or malformed legacy JSON
  }
}

export function loadDocumentToolState(
  toolId: DocumentToolId,
  documentType: DocumentType
): DocumentToolPersistedState {
  if (typeof window === 'undefined') {
    return createInitialPayload(documentType);
  }

  migrateLegacyWorkspaceOnce();

  const storageKey = getDocumentToolStorageKey(toolId);
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return createInitialPayload(documentType);
    }

    const parsed = JSON.parse(raw) as Partial<DocumentToolPersistedState>;
    const doc = parsed.document;

    if (!doc) {
      return createInitialPayload(documentType);
    }

    if (documentType === 'reading_worksheet' && doc.readingWorksheet) {
      return {
        presetId: parsed.presetId || READING_WORKSHEET_PRESETS[0].id,
        document: normalizeDocumentPayload({
          ...doc,
          documentType: 'reading_worksheet',
          vocationalProject: undefined,
        }),
        promptOptions: normalizePromptOptions(parsed.promptOptions),
      };
    }

    if (documentType === 'vocational_project' && doc.vocationalProject) {
      return {
        presetId: parsed.presetId || VOCATIONAL_PROJECT_PRESETS[0].id,
        document: normalizeDocumentPayload({
          ...doc,
          documentType: 'vocational_project',
          readingWorksheet: undefined,
        }),
        promptOptions: normalizePromptOptions(parsed.promptOptions),
      };
    }
  } catch {
    // Fallback to initial preset on parse error
  }

  return createInitialPayload(documentType);
}

export function saveDocumentToolState(
  toolId: DocumentToolId,
  state: DocumentToolPersistedState
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getDocumentToolStorageKey(toolId), JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode issues
  }
}
