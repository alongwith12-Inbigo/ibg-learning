import React, { useMemo } from 'react';
import {
  CommonLessonInput,
  ReadingSectionVisibility,
  ReadingWorksheetData,
  SessionScope,
} from '../../types/document';
import { buildReadingWorksheetBlocks, DocOrientation } from '../../utils/docBlocks';
import { PaginatedA4Document } from './PaginatedA4Document';

interface ReadingWorksheetPreviewProps {
  input: CommonLessonInput;
  data: ReadingWorksheetData;
  orientation: DocOrientation;
  includeTeacherNotes: boolean;
  sessionScope: SessionScope;
  visibility: ReadingSectionVisibility;
  onPageCountChange?: (count: number) => void;
}

const SCOPE_FOOTER_LABEL: Record<SessionScope, string> = {
  all: '읽걷쓰AI 수업활동지',
  session1: '읽걷쓰AI 1차시 탐구 학습지',
  session2: '읽걷쓰AI 2차시 탐구 학습지',
  session3: '읽걷쓰AI 3차시 탐구 학습지',
  session4: '읽걷쓰AI 4차시 확장·발표 학습지',
};

export const ReadingWorksheetPreview: React.FC<ReadingWorksheetPreviewProps> = ({
  input,
  data,
  orientation,
  includeTeacherNotes,
  sessionScope,
  visibility,
  onPageCountChange,
}) => {
  const blocks = useMemo(
    () =>
      buildReadingWorksheetBlocks(input, data, {
        includeTeacherNotes,
        sessionScope,
        visibility,
      }),
    [input, data, includeTeacherNotes, sessionScope, visibility]
  );

  return (
    <PaginatedA4Document
      blocks={blocks}
      orientation={orientation}
      footerLeft={`${input.schoolName || '인천비즈니스고등학교'} · ${SCOPE_FOOTER_LABEL[sessionScope]}`}
      footerRight={`${input.department} · ${input.subject}`}
      onPageCountChange={onPageCountChange}
    />
  );
};
