import { GroupData, LegendItem, MonthConfig } from '../types';

export interface SymbolMap {
  present: string;
  absent: string;
  noKit: string;
  exempt: string;
  bonus: string;
}

export interface StudentAttendanceStats {
  studentId: string;
  rowIndex: number;
  name: string;
  present: number;
  absent: number;
  noKit: number;
  exempt: number;
  bonus: number;
  recorded: number;
  eligible: number;
  participationRate: number | null;
  byMonth: Record<string, { present: number; absent: number; noKit: number; exempt: number; bonus: number }>;
}

export interface GroupAttendanceSummary {
  totalPresent: number;
  totalAbsent: number;
  totalNoKit: number;
  totalExempt: number;
  totalBonus: number;
  totalRecorded: number;
  averageParticipationRate: number | null;
  studentsWithMarks: number;
  studentsWithAbsences: number;
  monthTotals: Array<{
    monthId: string;
    monthName: string;
    headerColor: 'orange' | 'blue';
    present: number;
    absent: number;
    noKit: number;
    exempt: number;
    bonus: number;
    participationRate: number | null;
  }>;
  rows: StudentAttendanceStats[];
}

export function resolveSymbolMap(legendItems: LegendItem[]): SymbolMap {
  const findSymbol = (id: string, fallback: string) =>
    legendItems.find((item) => item.id === id)?.symbol?.trim() || fallback;

  return {
    present: findSymbol('present', 'ح'),
    absent: findSymbol('absent', 'غ'),
    noKit: findSymbol('no-kit', 'ل'),
    exempt: findSymbol('exempt', 'م'),
    bonus: findSymbol('bonus', '+'),
  };
}

export function computeGroupAttendanceSummary(
  group: GroupData,
  months: MonthConfig[],
  legendItems: LegendItem[],
  selectedMonthId: string = 'all'
): GroupAttendanceSummary {
  const symbols = resolveSymbolMap(legendItems);
  const targetMonths =
    selectedMonthId === 'all' ? months : months.filter((m) => m.id === selectedMonthId);

  const monthTotalsMap = new Map<
    string,
    { present: number; absent: number; noKit: number; exempt: number; bonus: number }
  >();
  for (const m of months) {
    monthTotalsMap.set(m.id, { present: 0, absent: 0, noKit: 0, exempt: 0, bonus: 0 });
  }

  let totalPresent = 0;
  let totalAbsent = 0;
  let totalNoKit = 0;
  let totalExempt = 0;
  let totalBonus = 0;
  let studentsWithMarks = 0;
  let studentsWithAbsences = 0;

  const rows: StudentAttendanceStats[] = [];
  const rowCount = Math.max(1, group.rowCount);

  for (let rIdx = 0; rIdx < rowCount; rIdx++) {
    const student = group.students[rIdx];
    const studentId = student?.id || `row-${rIdx}`;
    const name = student?.name || '';
    const marks = student?.marks || {};

    let present = 0;
    let absent = 0;
    let noKit = 0;
    let exempt = 0;
    let bonus = 0;
    const byMonth: StudentAttendanceStats['byMonth'] = {};

    // Always compute full per-month totals across all months for monthly trend strip
    for (const m of months) {
      const mStat = { present: 0, absent: 0, noKit: 0, exempt: 0, bonus: 0 };
      const count = Math.max(1, m.sessions);
      for (let s = 1; s <= count; s++) {
        const val = (marks[`${m.id}-${s}`] || '').trim();
        if (!val) continue;
        if (val === symbols.present) mStat.present += 1;
        else if (val === symbols.absent) mStat.absent += 1;
        else if (val === symbols.noKit) mStat.noKit += 1;
        else if (val === symbols.exempt) mStat.exempt += 1;
        else if (val === symbols.bonus) mStat.bonus += 1;
      }
      byMonth[m.id] = mStat;

      const globalMonth = monthTotalsMap.get(m.id)!;
      globalMonth.present += mStat.present;
      globalMonth.absent += mStat.absent;
      globalMonth.noKit += mStat.noKit;
      globalMonth.exempt += mStat.exempt;
      globalMonth.bonus += mStat.bonus;
    }

    // Aggregate selected filter range (either all months or single month)
    for (const tm of targetMonths) {
      const ms = byMonth[tm.id];
      if (!ms) continue;
      present += ms.present;
      absent += ms.absent;
      noKit += ms.noKit;
      exempt += ms.exempt;
      bonus += ms.bonus;
    }

    const eligible = present + absent + noKit;
    const recorded = eligible + exempt + bonus;
    const participationRate = eligible > 0 ? Math.round((present / eligible) * 100) : null;

    if (recorded > 0) studentsWithMarks += 1;
    if (absent > 0) studentsWithAbsences += 1;

    totalPresent += present;
    totalAbsent += absent;
    totalNoKit += noKit;
    totalExempt += exempt;
    totalBonus += bonus;

    rows.push({
      studentId,
      rowIndex: rIdx,
      name,
      present,
      absent,
      noKit,
      exempt,
      bonus,
      recorded,
      eligible,
      participationRate,
      byMonth,
    });
  }

  const totalEligible = totalPresent + totalAbsent + totalNoKit;
  const totalRecorded = totalEligible + totalExempt + totalBonus;
  const averageParticipationRate =
    totalEligible > 0 ? Math.round((totalPresent / totalEligible) * 100) : null;

  const monthTotals = months.map((m) => {
    const mt = monthTotalsMap.get(m.id)!;
    const elig = mt.present + mt.absent + mt.noKit;
    return {
      monthId: m.id,
      monthName: m.name,
      headerColor: m.headerColor,
      ...mt,
      participationRate: elig > 0 ? Math.round((mt.present / elig) * 100) : null,
    };
  });

  return {
    totalPresent,
    totalAbsent,
    totalNoKit,
    totalExempt,
    totalBonus,
    totalRecorded,
    averageParticipationRate,
    studentsWithMarks,
    studentsWithAbsences,
    monthTotals,
    rows,
  };
}
