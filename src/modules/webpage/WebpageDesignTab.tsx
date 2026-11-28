import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  DesignMood,
  ExtraElementId,
  FontSizeOption,
  TargetDevice,
  WebpageDesignOptions,
} from './types';

interface WebpageDesignTabProps {
  design: WebpageDesignOptions;
  accentColor: string;
  onChangeDesign: (updated: WebpageDesignOptions) => void;
  onResetAll: () => void;
}

const MOOD_OPTIONS: { value: DesignMood; label: string }[] = [
  { value: 'clean', label: '깔끔한' },
  { value: 'friendly', label: '친근한' },
  { value: 'calm_study', label: '차분한 학습' },
  { value: 'vivid_focus', label: '선명한 강조' },
];

const DEVICE_OPTIONS: { value: TargetDevice; label: string }[] = [
  { value: 'all', label: 'PC·태블릿·폰 모두' },
  { value: 'pc_board', label: 'PC·전자칠판 중심' },
  { value: 'mobile', label: '스마트폰 중심' },
];

const FONT_SIZE_OPTIONS: { value: FontSizeOption; label: string }[] = [
  { value: 'normal', label: '보통' },
  { value: 'large', label: '크게' },
];

const EXTRA_ELEMENT_OPTIONS: { value: ExtraElementId; label: string }[] = [
  { value: 'objectives_box', label: '학습 목표 상자' },
  { value: 'toc_nav', label: '목차·바로가기' },
  { value: 'progress_bar', label: '진도 표시' },
  { value: 'self_check', label: '마무리 자기 점검' },
  { value: 'save_progress', label: '진행 상황 저장' },
  { value: 'print_view', label: '인쇄용 화면' },
  { value: 'dark_mode', label: '어두운 화면 전환' },
];

export const WebpageDesignTab: React.FC<WebpageDesignTabProps> = ({
  design,
  accentColor,
  onChangeDesign,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleExtra = (id: ExtraElementId) => {
    const next = design.extraElements.includes(id)
      ? design.extraElements.filter((x) => x !== id)
      : [...design.extraElements, id];
    onChangeDesign({ ...design, extraElements: next });
  };

  const addCustomElement = () => {
    onChangeDesign({
      ...design,
      customElements: [
        ...design.customElements,
        { id: `custom-${Date.now()}-${design.customElements.length}`, text: '' },
      ],
    });
  };

  const updateCustomElement = (idx: number, text: string) => {
    const next = design.customElements.map((item, i) =>
      i === idx ? { ...item, text } : item
    );
    onChangeDesign({ ...design, customElements: next });
  };

  const removeCustomElement = (idx: number) => {
    onChangeDesign({
      ...design,
      customElements: design.customElements.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">3. 디자인 및 추가 요소</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          수업 환경에 맞는 화면 분위기와 추가 기능을 고르고, 원하는 요청을 직접 추가하세요.
        </p>
      </div>

      {/* Design Choices */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold" style={{ color: accentColor }}>
          화면 디자인
        </legend>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">분위기</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {MOOD_OPTIONS.map((opt) => {
              const active = design.mood === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeDesign({ ...design, mood: opt.value })}
                  style={active ? { color: accentColor } : undefined}
                  className={`py-2 px-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                    active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">주로 보는 화면</span>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {DEVICE_OPTIONS.map((opt) => {
              const active = design.targetDevice === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeDesign({ ...design, targetDevice: opt.value })}
                  style={active ? { color: accentColor } : undefined}
                  className={`py-2 px-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                    active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">글자 크기</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {FONT_SIZE_OPTIONS.map((opt) => {
                const active = design.fontSize === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeDesign({ ...design, fontSize: opt.value })}
                    style={active ? { color: accentColor } : undefined}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="wp-color" className="block text-xs font-medium text-slate-700 mb-1.5">
              색상 요청 (선택)
            </label>
            <input
              id="wp-color"
              type="text"
              value={design.colorRequest}
              onChange={(e) => onChangeDesign({ ...design, colorRequest: e.target.value })}
              placeholder="예: 남색과 연한 회색 중심"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E]"
            />
          </div>
        </div>
      </fieldset>

      {/* Extra Elements */}
      <fieldset className="space-y-2.5 pt-4 border-t border-slate-200">
        <legend className="text-xs font-semibold" style={{ color: accentColor }}>
          추가 요소 (여러 개 선택)
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {EXTRA_ELEMENT_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 cursor-pointer hover:border-slate-300"
            >
              <input
                type="checkbox"
                checked={design.extraElements.includes(opt.value)}
                onChange={() => toggleExtra(opt.value)}
                className="accent-[#5B3E8E]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Custom Elements */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold" style={{ color: accentColor }}>
            직접 추가하는 요소
          </h3>
          <button
            type="button"
            onClick={addCustomElement}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>요소 추가</span>
          </button>
        </div>

        {design.customElements.length === 0 ? (
          <p className="text-xs text-slate-500">
            필요한 기능이 더 있다면 &apos;요소 추가&apos;를 눌러 한 줄씩 적어 주세요. (예: 정답을 맞히면 축하 효과)
          </p>
        ) : (
          <div className="space-y-2">
            {design.customElements.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => updateCustomElement(idx, e.target.value)}
                  placeholder="예: 정답을 맞히면 축하 효과"
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E]"
                />
                <button
                  type="button"
                  onClick={() => removeCustomElement(idx)}
                  aria-label="추가 요소 삭제"
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div>
          <label htmlFor="wp-other" className="block text-xs font-medium text-slate-700 mb-1">
            그 밖의 요청 (선택)
          </label>
          <textarea
            id="wp-other"
            rows={2}
            value={design.otherRequests}
            onChange={(e) => onChangeDesign({ ...design, otherRequests: e.target.value })}
            placeholder="예: 학생이 읽기 쉽도록 한 문단에 3줄 이하로 나누고, 표 제목을 크게 넣어 주세요."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#5B3E8E] leading-relaxed"
          />
        </div>
      </section>

      {/* Bottom Reset Button */}
      <section className="pt-4 border-t border-slate-200 space-y-2.5">
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50/70 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>이 도구 입력 초기화</span>
        </button>

        {confirmReset && (
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2.5">
            <p className="font-medium leading-relaxed">
              학습자료, 유형별 옵션, 디자인 설정을 모두 처음 상태로 초기화할까요? 다른 도구의 데이터에는 영향을 주지 않습니다.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 rounded-md hover:bg-rose-700 cursor-pointer"
              >
                초기화 실행
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
