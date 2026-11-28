import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  DocumentType,
  LessonDocumentPayload,
  ReadingWorksheetData,
  VocationalProjectData,
} from '../types/document';

interface DocumentBodyEditorProps {
  documentType: DocumentType;
  activeDocument: LessonDocumentPayload;
  onUpdateDocument: (updated: LessonDocumentPayload) => void;
}

export const DocumentBodyEditor: React.FC<DocumentBodyEditorProps> = ({
  documentType,
  activeDocument,
  onUpdateDocument,
}) => {
  if (documentType === 'reading_worksheet' && activeDocument.readingWorksheet) {
    const rw = activeDocument.readingWorksheet;

    const patchReading = (nextRw: ReadingWorksheetData) => {
      onUpdateDocument({
        ...activeDocument,
        source: 'manual_edit',
        updatedAt: new Date().toISOString().slice(0, 10),
        readingWorksheet: nextRw,
      });
    };

    const materials = rw.readingSection.materials;
    const questions = rw.readingSection.questions;
    const aiSteps = rw.aiInquirySection.steps;
    const selfItems = rw.selfCheckSection.items;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">생성 본문 직접 수정</h2>
          <p className="text-xs text-slate-500 mt-1">
            AI가 생성했거나 불러온 읽기 자료·질문·성찰 문구를 한글 프로그램 없이 바로 다듬을 수 있습니다.
          </p>
        </div>

        {/* 1. 읽기 자료 수정 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#1E3A5F]">1. 읽기 자료 본문</h3>
            <button
              type="button"
              onClick={() =>
                patchReading({
                  ...rw,
                  readingSection: {
                    ...rw.readingSection,
                    materials: [
                      ...materials,
                      {
                        id: `mat-${Date.now()}`,
                        title: `[자료 ${materials.length + 1}] 새 읽기 자료`,
                        materialType: '사례 자료',
                        sourceNote: '교사 추가 자료',
                        isVirtualCase: true,
                        factCheckRequired: false,
                        paragraphs: ['새 읽기 자료 본문을 입력하세요.'],
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>자료 추가</span>
            </button>
          </div>

          <div className="space-y-3">
            {materials.map((mat, mIdx) => (
              <div key={mat.id} className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">자료 {mIdx + 1}</span>
                  {materials.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        patchReading({
                          ...rw,
                          readingSection: {
                            ...rw.readingSection,
                            materials: materials.filter((_, i) => i !== mIdx),
                          },
                        })
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="자료 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={mat.title}
                  onChange={(e) => {
                    const next = materials.map((item, i) =>
                      i === mIdx ? { ...item, title: e.target.value } : item
                    );
                    patchReading({
                      ...rw,
                      readingSection: { ...rw.readingSection, materials: next },
                    });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />

                <input
                  type="text"
                  value={mat.sourceNote}
                  onChange={(e) => {
                    const next = materials.map((item, i) =>
                      i === mIdx ? { ...item, sourceNote: e.target.value } : item
                    );
                    patchReading({
                      ...rw,
                      readingSection: { ...rw.readingSection, materials: next },
                    });
                  }}
                  placeholder="출처 또는 가상 사례 표기"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />

                <div>
                  <span className="block text-[11px] text-slate-500 mb-1">
                    본문 문단 (빈 줄 1개로 문단 구분)
                  </span>
                  <textarea
                    rows={5}
                    value={mat.paragraphs.join('\n\n')}
                    onChange={(e) => {
                      const paras = e.target.value
                        .split(/\n{2,}/)
                        .map((p) => p.trim())
                        .filter(Boolean);
                      const next = materials.map((item, i) =>
                        i === mIdx ? { ...item, paragraphs: paras.length ? paras : [''] } : item
                      );
                      patchReading({
                        ...rw,
                        readingSection: { ...rw.readingSection, materials: next },
                      });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. 탐색 질문 수정 */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#1E3A5F]">2. 탐색 질문지</h3>
            <button
              type="button"
              onClick={() =>
                patchReading({
                  ...rw,
                  readingSection: {
                    ...rw.readingSection,
                    questions: [
                      ...questions,
                      {
                        id: `q-${Date.now()}`,
                        number: questions.length + 1,
                        instruction: '자료를 읽고 핵심 근거를 정리하세요.',
                        promptQuestion: '새 탐색 질문을 입력하세요.',
                        spaceType: 'lines',
                        linesCount: 3,
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>질문 추가</span>
            </button>
          </div>

          <div className="space-y-3">
            {questions.map((q, qIdx) => (
              <div key={q.id} className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700">질문 {q.number}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        patchReading({
                          ...rw,
                          readingSection: {
                            ...rw.readingSection,
                            questions: questions
                              .filter((_, i) => i !== qIdx)
                              .map((item, idx) => ({ ...item, number: idx + 1 })),
                          },
                        })
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="질문 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <textarea
                  rows={2}
                  value={q.promptQuestion}
                  onChange={(e) => {
                    const next = questions.map((item, i) =>
                      i === qIdx ? { ...item, promptQuestion: e.target.value } : item
                    );
                    patchReading({
                      ...rw,
                      readingSection: { ...rw.readingSection, questions: next },
                    });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />

                <input
                  type="text"
                  value={q.instruction}
                  onChange={(e) => {
                    const next = questions.map((item, i) =>
                      i === qIdx ? { ...item, instruction: e.target.value } : item
                    );
                    patchReading({
                      ...rw,
                      readingSection: { ...rw.readingSection, questions: next },
                    });
                  }}
                  placeholder="활동 안내"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />

                <input
                  type="text"
                  value={q.scaffoldHint ?? ''}
                  onChange={(e) => {
                    const next = questions.map((item, i) =>
                      i === qIdx ? { ...item, scaffoldHint: e.target.value || undefined } : item
                    );
                    patchReading({
                      ...rw,
                      readingSection: { ...rw.readingSection, questions: next },
                    });
                  }}
                  placeholder="힌트 / 예시 문장 (선택)"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 3. AI 탐구·쓰기·성찰 수정 */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h3 className="text-xs font-semibold text-[#1E3A5F]">3. AI 탐구 예시 및 성찰 질문</h3>

          {aiSteps.map((step, sIdx) => (
            <div key={step.id} className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2">
              <div className="text-[11px] font-semibold text-slate-700">
                AI 단계 {step.stepNumber}. {step.stepTitle}
              </div>
              <textarea
                rows={2}
                value={step.instruction}
                onChange={(e) => {
                  const next = aiSteps.map((st, i) =>
                    i === sIdx ? { ...st, instruction: e.target.value } : st
                  );
                  patchReading({
                    ...rw,
                    aiInquirySection: { ...rw.aiInquirySection, steps: next },
                  });
                }}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
              />
              {step.promptExample !== undefined && (
                <textarea
                  rows={2}
                  value={step.promptExample}
                  onChange={(e) => {
                    const next = aiSteps.map((st, i) =>
                      i === sIdx ? { ...st, promptExample: e.target.value } : st
                    );
                    patchReading({
                      ...rw,
                      aiInquirySection: { ...rw.aiInquirySection, steps: next },
                    });
                  }}
                  placeholder="학생 참고용 AI 질문 예시"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
              )}
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              최종 성찰 질문
            </label>
            <textarea
              rows={2}
              value={rw.writingReflectionSection.reflectionPrompt}
              onChange={(e) =>
                patchReading({
                  ...rw,
                  writingReflectionSection: {
                    ...rw.writingReflectionSection,
                    reflectionPrompt: e.target.value,
                  },
                })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">자기 점검 항목</span>
            <div className="space-y-1.5">
              {selfItems.map((item, iIdx) => (
                <input
                  key={item.id}
                  type="text"
                  value={item.criterion}
                  onChange={(e) => {
                    const next = selfItems.map((it, i) =>
                      i === iIdx ? { ...it, criterion: e.target.value } : it
                    );
                    patchReading({
                      ...rw,
                      selfCheckSection: { ...rw.selfCheckSection, items: next },
                    });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (documentType === 'vocational_project' && activeDocument.vocationalProject) {
    const vp = activeDocument.vocationalProject;

    const patchProject = (nextVp: VocationalProjectData) => {
      onUpdateDocument({
        ...activeDocument,
        source: 'manual_edit',
        updatedAt: new Date().toISOString().slice(0, 10),
        vocationalProject: nextVp,
      });
    };

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">설계서 본문 직접 수정</h2>
          <p className="text-xs text-slate-500 mt-1">
            AI가 생성한 실무 시나리오, 차시별 교육 활동, 평가지표 및 루브릭을 바로 수정할 수 있습니다.
          </p>
        </div>

        {/* 1. 실무 시나리오 */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[#1E3A5F]">1. 실무 시나리오 및 학생 역할</h3>
          <input
            type="text"
            value={vp.scenarioSection.scenarioTitle}
            onChange={(e) =>
              patchProject({
                ...vp,
                scenarioSection: { ...vp.scenarioSection, scenarioTitle: e.target.value },
              })
            }
            className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
          />
          <textarea
            rows={3}
            value={vp.scenarioSection.practicalContext}
            onChange={(e) =>
              patchProject({
                ...vp,
                scenarioSection: { ...vp.scenarioSection, practicalContext: e.target.value },
              })
            }
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F] leading-relaxed"
          />
          <input
            type="text"
            value={vp.scenarioSection.studentRole}
            onChange={(e) =>
              patchProject({
                ...vp,
                scenarioSection: { ...vp.scenarioSection, studentRole: e.target.value },
              })
            }
            placeholder="학생 직무 역할"
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
          />
        </section>

        {/* 2. 차시별 활동 수정 */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#1E3A5F]">2. 차시별 교수·학습 활동</h3>
            <button
              type="button"
              onClick={() => {
                const nextNum = vp.sessionsSection.sessions.length + 1;
                const defaultDuration = vp.sessionsSection.sessions[0]?.duration || '1차시 수업시간';
                patchProject({
                  ...vp,
                  sessionsSection: {
                    ...vp.sessionsSection,
                    sessions: [
                      ...vp.sessionsSection.sessions,
                      {
                        id: `ses-${Date.now()}`,
                        sessionLabel: `${nextNum}차시`,
                        title: `${nextNum}차시 활동 주제`,
                        duration: defaultDuration,
                        learningContent: '주요 학습 내용',
                        studentActivities: ['[도입] 안내', '[전개] 실습', '[정리] 점검'],
                        teacherSupport: ['순회 지도 및 피드백'],
                        sessionOutput: '차시 산출물',
                      },
                    ],
                  },
                });
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>차시 추가</span>
            </button>
          </div>

          <div className="space-y-3">
            {vp.sessionsSection.sessions.map((ses, sIdx) => (
              <div key={ses.id} className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">{ses.sessionLabel}</span>
                  {vp.sessionsSection.sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        patchProject({
                          ...vp,
                          sessionsSection: {
                            ...vp.sessionsSection,
                            sessions: vp.sessionsSection.sessions.filter((_, i) => i !== sIdx),
                          },
                        })
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="차시 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={ses.title}
                  onChange={(e) => {
                    const next = vp.sessionsSection.sessions.map((item, i) =>
                      i === sIdx ? { ...item, title: e.target.value } : item
                    );
                    patchProject({
                      ...vp,
                      sessionsSection: { ...vp.sessionsSection, sessions: next },
                    });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />

                <div>
                  <span className="block text-[11px] text-slate-500 mb-1">
                    학생 활동 (한 줄에 한 항목씩 입력)
                  </span>
                  <textarea
                    rows={3}
                    value={ses.studentActivities.join('\n')}
                    onChange={(e) => {
                      const lines = e.target.value
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean);
                      const next = vp.sessionsSection.sessions.map((item, i) =>
                        i === sIdx ? { ...item, studentActivities: lines.length ? lines : [''] } : item
                      );
                      patchProject({
                        ...vp,
                        sessionsSection: { ...vp.sessionsSection, sessions: next },
                      });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                  />
                </div>

                <input
                  type="text"
                  value={ses.sessionOutput}
                  onChange={(e) => {
                    const next = vp.sessionsSection.sessions.map((item, i) =>
                      i === sIdx ? { ...item, sessionOutput: e.target.value } : item
                    );
                    patchProject({
                      ...vp,
                      sessionsSection: { ...vp.sessionsSection, sessions: next },
                    });
                  }}
                  placeholder="차시 산출물"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 3. 평가지표 및 루브릭 */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h3 className="text-xs font-semibold text-[#1E3A5F]">3. 주요 평가 요소 (루브릭 제목/비중)</h3>
          <div className="space-y-2">
            {vp.evaluationSection.rubric.map((row, rIdx) => (
              <div key={row.id} className="grid grid-cols-[1fr_84px] gap-2">
                <input
                  type="text"
                  value={row.criterion}
                  onChange={(e) => {
                    const next = vp.evaluationSection.rubric.map((r, i) =>
                      i === rIdx ? { ...r, criterion: e.target.value } : r
                    );
                    patchProject({
                      ...vp,
                      evaluationSection: { ...vp.evaluationSection, rubric: next },
                    });
                  }}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
                <input
                  type="text"
                  value={row.weight}
                  onChange={(e) => {
                    const next = vp.evaluationSection.rubric.map((r, i) =>
                      i === rIdx ? { ...r, weight: e.target.value } : r
                    );
                    patchProject({
                      ...vp,
                      evaluationSection: { ...vp.evaluationSection, rubric: next },
                    });
                  }}
                  className="px-2.5 py-1.5 text-xs text-center bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return null;
};
