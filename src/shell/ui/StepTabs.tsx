import React from 'react';

export interface StepTabItem<T extends string> {
  id: T;
  label: string;
}

interface StepTabsProps<T extends string> {
  items: StepTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  accentColor?: string;
}

export function StepTabs<T extends string>({
  items,
  activeId,
  onChange,
  accentColor = '#1E3A5F',
}: StepTabsProps<T>) {
  return (
    <div
      className="grid gap-1 p-1 bg-white border border-slate-200 rounded-xl"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            style={isActive ? { backgroundColor: accentColor } : undefined}
            className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap truncate ${
              isActive
                ? 'text-white font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
