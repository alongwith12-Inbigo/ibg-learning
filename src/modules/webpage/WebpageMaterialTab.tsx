import React, { useRef, useState } from 'react';
import { AlertCircle, FileUp, Info } from 'lucide-react';
import { readMaterialFile } from './fileReader';
import { DeliveryMode, UsageScene, WebpageMaterialInput } from './types';

interface WebpageMaterialTabProps {
  material: WebpageMaterialInput;
  accentColor: string;
  onChangeMaterial: (updated: WebpageMaterialInput) => void;
}

const DELIVERY_OPTIONS: { value: DeliveryMode; label: string; desc: string }[] = [
  {
    value: 'attach',
    label: 'AI에 학습지 파일 첨부 (권장)',
    desc: '프롬프트 복사 후 외부 AI에 PDF·한글·워드 파일을 함께 올릴 때',
  },
  {
    value: 'paste',
    label: '프롬프트에 텍스트 붙여넣기',
    desc: '글 내용을 프롬프트 안에 직접 넣어 한 번에 복사할 때',
  },
];

const USAGE_SCENE_OPTIONS: { value: UsageScene; label: string }[] = [
  { value: 'screen_share', label: '수업 중 화면 공유' },
  { value: 'individual', label: '학생 개별 학습' },
  { value: 'review_homework', label: '복습·과제' },
];

export const WebpageMaterialTab: React.FC<WebpageMaterialTabProps> = ({
  material,
  accentColor,
  onChangeMaterial,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileNotice, setFileNotice] = useState<{
    kind: 'error' | 'info';
    text: string;
  } | null>(null);

  const patch = <K extends keyof WebpageMaterialInput>(
    key: K,
    value: WebpageMaterialInput[K]
  ) => {
    onChangeMaterial({ ...material, [key]: value });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = await readMaterialFile(file);
    if (!result.ok || !result.content) {
      setFileNotice({
        kind: 'error',
        text: result.error || '파일을 불러오지 못했습니다.',
      });
      return;
    }

    onChangeMaterial({
      ...material,
      title: material.title.trim() ? material.title : result.title || material.title,
      content: result.content,
    });
    setFileNotice({
      kind: 'info',
      text: `"${file.name}" 파일에서 ${result.content.length.toLocaleString()}자를 불러왔습니다.`,
    });
  };

  const charCount = material.content.length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">1. 학습자료 및 수업 정보</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          웹페이지의 근거가 될 학습자료와 수업 조건을 입력하면 오른쪽 프롬프트에 즉시 반영됩니다.
        </p>
      </div>

      {/* Delivery Mode */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold" style={{ color: accentColor }}>
          자료 전달 방식
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DELIVERY_OPTIONS.map((opt) => {
            const active = material.deliveryMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setFileNotice(null);
                  patch('deliveryMode', opt.value);
                }}
                style={
                  active
                    ? { borderColor: accentColor, backgroundColor: '#F3EFFA' }
                    : undefined
                }
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div
                  className="text-xs font-bold"
                  style={active ? { color: accentColor } : undefined}
                >
                  {opt.label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Material Title */}
      <div className="space-y-3.5">
        <div>
          <label htmlFor="wp-title" className="block text-xs font-medium text-slate-700 mb-1">
            자료 이름
          </label>
          <input
            id="wp-title"
            type="text"
            value={material.title}
            onChange={(e) => patch('title', e.target.value)}
            placeholder="예: 상업경제 2단원 기업의 사회적 책임과 ESG"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E]"
          />
        </div>

        {material.deliveryMode === 'paste' ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="wp-content" className="text-xs font-medium text-slate-700">
                학습자료 내용 <span className="text-rose-600">*</span>
              </label>

              <div className="flex items-center gap-2.5">
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {charCount.toLocaleString()}자
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <FileUp className="w-3 h-3" aria-hidden="true" />
                  <span>파일 불러오기</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.html,.htm,.json,.pdf,.hwp,.hwpx,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              txt, md, csv, html(글자만 추출), json 파일(2MB 이하)을 불러올 수 있습니다. PDF·한글·워드는 위에서 &apos;AI에 파일로 첨부&apos;를 고르세요.
            </p>

            {fileNotice && (
              <div
                className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 leading-relaxed ${
                  fileNotice.kind === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{fileNotice.text}</span>
              </div>
            )}

            <textarea
              id="wp-content"
              rows={9}
              value={material.content}
              onChange={(e) => patch('content', e.target.value)}
              placeholder="웹페이지로 만들고 싶은 교과서 본문, 수업 유인물, 정리 노트를 그대로 붙여넣으세요."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E] leading-relaxed"
            />

            {charCount > 20000 && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  입력한 자료가 20,000자를 넘습니다. 분량이 너무 크면 AI 응답이 중간에 끊길 수 있으므로 <strong>단원별로 나눠 만들기를 권해요.</strong>
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-1">
              <div className="font-semibold text-slate-900">
                이 앱에는 파일을 올리지 않습니다.
              </div>
              <p>
                여기서는 만들고 싶은 웹페이지 형식·옵션·디자인만 선택해 프롬프트를 만든 뒤, Claude·Gemini·ChatGPT 대화창에 <strong>학습지 파일(PDF·한글·워드 등)과 프롬프트를 함께 넣어</strong> 실행하세요.
              </p>
            </div>

            <div>
              <label
                htmlFor="wp-attach-desc"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                첨부할 학습지 안내 메모 (선택)
              </label>
              <textarea
                id="wp-attach-desc"
                rows={4}
                value={material.attachmentDescription}
                onChange={(e) => patch('attachmentDescription', e.target.value)}
                placeholder="비워 두셔도 됩니다. 특별히 강조할 쪽이나 표가 있다면 적어 주세요. (예: 2쪽의 핵심 개념 표를 중심으로 퀴즈를 만들어 주세요.)"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E] leading-relaxed"
              />
            </div>
          </div>
        )}
      </div>

      {/* Lesson Metadata */}
      <fieldset className="space-y-3.5 pt-4 border-t border-slate-200">
        <legend className="text-xs font-semibold" style={{ color: accentColor }}>
          수업 정보
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="wp-subject" className="block text-xs font-medium text-slate-700 mb-1">
              과목
            </label>
            <input
              id="wp-subject"
              type="text"
              value={material.subject}
              onChange={(e) => patch('subject', e.target.value)}
              placeholder="예: 상업경제, 정보, 통합사회"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E]"
            />
          </div>

          <div>
            <label htmlFor="wp-target" className="block text-xs font-medium text-slate-700 mb-1">
              대상
            </label>
            <input
              id="wp-target"
              type="text"
              value={material.targetAudience}
              onChange={(e) => patch('targetAudience', e.target.value)}
              placeholder="예: 특성화고 1학년, 중학교 2학년"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="wp-unit" className="block text-xs font-medium text-slate-700 mb-1">
            단원·주제
          </label>
          <input
            id="wp-unit"
            type="text"
            value={material.unitTopic}
            onChange={(e) => patch('unitTopic', e.target.value)}
            placeholder="예: II. 마케팅 기초 - 시장 세분화와 표적 시장 선정"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E]"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">사용 장면</span>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {USAGE_SCENE_OPTIONS.map((opt) => {
              const active = material.usageScene === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => patch('usageScene', opt.value)}
                  style={active ? { color: accentColor } : undefined}
                  className={`py-2 px-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                    active
                      ? 'bg-white font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </fieldset>
    </div>
  );
};
