import { WebpageToolState } from './types';

export interface WebpageValidationSummary {
  warnings: string[];
  tips: string[];
  hasBlockingIssues: boolean;
}

export function validateWebpageState(state: WebpageToolState): WebpageValidationSummary {
  const warnings: string[] = [];
  const tips: string[] = [];

  if (state.material.deliveryMode === 'paste') {
    if (!state.material.content.trim()) {
      warnings.push(
        '학습자료 내용이 비어 있습니다. 학습자료를 붙여넣거나 "AI에 파일로 첨부" 방식을 선택해 주세요.'
      );
    } else if (state.material.content.length > 20000) {
      tips.push(
        '학습자료가 20,000자를 넘습니다. 단원별로 나눠 만들면 누락 없이 더 완성도 높은 결과를 얻을 수 있습니다.'
      );
    }
  } else {
    if (!state.material.attachmentDescription.trim()) {
      warnings.push(
        '첨부 파일 설명이 비어 있습니다. AI에게 어떤 파일을 함께 올릴지 간단히 안내해 주세요.'
      );
    }
  }

  if (state.selectedType === 'quiz' && state.typeOptions.quiz.questionTypes.length === 0) {
    warnings.push('문제 풀이 페이지의 문제 유형을 최소 1개 이상 선택해 주세요.');
  }

  if (state.selectedType === 'quiz' && state.typeOptions.quiz.questionCount > 30) {
    tips.push(
      '문항 수가 30개를 넘으면 AI 응답이 길어져 코드가 중간에 끊길 수 있습니다. 15~25문항씩 나누어 만드는 것을 권해요.'
    );
  }

  if (
    state.selectedType === 'interactive' &&
    state.typeOptions.interactive.activities.length === 0
  ) {
    warnings.push('인터랙티브 학습 활동을 최소 1개 이상 선택해 주세요.');
  }

  if (
    state.selectedType === 'interactive' &&
    state.typeOptions.interactive.activities.length >= 3
  ) {
    tips.push(
      '인터랙티브 활동은 1~2개만 선택하는 것을 권장합니다. 활동이 3개 이상이면 코드가 복잡해져 일부 기능이 빠질 수 있습니다.'
    );
  }

  return {
    warnings,
    tips,
    hasBlockingIssues: warnings.length > 0,
  };
}
