import React, { useMemo, useState } from 'react';
import { ArrowUpDown, BarChart3, ChevronDown, ChevronUp, ClipboardList } from 'lucide-react';
import { GroupData, LegendItem, MonthConfig } from '../types';
import {
  StudentAttendanceStats,
  computeGroupAttendanceSummary,
  resolveSymbolMap,
} from '../utils/attendanceStats';

type SortKey = 'index' | 'name' | 'absent' | 'rate';

interface MonthlySummaryPanelProps {
  group: GroupData;
  months: MonthConfig[];
  legendItems: LegendItem[];
  seasonYear: string;
  includeInPrint?: boolean;
  onToggleIncludeInPrint?: (val: boolean) => void;
  onFillSampleMarks?: () => void;
  isPrintClone?: boolean;
}

export function MonthlySummaryPanel({
  group,
  months,
  legendItems,
  seasonYear,
  includeInPrint = false,
  onToggleIncludeInPrint,
  onFillSampleMarks,
  isPrintClone = false,
}: MonthlySummaryPanelProps) {
  const [selectedMonthId, setSelectedMonthId] = useState<string>('all');
  const [onlyActiveRows, setOnlyActiveRows] = useState<boolean>(true);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [sortKey, setSortKey] = useState<SortKey>('index');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const symbols = useMemo(() => resolveSymbolMap(legendItems), [legendItems]);

  const summary = useMemo(
    () =>
      computeGroupAttendanceSummary(
        group,
        months,
        legendItems,
        isPrintClone ? 'all' : selectedMonthId
      ),
    [group, months, legendItems, selectedMonthId, isPrintClone]
  );

  const filteredRows = useMemo(() => {
    const base =
      isPrintClone
        ? summary.rows.filter((r) => r.name.trim() || r.recorded > 0)
        : onlyActiveRows
          ? summary.rows.filter((r) => r.name.trim() || r.recorded > 0)
          : summary.rows;

    const list = base.length > 0 ? [...base] : isPrintClone ? [] : summary.rows.slice(0, 10);

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'index') cmp = a.rowIndex - b.rowIndex;
      else if (sortKey === 'name') cmp = (a.name || '').localeCompare(b.name || '', 'ar');
      else if (sortKey === 'absent') cmp = a.absent - b.absent;
      else if (sortKey === 'rate') {
        const ra = a.participationRate ?? -1;
        const rb = b.participationRate ?? -1;
        cmp = ra - rb;
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [summary.rows, onlyActiveRows, sortKey, sortAsc, isPrintClone]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((prev) => !prev);
    else {
      setSortKey(key);
      setSortAsc(key === 'index' || key === 'name');
    }
  };

  const activeMonthLabel =
    selectedMonthId === 'all'
      ? 'جميع الأشهر'
      : months.find((m) => m.id === selectedMonthId)?.name || 'الشهر';

  /* ==================== PRINTABLE A4 PORTRAIT SUMMARY SHEET ==================== */
  if (isPrintClone) {
    return (
      <div
        className="sheet-portrait print-page-portrait bg-white text-slate-900 px-[12mm] py-[10mm] flex flex-col"
        dir="rtl"
      >
        <div className="flex items-center justify-between border-b-2 border-[#0b4da2] pb-3 mb-4">
          <div>
            <h1 className="font-display font-black text-[18pt] text-[#06316b] leading-tight">
              ملخص إحصائيات الحضور والغياب والمشاركة
            </h1>
            <p className="text-[10pt] font-bold text-slate-600 mt-1">
              {group.name.trim() ? `الفوج: ${group.name}` : 'الفوج الدراسي'}
              <span aria-hidden="true"> · </span>
              السنة الدراسية: <span className="tabular-nums" dir="ltr">{seasonYear}</span>
            </p>
          </div>
          <div className="text-left text-[9pt] text-slate-500 tabular-nums">
            <p>معدل المشاركة: <strong className="text-[#0b4da2]">{summary.averageParticipationRate !== null ? `${summary.averageParticipationRate}%` : '—'}</strong></p>
            <p>إجمالي الغيابات: <strong className="text-red-700">{summary.totalAbsent}</strong></p>
          </div>
        </div>

        {/* Monthly Totals Compact Bar */}
        <div className="grid grid-cols-9 gap-1 mb-4">
          {summary.monthTotals.map((mt) => (
            <div
              key={mt.monthId}
              className="border border-slate-200 rounded-md overflow-hidden text-center"
            >
              <div
                className={`${mt.headerColor === 'orange' ? 'grid-header-orange' : 'grid-header-blue'} text-white font-display font-bold text-[7.5pt] py-0.5`}
              >
                {mt.monthName}
              </div>
              <div className="py-1 text-[7.5pt] tabular-nums">
                <div className="font-bold text-[#0b4da2]">
                  {mt.participationRate !== null ? `${mt.participationRate}%` : '—'}
                </div>
                <div className="text-red-700 text-[6.5pt]">غ: {mt.absent}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Per-Student Print Grid (CSS Grid with solid crisp dividers) */}
        <div className="flex-1 overflow-hidden border-[0.65mm] border-[#0b4da2] rounded-md bg-white">
          <div
            className="grid w-full text-[8pt] tabular-nums"
            dir="rtl"
            style={{
              gridTemplateColumns:
                'minmax(0, 8fr) minmax(0, 34fr) minmax(0, 10fr) minmax(0, 10fr) minmax(0, 10fr) minmax(0, 8fr) minmax(0, 8fr) minmax(0, 12fr)',
              gap: '0.3mm',
              paddingBottom: '0.3mm',
              backgroundColor: '#64748b',
            }}
          >
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-1 text-center">الرقم</div>
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-2 text-right">الاسم واللقب</div>
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-1 text-center">حاضر ({symbols.present})</div>
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-1 text-center">غائب ({symbols.absent})</div>
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-1 text-center">لباس ({symbols.noKit})</div>
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-1 text-center">معفى ({symbols.exempt})</div>
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-1 text-center">إضافي ({symbols.bonus})</div>
            <div className="grid-header-navy text-white font-display font-bold py-1.5 px-1 text-center">المشاركة %</div>

            {filteredRows.length === 0 ? (
              <div
                className="bg-white text-center py-6 text-slate-400"
                style={{ gridColumn: '1 / -1' }}
              >
                لا توجد بيانات مسجلة لهذا الفوج بعد.
              </div>
            ) : (
              filteredRows.map((row, idx) => {
                const bg = idx % 2 === 1 ? 'bg-[#e8f4ff]' : 'bg-white';
                return (
                  <React.Fragment key={row.studentId}>
                    <div className={`${bg} py-1 px-1 text-center font-bold text-[#0b4da2]`}>
                      {String(row.rowIndex + 1).padStart(2, '0')}
                    </div>
                    <div className={`${bg} py-1 px-2 font-bold text-slate-900 truncate`}>
                      {row.name || '—'}
                    </div>
                    <div className={`${bg} py-1 px-1 text-center font-bold text-emerald-700`}>
                      {row.present}
                    </div>
                    <div className={`${bg} py-1 px-1 text-center font-bold text-red-700`}>
                      {row.absent}
                    </div>
                    <div className={`${bg} py-1 px-1 text-center font-bold text-orange-700`}>
                      {row.noKit}
                    </div>
                    <div className={`${bg} py-1 px-1 text-center font-bold text-purple-700`}>
                      {row.exempt}
                    </div>
                    <div className={`${bg} py-1 px-1 text-center font-bold text-blue-700`}>
                      {row.bonus}
                    </div>
                    <div className={`${bg} py-1 px-1 text-center font-extrabold text-[#0b4da2]`}>
                      {row.participationRate !== null ? `${row.participationRate}%` : '—'}
                    </div>
                  </React.Fragment>
                );
              })
            )}
          </div>
        </div>

        <p className="mt-2 text-[7.5pt] text-slate-500">
          نسبة المشاركة = الحاضر ÷ (الحاضر + الغائب + بدون لباس) × 100 · الحصص المعفاة لا تُحتسب ضمن الغياب.
        </p>
      </div>
    );
  }

  /* ==================== INTERACTIVE WORKSPACE PANEL ==================== */
  return (
    <section
      dir="rtl"
      className="no-print w-full max-w-[1120px] mx-auto mt-6 bg-white border border-slate-200 rounded-xl shadow-[0_6px_24px_rgba(15,23,42,0.06)] overflow-hidden"
      aria-label="ملخص إحصائيات الحضور والغياب"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <BarChart3 className="w-5 h-5 text-[#0b4da2] shrink-0" />
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-sm text-slate-900 truncate">
              ملخص الإحصائيات الشهرية للمشاركة والغياب
            </h2>
            <p className="text-[11px] text-slate-500 truncate tabular-nums">
              {group.name.trim() ? group.name : 'الفوج الحالي'}
              <span aria-hidden="true"> · </span>
              {activeMonthLabel}
              <span aria-hidden="true"> · </span>
              {summary.totalRecorded} علامة مسجّلة
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {onToggleIncludeInPrint && (
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={includeInPrint}
                onChange={(e) => onToggleIncludeInPrint(e.target.checked)}
                className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
              />
              <span>إرفاق بالطباعة</span>
            </label>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{collapsed ? 'إظهار' : 'إخفاء'}</span>
            {collapsed ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-5 space-y-5">
          {/* Top KPI Strip — clean unboxed figures separated by hairline borders */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200 border border-slate-200 rounded-lg bg-[#f9fbfd]">
            <StatCell
              label="إجمالي الغيابات"
              value={String(summary.totalAbsent)}
              sub={
                summary.studentsWithAbsences > 0
                  ? `${summary.studentsWithAbsences} تلميذ لديه غياب`
                  : 'لا توجد غيابات'
              }
              accentClass="text-red-700"
            />
            <StatCell
              label="معدل المشاركة"
              value={
                summary.averageParticipationRate !== null
                  ? `${summary.averageParticipationRate}%`
                  : '—'
              }
              sub={
                summary.averageParticipationRate !== null
                  ? 'نسبة الحضور الفعلي'
                  : 'لا توجد حصص مسجلة'
              }
              accentClass="text-[#0b4da2]"
            />
            <StatCell
              label={`حاضر (${symbols.present})`}
              value={String(summary.totalPresent)}
              sub="مشاركة مكتملة"
              accentClass="text-emerald-700"
            />
            <StatCell
              label={`بدون لباس (${symbols.noKit})`}
              value={String(summary.totalNoKit)}
              sub="تنبيه لباس رياضي"
              accentClass="text-orange-700"
            />
            <StatCell
              label={`معفى (${symbols.exempt})`}
              value={String(summary.totalExempt)}
              sub="بمبرر طبي/إداري"
              accentClass="text-purple-700"
            />
            <StatCell
              label={`علامة إضافية (${symbols.bonus})`}
              value={String(summary.totalBonus)}
              sub="تقدير ومبادرة"
              accentClass="text-sky-700"
            />
          </div>

          {/* Month Filter Segmented Control + Monthly Mini-Trend */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedMonthId('all')}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedMonthId === 'all'
                      ? 'bg-white text-[#0b4da2] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  كل الأشهر
                </button>
                {summary.monthTotals.map((mt) => {
                  const active = selectedMonthId === mt.monthId;
                  return (
                    <button
                      key={mt.monthId}
                      type="button"
                      onClick={() => setSelectedMonthId(mt.monthId)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-[#0b4da2] shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mt.monthName}
                      {mt.absent > 0 && (
                        <span className="mr-1 text-[10px] text-red-600 tabular-nums">
                          ({mt.absent})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={onlyActiveRows}
                  onChange={(e) => setOnlyActiveRows(e.target.checked)}
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
                <span>إظهار التلاميذ المسجلين فقط</span>
              </label>
            </div>

            {/* Compact Monthly Comparison Bars */}
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
              {summary.monthTotals.map((mt) => {
                const pct = mt.participationRate;
                const isSelected = selectedMonthId === mt.monthId;
                return (
                  <button
                    key={`bar-${mt.monthId}`}
                    type="button"
                    onClick={() =>
                      setSelectedMonthId(isSelected ? 'all' : mt.monthId)
                    }
                    className={`text-right p-2 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0b4da2] bg-sky-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                      <span className="text-slate-700 truncate">{mt.monthName}</span>
                      <span className="tabular-nums text-[#0b4da2]">
                        {pct !== null ? `${pct}%` : '—'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${pct ?? 0}%`,
                          backgroundColor:
                            pct === null
                              ? 'transparent'
                              : mt.headerColor === 'orange'
                                ? '#f57c00'
                                : '#1e88e5',
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 tabular-nums">
                      غياب: <strong className={mt.absent > 0 ? 'text-red-700' : 'text-slate-600'}>{mt.absent}</strong>
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Empty State Hint with Optional Demo Fill */}
          {summary.totalRecorded === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-sky-50/70 border border-sky-200 text-xs">
              <p className="text-slate-700 font-medium">
                انقر على خلايا الحصص في الجدول أعلاه لتسجيل الحضور والغياب، وستظهر الإحصائيات ونسب المشاركة هنا تلقائياً.
              </p>
              {onFillSampleMarks && (
                <button
                  type="button"
                  onClick={onFillSampleMarks}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b4da2] text-white font-bold hover:bg-[#083a7d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>تعبئة بيانات تجريبية للمعاينة</span>
                </button>
              )}
            </div>
          )}

          {/* Per-Student Breakdown Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto max-h-[340px] overflow-y-auto sidebar-scroll">
              <table className="w-full border-collapse text-xs tabular-nums" dir="rtl">
                <thead className="sticky top-0 z-10 bg-slate-100 border-b border-slate-200 text-slate-700">
                  <tr>
                    <SortableHeader
                      label="الرقم"
                      active={sortKey === 'index'}
                      onClick={() => handleSort('index')}
                      className="w-14 text-center"
                    />
                    <SortableHeader
                      label="الاسم واللقب"
                      active={sortKey === 'name'}
                      onClick={() => handleSort('name')}
                      className="text-right min-w-[160px]"
                    />
                    <th className="py-2.5 px-2 text-center font-bold text-emerald-800 whitespace-nowrap">
                      حاضر ({symbols.present})
                    </th>
                    <SortableHeader
                      label={`غائب (${symbols.absent})`}
                      active={sortKey === 'absent'}
                      onClick={() => handleSort('absent')}
                      className="text-center text-red-800"
                    />
                    <th className="py-2.5 px-2 text-center font-bold text-orange-800 whitespace-nowrap">
                      لباس ({symbols.noKit})
                    </th>
                    <th className="py-2.5 px-2 text-center font-bold text-purple-800 whitespace-nowrap">
                      معفى ({symbols.exempt})
                    </th>
                    <th className="py-2.5 px-2 text-center font-bold text-sky-800 whitespace-nowrap">
                      إضافي ({symbols.bonus})
                    </th>
                    <SortableHeader
                      label="نسبة المشاركة"
                      active={sortKey === 'rate'}
                      onClick={() => handleSort('rate')}
                      className="min-w-[160px] text-right"
                    />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.map((row) => (
                    <StudentStatRow key={row.studentId} row={row} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            طريقة الحساب: نسبة المشاركة = الحاضر ÷ (الحاضر + الغائب + بدون لباس) × 100 · الحصص المعفاة بمبرر طبي أو إداري لا تُنقص من نسبة مشاركة التلميذ.
          </p>
        </div>
      )}
    </section>
  );
}

function StatCell({
  label,
  value,
  sub,
  accentClass,
}: {
  label: string;
  value: string;
  sub: string;
  accentClass: string;
}) {
  return (
    <div className="px-3.5 py-3 text-right">
      <p className="text-[11px] font-bold text-slate-500 whitespace-nowrap">{label}</p>
      <p className={`font-display font-black text-xl leading-tight mt-0.5 tabular-nums ${accentClass}`}>
        {value}
      </p>
      <p className="text-[10px] text-slate-400 mt-0.5 truncate">{sub}</p>
    </div>
  );
}

function SortableHeader({
  label,
  active,
  onClick,
  className = '',
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <th className={`py-2.5 px-2 font-bold whitespace-nowrap ${className}`}>
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 cursor-pointer hover:text-[#0b4da2] transition-colors ${
          active ? 'text-[#0b4da2]' : ''
        }`}
      >
        <span>{label}</span>
        <ArrowUpDown className="w-3 h-3 opacity-60" />
      </button>
    </th>
  );
}

function StudentStatRow({ row }: { row: StudentAttendanceStats }) {
  const rate = row.participationRate;
  const barColor =
    rate === null
      ? 'bg-slate-200'
      : rate >= 85
        ? 'bg-emerald-600'
        : rate >= 65
          ? 'bg-amber-500'
          : 'bg-red-600';

  const rateTextColor =
    rate === null
      ? 'text-slate-400'
      : rate >= 85
        ? 'text-emerald-700'
        : rate >= 65
          ? 'text-amber-700'
          : 'text-red-700';

  const statusLabel =
    rate === null
      ? 'غير مسجل'
      : rate >= 85
        ? 'ممتاز'
        : rate >= 65
          ? 'متوسط'
          : 'يحتاج متابعة';

  return (
    <tr className="hover:bg-sky-50/40 transition-colors">
      <td className="py-2 px-2 text-center font-display font-extrabold text-[#0b4da2]">
        {String(row.rowIndex + 1).padStart(2, '0')}
      </td>
      <td className="py-2 px-2 font-bold text-slate-900 truncate max-w-[200px]">
        {row.name.trim() || <span className="text-slate-400 font-normal">تلميذ {row.rowIndex + 1}</span>}
      </td>
      <td className="py-2 px-2 text-center font-bold text-emerald-700">
        {row.present}
      </td>
      <td className={`py-2 px-2 text-center font-extrabold ${row.absent > 0 ? 'text-red-700' : 'text-slate-400'}`}>
        {row.absent}
      </td>
      <td className={`py-2 px-2 text-center font-bold ${row.noKit > 0 ? 'text-orange-700' : 'text-slate-400'}`}>
        {row.noKit}
      </td>
      <td className={`py-2 px-2 text-center font-bold ${row.exempt > 0 ? 'text-purple-700' : 'text-slate-400'}`}>
        {row.exempt}
      </td>
      <td className={`py-2 px-2 text-center font-bold ${row.bonus > 0 ? 'text-sky-700' : 'text-slate-400'}`}>
        {row.bonus}
      </td>
      <td className="py-2 px-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden min-w-[60px]">
            <div
              className={`h-full rounded-full transition-all duration-200 ${barColor}`}
              style={{ width: `${rate ?? 0}%` }}
            />
          </div>
          <span className={`font-display font-black w-10 text-left ${rateTextColor}`}>
            {rate !== null ? `${rate}%` : '—'}
          </span>
          <span className={`text-[10px] font-bold hidden sm:inline whitespace-nowrap ${rateTextColor}`}>
            {statusLabel}
          </span>
        </div>
      </td>
    </tr>
  );
}
