import React, { useState } from 'react';
import { CategoryBreakdownItem } from '../lib/financeMath';
import { formatCurrency, translateCategory } from '../lib/i18n';
import { CurrencyCode, LanguageCode } from '../types/finance';

interface DonutChartProps {
  items: CategoryBreakdownItem[];
  total: number;
  centerLabel: string;
  currency: CurrencyCode;
  language: LanguageCode;
  emptyText: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  items,
  total,
  centerLabel,
  currency,
  language,
  emptyText,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0 || total <= 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="w-36 h-36 rounded-full border-[14px] border-[#EEF4FF] flex flex-col items-center justify-center">
          <span className="text-sm font-bold text-[#172554] tabular-nums">
            {formatCurrency(0, currency, language, true)}
          </span>
          <span className="text-[11px] text-[#64748B] mt-0.5">{centerLabel}</span>
        </div>
        <p className="text-xs text-[#64748B] mt-4 max-w-[210px]">{emptyText}</p>
      </div>
    );
  }

  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Group after top 4 into Other if needed for clean display
  const displayItems =
    items.length > 5
      ? [
          ...items.slice(0, 4),
          {
            category: 'Other',
            amount: items.slice(4).reduce((s, i) => s + i.amount, 0),
            percentage: Math.max(
              1,
              100 - items.slice(0, 4).reduce((s, i) => s + i.percentage, 0)
            ),
            color: '#94A3B8',
          },
        ]
      : items;

  let cumulativeOffset = 0;
  const gapPx = displayItems.length > 1 ? 4 : 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-[176px] h-[176px] shrink-0 flex items-center justify-center">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          {displayItems.map((item, idx) => {
            const fraction = item.amount / total;
            const segLen = Math.max(2, fraction * circumference - gapPx);
            const dashArray = `${segLen} ${circumference - segLen}`;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += fraction * circumference;
            const isHovered = hoveredIdx === idx;

            return (
              <circle
                key={item.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
          <span className="text-[15px] font-bold text-[#14213D] tabular-nums leading-tight">
            {hoveredIdx !== null && displayItems[hoveredIdx]
              ? formatCurrency(displayItems[hoveredIdx].amount, currency, language, true)
              : formatCurrency(total, currency, language, true)}
          </span>
          <span className="text-[11px] font-medium text-[#64748B] mt-0.5 truncate max-w-[100px]">
            {hoveredIdx !== null && displayItems[hoveredIdx]
              ? translateCategory(displayItems[hoveredIdx].category, language)
              : centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5 min-w-0">
        {displayItems.map((item, idx) => (
          <div
            key={item.category}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`flex items-center justify-between gap-2 text-[13px] rounded-lg px-2 py-1 transition-colors cursor-default ${
              hoveredIdx === idx ? 'bg-[#EEF4FF]' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-[#172554] font-medium truncate">
                {translateCategory(item.category, language)}
              </span>
            </div>
            <span className="font-bold text-[#14213D] tabular-nums shrink-0">
              {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface RingGaugeProps {
  percentage: number;
  color?: string;
}

export const RingGauge: React.FC<RingGaugeProps> = ({ percentage, color = '#16A36A' }) => {
  const clamped = Math.min(100, Math.max(0, percentage));
  const size = 108;
  const stroke = 11;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative w-[104px] h-[104px] shrink-0 flex items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-xl font-extrabold text-[#14213D] tabular-nums font-display">
        {clamped}%
      </span>
    </div>
  );
};

interface WeeklyBarChartProps {
  values: number[];
  labels: string[];
  currency: CurrencyCode;
  language: LanguageCode;
}

export const WeeklyBarChart: React.FC<WeeklyBarChartProps> = ({
  values,
  labels,
  currency,
  language,
}) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxVal = Math.max(1, ...values);

  return (
    <div className="pt-2">
      <div className="grid grid-cols-4 gap-3 items-end h-[88px] border-b border-slate-100 pb-1">
        {values.map((val, i) => {
          const heightPct = val > 0 ? Math.max(14, Math.round((val / maxVal) * 100)) : 8;
          return (
            <div
              key={labels[i]}
              className="relative h-full flex items-end justify-center group"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {hovered === i && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#14213D] text-white text-[10px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap shadow-sm z-10 tabular-nums">
                  {formatCurrency(val, currency, language, true)}
                </div>
              )}
              <div
                className={`w-full max-w-[54px] rounded-t-lg transition-all duration-300 ${
                  val > 0
                    ? 'bg-gradient-to-t from-[#3B82F6] to-[#60A5FA] group-hover:from-[#2563EB] group-hover:to-[#3B82F6]'
                    : 'bg-[#EEF4FF]'
                }`}
                style={{ height: `${heightPct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-4 gap-3 mt-2">
        {labels.map((lbl) => (
          <div key={lbl} className="text-center text-[11px] font-medium text-[#64748B] truncate">
            {lbl}
          </div>
        ))}
      </div>
    </div>
  );
};

interface GroupedBarDatum {
  label: string;
  income: number;
  expense: number;
}

export const IncomeExpenseChart: React.FC<{
  data: GroupedBarDatum[];
  currency: CurrencyCode;
  language: LanguageCode;
  incomeLabel: string;
  expenseLabel: string;
}> = ({ data, currency, language, incomeLabel, expenseLabel }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxVal = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));

  return (
    <div>
      <div className="flex items-center gap-5 mb-4 text-xs font-medium text-[#64748B]">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#16A36A]" />
          <span>{incomeLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#EF4444]" />
          <span>{expenseLabel}</span>
        </div>
      </div>

      <div className="grid gap-3 items-end h-[210px] border-b border-slate-100 pb-2" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {data.map((d, idx) => {
          const incH = d.income > 0 ? Math.max(8, Math.round((d.income / maxVal) * 100)) : 3;
          const expH = d.expense > 0 ? Math.max(8, Math.round((d.expense / maxVal) * 100)) : 3;
          return (
            <div
              key={d.label}
              className="relative h-full flex items-end justify-center gap-1.5"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              {hovered === idx && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full bg-[#14213D] text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap z-20 tabular-nums">
                  <div className="font-semibold mb-0.5">{d.label}</div>
                  <div className="text-emerald-300">
                    +{formatCurrency(d.income, currency, language, true)}
                  </div>
                  <div className="text-rose-300">
                    -{formatCurrency(d.expense, currency, language, true)}
                  </div>
                </div>
              )}
              <div
                className="w-3.5 sm:w-5 rounded-t-md bg-gradient-to-t from-[#16A36A] to-[#4ADE80] transition-all duration-300"
                style={{ height: `${incH}%` }}
              />
              <div
                className="w-3.5 sm:w-5 rounded-t-md bg-gradient-to-t from-[#EF4444] to-[#FB7185] transition-all duration-300"
                style={{ height: `${expH}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 mt-2" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {data.map((d) => (
          <div key={d.label} className="text-center text-[11px] font-medium text-[#64748B] truncate">
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export const DailyTrendChart: React.FC<{
  data: Array<{ label: string; value: number }>;
  currency: CurrencyCode;
  language: LanguageCode;
  accentColor?: string;
}> = ({ data, currency, language, accentColor = '#2563EB' }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <div>
      <div
        className="grid gap-1.5 items-end h-[170px] border-b border-slate-100 pb-2"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
      >
        {data.map((d, idx) => {
          const h = d.value > 0 ? Math.max(10, Math.round((d.value / maxVal) * 100)) : 4;
          return (
            <div
              key={d.label + idx}
              className="relative h-full flex items-end justify-center"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              {hovered === idx && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full bg-[#14213D] text-white text-[11px] px-2 py-1 rounded-md shadow-md whitespace-nowrap z-20 tabular-nums">
                  {d.label}: {formatCurrency(d.value, currency, language, true)}
                </div>
              )}
              <div
                className="w-full max-w-[22px] rounded-t-md transition-all duration-200 cursor-pointer"
                style={{
                  height: `${h}%`,
                  backgroundColor: d.value > 0 ? accentColor : '#E2E8F0',
                  opacity: hovered === null || hovered === idx ? 1 : 0.65,
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        className="grid gap-1.5 mt-2"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
      >
        {data.map((d, idx) => (
          <div key={d.label + idx} className="text-center text-[10px] text-[#64748B] truncate">
            {idx % 2 === 0 || data.length <= 7 ? d.label : ''}
          </div>
        ))}
      </div>
    </div>
  );
};
