import React from 'react';
import { UsageScene, WebpageMaterialInput } from './types';

interface WebpageMaterialTabProps {
  material: WebpageMaterialInput;
  accentColor: string;
  onChangeMaterial: (updated: WebpageMaterialInput) => void;
}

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
  const patch = <K extends keyof WebpageMaterialInput>(
    key: K,
    value: WebpageMaterialInput[K]
  ) => {
    onChangeMaterial({ ...material, [key]: value });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">1. 학습자료 및 수업 정보</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          수업 조건과 원하는 웹페이지 형식을 고르면 오른쪽 프롬프트에 즉시 반영됩니다.
        </p>
      </div>

      {/* External AI Attachment Guidance */}
      <div
        className="p-3.5 rounded-lg border text-xs leading-relaxed space-y-1"
        style={{ borderColor: `${accentColor}33`, backgroundColor: '#F6F3FB' }}
      >
        <div className="font-semibold text-slate-900">
          학습지 파일은 외부 AI 대화창에서 함께 올리세요
        </div>
        <p className="text-slate-700">
          여기에서는 만들고 싶은 웹페이지의 구조·옵션·디자인만 선택해 프롬프트를 만든 뒤, Claude·Gemini·ChatGPT 대화창에 <strong>학습지 파일(PDF·한글·워드 등)과 프롬프트를 함께 넣어</strong> 실행합니다.
        </p>
      </div>

      {/* Material Title & Lesson Metadata */}
      <div className="space-y-4">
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

          <div>
            <label
              htmlFor="wp-attach-desc"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              학습지 참고 메모 <span className="text-slate-400 font-normal">(선택)</span>
            </label>
            <textarea
              id="wp-attach-desc"
              rows={3}
              value={material.attachmentDescription}
              onChange={(e) => patch('attachmentDescription', e.target.value)}
              placeholder="비워 두셔도 됩니다. 첨부할 학습지에서 특별히 강조할 쪽이나 표가 있다면 적어 주세요. (예: 2쪽의 핵심 개념 표를 중심으로 퀴즈를 만들어 주세요.)"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E] leading-relaxed"
            />
          </div>
        </fieldset>
      </div>
    </div>
  );
};
