import React, { useMemo } from 'react';
import {
  CommonLessonInput,
  ProjectOutputTarget,
  ProjectSectionVisibility,
  VocationalProjectData,
} from '../../types/document';
import {
  buildVocationalProjectBlocks,
  buildVocationalStudentBriefBlocks,
  DocOrientation,
} from '../../utils/docBlocks';
import { PaginatedA4Document } from './PaginatedA4Document';

interface VocationalProjectPreviewProps {
  input: CommonLessonInput;
  data: VocationalProjectData;
  orientation: DocOrientation;
  outputTarget: ProjectOutputTarget;
  visibility: ProjectSectionVisibility;
  sessionLayoutOverride: 'auto' | 'table' | 'cards';
  onPageCountChange?: (count: number) => void;
}

export const VocationalProjectPreview: React.FC<VocationalProjectPreviewProps> = ({
  input,
  data,
  orientation,
  outputTarget,
  visibility,
  sessionLayoutOverride,
  onPageCountChange,
}) => {
  const effectiveSessionLayout =
    sessionLayoutOverride === 'auto'
      ? data.sessionsSection.preferredLayout
      : sessionLayoutOverride;

  const blocks = useMemo(() => {
    if (outputTarget === 'student_brief') {
      return buildVocationalStudentBriefBlocks(input, data, visibility);
    }
    return buildVocationalProjectBlocks(input, data, {
      sessionLayout: effectiveSessionLayout,
      visibility,
    });
  }, [input, data, outputTarget, visibility, effectiveSessionLayout]);

  return (
    <PaginatedA4Document
      blocks={blocks}
      orientation={orientation}
      footerLeft={`${input.schoolName || '인천비즈니스고등학교'} · ${
        outputTarget === 'student_brief'
          ? '학생용 실무 프로젝트 안내문'
          : '직업계고 실무 프로젝트 수업 설계서'
      }`}
      footerRight={`${input.department} · ${input.subject} · ${input.sessions}`}
      onPageCountChange={onPageCountChange}
    />
  );
};
