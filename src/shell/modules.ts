export type ToolModuleId = 'reading' | 'project' | 'queston' | 'webpage';

export type ToolIconKey = 'book' | 'briefcase' | 'compass' | 'globe';

export interface ToolModuleDefinition {
  id: ToolModuleId;
  order: number;
  toolNumberLabel: string;
  title: string;
  audienceLabel: string;
  description: string;
  highlights: [string, string, string];
  accentColor: string;
  accentSoftBg: string;
  routeHash: `#/${ToolModuleId}`;
  storageKey: `suup_studio:${ToolModuleId}:state:v2`;
  icon: ToolIconKey;
  status: 'active' | 'coming_soon';
}

export const TOOL_MODULES: ToolModuleDefinition[] = [
  {
    id: 'reading',
    order: 1,
    toolNumberLabel: '도구 1',
    title: '읽걷쓰AI 수업활동지',
    audienceLabel: '학생 배부용 · A4 인쇄',
    description:
      '학생이 자료를 읽고 질문에 답하며, AI 탐색과 사실 교차 검증을 거쳐 자신의 생각으로 정리하는 학생용 활동지를 설계합니다.',
    highlights: [
      '1~5단계 난이도 · 개별·모둠·토론형 맞춤 구성',
      '주제·단서 입력 후 AI 프롬프트 복사 및 JSON 붙여넣기',
      '차시별 분할 출력 및 A4 자동 조판·인쇄 지원',
    ],
    accentColor: '#1E3A5F',
    accentSoftBg: '#EEF3F8',
    routeHash: '#/reading',
    storageKey: 'suup_studio:reading:state:v2',
    icon: 'book',
    status: 'active',
  },
  {
    id: 'project',
    order: 2,
    toolNumberLabel: '도구 2',
    title: '직업계고 실무 프로젝트 설계서',
    audienceLabel: '교사용 설계서 · A4 인쇄',
    description:
      '학과와 직무 시나리오를 바탕으로 차시별 교수·학습 활동, 성취수준, 평가지표 및 4수준 루브릭까지 한 번에 설계합니다.',
    highlights: [
      '성취기준·기대 도달 수준·수행과제 연계 7대 설계 영역',
      '교사용 설계서와 학생용 프로젝트 안내문 전환 출력',
      '긴 차시표·루브릭 자동 페이지 분할 및 A4 가로·세로 인쇄',
    ],
    accentColor: '#7A4B12',
    accentSoftBg: '#F9F3EB',
    routeHash: '#/project',
    storageKey: 'suup_studio:project:state:v2',
    icon: 'briefcase',
    status: 'active',
  },
  {
    id: 'queston',
    order: 3,
    toolNumberLabel: '도구 3',
    title: 'QUEST ON 탐구 활동',
    audienceLabel: '학생용 디지털 활동 · HTML 파일',
    description:
      '학생이 태블릿이나 노트북에서 단계별 단서를 따라가며 탐구 과제를 해결하는 인터랙티브 HTML 활동 파일을 제작합니다.',
    highlights: [
      '인터넷 연결 없이 브라우저로 바로 여는 단일 HTML 파일',
      '단계별 미션 카드·힌트·자기 점검 인터랙션 설계',
      '학습 내용과 활동 기록을 깔끔하게 정리해 공유 가능',
    ],
    accentColor: '#176A72',
    accentSoftBg: '#EBF5F6',
    routeHash: '#/queston',
    storageKey: 'suup_studio:queston:state:v2',
    icon: 'compass',
    status: 'active',
  },
  {
    id: 'webpage',
    order: 4,
    toolNumberLabel: '도구 4',
    title: '학습자료 웹페이지 프롬프트',
    audienceLabel: '교사용 · 프롬프트 생성',
    description:
      '수업 도입 자료, 개념 카드, 시각적 안내 페이지를 AI로 바로 제작할 수 있는 교사용 웹페이지 생성 프롬프트를 구성합니다.',
    highlights: [
      '교과·대상 학생·수업 흐름에 맞춘 웹페이지 구조 프롬프트',
      '수업 중 화면 공유 및 학생 참고 링크용 학습자료 설계',
      '외부 AI 결과를 바로 검증·활용하기 좋은 표준 형식 안내',
    ],
    accentColor: '#5B3E8E',
    accentSoftBg: '#F3EFFA',
    routeHash: '#/webpage',
    storageKey: 'suup_studio:webpage:state:v2',
    icon: 'globe',
    status: 'active',
  },
];

export function getToolModuleById(id: ToolModuleId): ToolModuleDefinition {
  const found = TOOL_MODULES.find((m) => m.id === id);
  if (!found) {
    throw new Error(`Unknown tool module id: ${id}`);
  }
  return found;
}

export function getToolStorageKey(id: ToolModuleId): string {
  return getToolModuleById(id).storageKey;
}

export function parseToolIdFromHash(hash: string): ToolModuleId | null {
  const cleaned = hash.trim().replace(/^#\/?/, '').toLowerCase();
  if (!cleaned) return null;
  const matched = TOOL_MODULES.find((m) => m.id === cleaned);
  return matched ? matched.id : null;
}
