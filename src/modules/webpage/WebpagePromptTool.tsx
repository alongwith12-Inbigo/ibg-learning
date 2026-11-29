import React, { useMemo, useState, useEffect } from 'react';
import { AlertCircle, Check, ClipboardCopy, Download, ExternalLink, Info } from 'lucide-react';
import { getToolModuleById } from '../../shell/modules';
import { buildWebpageGenerationPrompt } from './promptBuilder';
import {
  createDefaultWebpageState,
  loadWebpageState,
  saveWebpageState,
} from './storage';
import { WEBPAGE_TYPE_LABELS, WebpageToolState } from './types';
import { validateWebpageState } from './validation';
import { WebpageDesignTab } from './WebpageDesignTab';
import { WebpageMaterialTab } from './WebpageMaterialTab';
import { WebpageTypeTab } from './WebpageTypeTab';

interface WebpagePromptToolProps {
  onGoHome?: () => void;
}

const EXTERNAL_AI_LINKS = [
  { name: 'ChatGPT 열기', url: 'https://chatgpt.com/' },
  { name: 'Gemini 열기', url: 'https://gemini.google.com/' },
  { name: 'Claude 열기', url: 'https://claude.ai/' },
];

export const WebpagePromptTool: React.FC<WebpagePromptToolProps> = () => {
  const tool = getToolModuleById('webpage');
  const accentColor = tool.accentColor;

  const [state, setState] = useState<WebpageToolState>(() => loadWebpageState());
  const [copied, setCopied] = useState(false);
  const [copyBlockedNotice, setCopyBlockedNotice] = useState(false);

  // Persist exclusively to suup_studio:webpage:state:v2
  useEffect(() => {
    saveWebpageState(state);
  }, [state]);

  const promptText = useMemo(() => buildWebpageGenerationPrompt(state), [state]);
  const validation = useMemo(() => validateWebpageState(state), [state]);

  const handleCopyPrompt = async () => {
    setCopyBlockedNotice(false);
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyBlockedNotice(true);
    }
  };

  const handleOpenExternalAi = () => {
    setCopyBlockedNotice(false);
    try {
      void navigator.clipboard?.writeText(promptText).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    } catch {
      // Ignore clipboard rejection; link opens normally
    }
  };

  const handleDownloadTxt = () => {
    const safeName = (state.material.title.trim() || WEBPAGE_TYPE_LABELS[state.selectedType])
      .replace(/[\\/:*?"<>|]/g, '_')
      .slice(0, 48);
    const filename = `웹페이지_프롬프트_${safeName}.txt`;
    const blob = new Blob([promptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const promptCharCount = promptText.length;

  return (
    <main className="max-w-[1440px] mx-auto px-6 py-6">
      <div className="grid grid-cols-1 xl:grid-cols-[500px_minmax(0,1fr)] gap-6 items-start">
        {/* Left Pane (~500px): Unified Single-Page Settings */}
        <section className="space-y-4 w-full">
          <WebpageMaterialTab
            material={state.material}
            accentColor={accentColor}
            onChangeMaterial={(material) => setState((prev) => ({ ...prev, material }))}
          />

          <WebpageTypeTab
            selectedType={state.selectedType}
            typeOptions={state.typeOptions}
            accentColor={accentColor}
            onChangeType={(selectedType) => setState((prev) => ({ ...prev, selectedType }))}
            onChangeTypeOptions={(typeOptions) =>
              setState((prev) => ({ ...prev, typeOptions }))
            }
          />

          <WebpageDesignTab
            design={state.design}
            accentColor={accentColor}
            onChangeDesign={(design) => setState((prev) => ({ ...prev, design }))}
            onResetAll={() => {
              setState(createDefaultWebpageState());
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </section>

        {/* Right Pane (Sticky on Desktop): Completed Prompt & Usage Guide */}
        <section className="min-w-0 w-full space-y-4 xl:sticky xl:top-6">
          {/* Prompt Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900">완성 프롬프트</h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5 tabular-nums">
                  <span className="font-semibold" style={{ color: accentColor }}>
                    {WEBPAGE_TYPE_LABELS[state.selectedType]}
                  </span>
                  {state.material.title.trim() && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[260px] text-slate-600">
                        {state.material.title.trim()}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>프롬프트 {promptCharCount.toLocaleString()}자</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>텍스트로 저장</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  style={{ backgroundColor: accentColor }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>복사 완료!</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>프롬프트 복사</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <div className="text-[11px] font-medium text-slate-600">
                외부 생성형 AI 열기 (새 탭에서 열리며 프롬프트도 자동 복사됩니다)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {EXTERNAL_AI_LINKS.map((ai) => (
                  <a
                    key={ai.name}
                    href={ai.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleOpenExternalAi}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-colors whitespace-nowrap"
                  >
                    <span>{ai.name}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* Warnings & Tips */}
            {validation.warnings.length > 0 && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                {validation.warnings.map((w, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            {validation.tips.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                {validation.tips.map((t, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            )}

            {copyBlockedNotice && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  브라우저 보안 설정으로 자동 복사가 막혀 있습니다. 아래 프롬프트 칸을 한 번 눌러 전체 선택된 상태에서 <strong>Ctrl+C(또는 Mac Cmd+C)</strong>를 눌러 직접 복사해 주세요.
                </span>
              </div>
            )}

            {/* Read-only Full Prompt Box */}
            <textarea
              readOnly
              rows={20}
              value={promptText}
              onFocus={(e) => e.target.select()}
              onClick={(e) => e.currentTarget.select()}
              aria-label="완성된 웹페이지 생성 프롬프트"
              className="w-full p-3.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:border-[#5B3E8E]"
            />
          </div>

          {/* Usage Guide */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-900">이렇게 쓰세요</h3>
            <ol className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-decimal pl-5">
              <li>
                위 <strong>프롬프트 복사</strong> 버튼을 눌러 생성된 프롬프트를 복사합니다.
              </li>
              <li>
                Claude·Gemini·ChatGPT 대화창에 <strong>학습지 파일(PDF·한글·워드 등)</strong>을 첨부하고, 복사한 프롬프트를 함께 붙여넣어 실행합니다.
              </li>
              <li>
                AI가 만든 웹페이지를 미리 보기에서 바로 확인합니다. (Claude는 오른쪽 화면, Gemini·ChatGPT는 캔버스 기능 활용)
              </li>
              <li>
                코드를 복사해 메모장 등에 붙여넣은 뒤 파일 이름 끝을 <strong>.html</strong>로 저장해 더블클릭으로 실행합니다.
              </li>
            </ol>
            <div
              className="p-3 rounded-lg border text-xs font-medium text-slate-800 leading-relaxed"
              style={{ borderColor: `${accentColor}33`, backgroundColor: '#F6F3FB' }}
            >
              웹페이지가 만들어진 이후, 더 필요한 사항은 AI 대화창에 상세하게 요청해서 수정하세요. (예: &quot;글자를 더 크게 해 줘&quot;, &quot;3번 문항을 조금 더 쉽게 바꿔 줘&quot;)
            </div>
          </section>
        </section>
      </div>
    </main>
  );
};
