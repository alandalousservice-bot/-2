import React from 'react';
import {
  BookOpen,
  Eraser,
  FileText,
  Layers,
  Printer,
  Settings2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ANNUAL_PLANS, getAnnualPlanByLevelIndex } from '../data/annualPlans';
import { INITIAL_ACQUIS_DATA, isFifthYearGroup } from '../data/acquis5ap';
import { CURRICULUM_FIELDS } from '../data/continuousCurriculum';
import { isFirstYearGroup } from '../defaults';
import { PageRoleGuideCard } from './PageRoleGuideCard';
import {
  AcquisEvaluationData,
  AssessmentData,
  AssessmentDomain,
  AssessmentGridKind,
  AssessmentPageView,
  AssessmentPrintScope,
  ContinuousEvaluationSettings,
  CoverInfo,
  GroupData,
  PrintSettings,
} from '../types';

export type AssessmentSidebarTab = 'covers' | 'domains' | 'groups' | 'print';

interface AssessmentSidebarProps {
  cover: CoverInfo;
  groups: GroupData[];
  activeGroup: GroupData;
  setActiveGroupId: (id: string) => void;
  assessment: AssessmentData;
  activeDomain: AssessmentDomain;
  activePage: AssessmentPageView;
  setActivePage: (page: AssessmentPageView) => void;
  activeTab: AssessmentSidebarTab;
  setActiveTab: (tab: AssessmentSidebarTab) => void;
  printSettings: PrintSettings;
  onUpdateCover: (patch: Partial<CoverInfo>) => void;
  onUpdateAssessment: (patch: Partial<AssessmentData>) => void;
  onUpdateContinuous: (patch: Partial<ContinuousEvaluationSettings>) => void;
  onUpdateAssessmentPrint: (patch: Partial<AssessmentData['printSettings']>) => void;
  onUpdatePrintSettings: (patch: Partial<PrintSettings>) => void;
  onUpdateDomain: (domainId: string, patch: Partial<AssessmentDomain>) => void;
  onUpdateLevelCriterion: (
    levelIndex: number,
    domainId: string,
    critNum: number,
    patch: { name?: string; indicators?: string }
  ) => void;
  onUpdateLevelFinalCompetency: (
    levelIndex: number,
    domainId: string,
    value: string
  ) => void;
  onResetLevelOverrides: (levelIndex: number, domainId: string) => void;
  onUpdateAcquis: (patch: Partial<AcquisEvaluationData>) => void;
  onUpdateAcquisCriterion: (
    critNum: number,
    patch: { name?: string; indicators?: string[] }
  ) => void;
  onResetAcquis: () => void;
  onFillSampleMarks: (groupId: string, domainId: string, kind: AssessmentGridKind) => void;
  onClearMarks: (groupId: string, domainId: string, kind: AssessmentGridKind) => void;
  onFillSampleContinuous: (groupId: string) => void;
  onClearContinuous: (groupId: string) => void;
  onFillSampleAcquis: (groupId: string) => void;
  onClearAcquis: (groupId: string) => void;
  onTriggerPrint: (scope: AssessmentPrintScope) => void;
  onCloseMobile?: () => void;
}

export function AssessmentSidebar({
  cover,
  groups,
  activeGroup,
  setActiveGroupId,
  assessment,
  activeDomain,
  activePage,
  setActivePage,
  activeTab,
  setActiveTab,
  printSettings,
  onUpdateCover,
  onUpdateAssessment,
  onUpdateContinuous,
  onUpdateAssessmentPrint,
  onUpdatePrintSettings,
  onUpdateDomain,
  onUpdateLevelCriterion,
  onUpdateLevelFinalCompetency,
  onResetLevelOverrides,
  onUpdateAcquis,
  onUpdateAcquisCriterion,
  onResetAcquis,
  onFillSampleMarks,
  onClearMarks,
  onFillSampleContinuous,
  onClearContinuous,
  onFillSampleAcquis,
  onClearAcquis,
  onTriggerPrint,
  onCloseMobile,
}: AssessmentSidebarProps) {
  const currentKind: AssessmentGridKind =
    activePage === 'assess-summative' ? 'summative' : 'diagnostic';
  const isContinuousView = activePage === 'assess-continuous';
  const isAcquisView =
    activePage === 'assess-acquis-key' || activePage === 'assess-acquis-grid';
  const is1APObservation = isContinuousView && isFirstYearGroup(activeGroup.name);
  const activeFieldId = assessment.continuous?.activeFieldId ?? 0;
  const acquis = assessment.acquis || INITIAL_ACQUIS_DATA;
  const fifthYearGroups = groups.filter((g) => isFifthYearGroup(g.name));
  const acquisTargetGroupsCount = assessment.printSettings.printAllGroups
    ? fifthYearGroups.length > 0
      ? fifthYearGroups.length
      : 1
    : 1;
  const activeLevelIdx = assessment.keyLevelIndex ?? 0;
  const activePlan = getAnnualPlanByLevelIndex(activeLevelIdx);
  const activePlanDomainIdx =
    activeDomain.id === 'domain-2' ? 1 : activeDomain.id === 'domain-3' ? 2 : 0;
  const activePlanDomain = activePlan.domains[activePlanDomainIdx];
  const overrideKey = `${activeLevelIdx}__${activeDomain.id}`;
  const activeOverride = assessment.levelDomainOverrides?.[overrideKey];

  const keyPageCount = assessment.printSettings.includeKey
    ? assessment.printAllKeyLevels
      ? ANNUAL_PLANS.length
      : 1
    : 0;

  const totalFullPages =
    (assessment.printSettings.includeMainCover ? 1 : 0) +
    (assessment.printSettings.includeAnalyticCover ? 1 : 0) +
    keyPageCount +
    (assessment.printSettings.includeContinuousCover ? 1 : 0) +
    (assessment.printSettings.printAllGroups ? groups.length : 1) *
      ((assessment.printSettings.includeDiagnostic ? 1 : 0) +
        (assessment.printSettings.includeContinuous ? 1 : 0) +
        (assessment.printSettings.includeSummative ? 1 : 0)) +
    (assessment.printSettings.includeAcquisKey ? 1 : 0) +
    (assessment.printSettings.includeAcquisGrid ? acquisTargetGroupsCount : 0);

  return (
    <aside
      dir="rtl"
      className="flex flex-col h-full bg-white border-l border-slate-200 w-full select-none"
    >
      {onCloseMobile && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 lg:hidden">
          <span className="font-display font-bold text-slate-900">تعديل دفتر التقويم</span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            aria-label="إغلاق اللوحة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Segmented Tabs */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-slate-200 bg-slate-50/70 shrink-0">
        {(
          [
            { id: 'covers', label: 'الأغلفة', Icon: BookOpen },
            { id: 'domains', label: 'الميادين', Icon: Layers },
            { id: 'groups', label: 'الأفواج', Icon: Users },
            { id: 'print', label: 'الطباعة', Icon: Settings2 },
          ] as const
        ).map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white text-[#0b4da2] shadow-sm ring-1 ring-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-4 space-y-5">
        <PageRoleGuideCard pageKey={activePage} />
        {/* ==================== TAB 1: COVERS & TITLES ==================== */}
        {activeTab === 'covers' && (
          <>
            <section className="space-y-2">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                صفحات الأغلفة الموحدة
              </h2>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: 'assess-cover', label: 'الغلاف الرئيسي: دفتر التقويم والتقييم المستمر' },
                    { id: 'assess-analytic-cover', label: 'غلاف فاصل: الشبكة التحليلية للتقويم' },
                    { id: 'assess-continuous-cover', label: 'غلاف فاصل: دفتر المراقبة المستمرة' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePage(item.id)}
                    className={`w-full text-right px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      activePage === item.id
                        ? 'bg-sky-50 border-[#0b4da2]/60 text-[#0b4da2]'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                عناوين الغلاف الرئيسي
              </h2>
              <FieldInput
                label="السطر الأول"
                value={assessment.coverTitleLine1}
                onChange={(v) => onUpdateAssessment({ coverTitleLine1: v })}
              />
              <FieldInput
                label="السطر الثاني (برتقالي)"
                value={assessment.coverTitleLine2}
                onChange={(v) => onUpdateAssessment({ coverTitleLine2: v })}
              />
              <FieldInput
                label="السطر الثالث"
                value={assessment.coverTitleLine3}
                onChange={(v) => onUpdateAssessment({ coverTitleLine3: v })}
              />
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                البيانات المشتركة (المؤسسة والأستاذ)
              </h2>
              <FieldInput
                label="اسم المؤسسة"
                value={cover.schoolName}
                onChange={(v) => onUpdateCover({ schoolName: v })}
              />
              <FieldInput
                label="اسم الأستاذ"
                value={cover.teacherName}
                onChange={(v) => onUpdateCover({ teacherName: v })}
              />
              <FieldInput
                label="السنة الدراسية"
                value={cover.seasonYear}
                onChange={(v) => onUpdateCover({ seasonYear: v })}
                dir="ltr"
              />
            </section>

            <section className="space-y-2.5 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                تسمية شبكات التقويم
              </h2>
              <FieldInput
                label="عنوان التشخيصي"
                value={assessment.diagnosticTitle}
                onChange={(v) => onUpdateAssessment({ diagnosticTitle: v })}
              />
              <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer py-1">
                <span>اعتماد «التقييم المستمر» بدلاً من «التحصيلي»</span>
                <input
                  type="checkbox"
                  checked={assessment.useContinuousLabel}
                  onChange={(e) => onUpdateAssessment({ useContinuousLabel: e.target.checked })}
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer py-1">
                <span>إظهار عمود الكفاءة الختامية في التشخيصي</span>
                <input
                  type="checkbox"
                  checked={assessment.showMasteryInDiagnostic}
                  onChange={(e) => onUpdateAssessment({ showMasteryInDiagnostic: e.target.checked })}
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>
            </section>
          </>
        )}

        {/* ==================== TAB 2: ANNUAL PLANS, DOMAINS & CRITERIA ==================== */}
        {activeTab === 'domains' && isAcquisView && (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h2 className="font-display font-bold text-sm text-slate-900">
                  تقييم المكتسبات (السنة الخامسة)
                </h2>
                <button
                  type="button"
                  onClick={onResetAcquis}
                  className="text-[11px] font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                >
                  استعادة الرسمي
                </button>
              </div>
              <FieldInput
                label="عنوان المفتاح"
                value={acquis.keyTitle}
                onChange={(v) => onUpdateAcquis({ keyTitle: v })}
              />
              <FieldInput
                label="عنوان الشبكة"
                value={acquis.gridTitle}
                onChange={(v) => onUpdateAcquis({ gridTitle: v })}
              />
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  تخطيط صفحة الشبكة
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100">
                  {(
                    [
                      { id: 'landscape', label: 'A4 أفقي (297×210)' },
                      { id: 'portrait', label: 'A4 عمودي (210×297)' },
                    ] as const
                  ).map((opt) => {
                    const active = (acquis.gridLayout ?? 'landscape') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateAcquis({ gridLayout: opt.id })}
                        className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#0b4da2] shadow-sm'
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
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  الكفاءة الشاملة
                </label>
                <textarea
                  rows={2}
                  value={acquis.globalCompetency}
                  onChange={(e) => onUpdateAcquis({ globalCompetency: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0b4da2]"
                />
              </div>
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="font-display font-bold text-xs text-slate-700">
                المعايير والمؤشرات الخمسة (1 — 5)
              </h3>
              {acquis.criteria.map((crit) => (
                <div
                  key={crit.id}
                  className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-[#0b4da2] text-white text-[11px] font-display font-black flex items-center justify-center shrink-0 tabular-nums">
                      {crit.num}
                    </span>
                    <input
                      type="text"
                      value={crit.name}
                      onChange={(e) =>
                        onUpdateAcquisCriterion(crit.num, { name: e.target.value })
                      }
                      className="flex-1 min-w-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#0b4da2]"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={crit.indicators.join('\n')}
                    onChange={(e) =>
                      onUpdateAcquisCriterion(crit.num, {
                        indicators: e.target.value.split('\n'),
                      })
                    }
                    placeholder="اكتب كل مؤشر في سطر مستقل"
                    className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] text-slate-700 focus:outline-none focus:border-[#0b4da2] resize-none"
                  />
                </div>
              ))}
            </section>
          </>
        )}

        {activeTab === 'domains' && !isAcquisView && (
          <>
            <section className="space-y-2">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                المستوى الدراسي (المخططات السنوية الرسمية)
              </h2>
              <div className="grid grid-cols-5 gap-1">
                {ANNUAL_PLANS.map((lvl) => {
                  const selected = lvl.index === activeLevelIdx;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => onUpdateAssessment({ keyLevelIndex: lvl.index })}
                      className={`py-1.5 rounded-lg border text-[11px] font-display font-black transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#0b4da2] border-[#0b4da2] text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {lvl.shortName}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500">
                المستوى المحدد: <strong className="text-[#0b4da2]">{activePlan.name}</strong> — معايير ومؤشرات المخطط السنوي الرسمي مفعّلة تلقائياً.
              </p>
            </section>

            <section className="space-y-2 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                اختيار الميدان النشط
              </h2>
              <div className="space-y-1.5">
                {assessment.domains.map((dom, dIdx) => {
                  const selected = dom.id === activeDomain.id;
                  const pDom = activePlan.domains[dIdx];
                  return (
                    <button
                      key={dom.id}
                      type="button"
                      onClick={() => onUpdateAssessment({ activeDomainId: dom.id })}
                      className={`w-full flex items-center justify-between text-right px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-sky-50 border-[#0b4da2]/60 text-[#0b4da2]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{pDom?.title || dom.title}</span>
                      <span className="text-[10px] font-bold text-slate-500 shrink-0 mr-1 tabular-nums">
                        {pDom?.hours}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  تخصيص ({activePlan.shortName} · {activePlanDomain.shortTitle})
                </span>
                {activeOverride && (
                  <button
                    type="button"
                    onClick={() => onResetLevelOverrides(activeLevelIdx, activeDomain.id)}
                    className="text-[11px] font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                  >
                    استعادة الرسمي
                  </button>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  الكفاءة الختامية
                </label>
                <textarea
                  rows={2}
                  value={
                    activeOverride?.finalCompetency !== undefined
                      ? activeOverride.finalCompetency
                      : activePlanDomain.finalCompetency
                  }
                  onChange={(e) =>
                    onUpdateLevelFinalCompetency(
                      activeLevelIdx,
                      activeDomain.id,
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0b4da2]"
                />
              </div>

              <div className="space-y-3 pt-1">
                <h3 className="font-display font-bold text-xs text-slate-700">
                  معايير ومؤشرات الميدان (1 — 4)
                </h3>
                {activePlanDomain.criteria.map((crit) => {
                  const critOv = activeOverride?.criteria?.[crit.num];
                  const nameVal = critOv?.name !== undefined ? critOv.name : crit.name;
                  const indVal =
                    critOv?.indicators !== undefined ? critOv.indicators : crit.indicator;
                  return (
                    <div
                      key={crit.num}
                      className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-[#0b4da2] text-white text-[11px] font-display font-black flex items-center justify-center shrink-0 tabular-nums">
                          {crit.num}
                        </span>
                        <input
                          type="text"
                          value={nameVal}
                          onChange={(e) =>
                            onUpdateLevelCriterion(
                              activeLevelIdx,
                              activeDomain.id,
                              crit.num,
                              { name: e.target.value }
                            )
                          }
                          placeholder={`اسم المعيار ${crit.num}`}
                          className="flex-1 min-w-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#0b4da2]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={indVal}
                        onChange={(e) =>
                          onUpdateLevelCriterion(
                            activeLevelIdx,
                            activeDomain.id,
                            crit.num,
                            { indicators: e.target.value }
                          )
                        }
                        placeholder="مؤشرات المعيار"
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] text-slate-700 focus:outline-none focus:border-[#0b4da2] resize-none"
                      />
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => onUpdateDomain(activeDomain.id, { title: activePlanDomain.title })}
                className="hidden"
                aria-hidden="true"
              />
            </section>
          </>
        )}

        {/* ==================== TAB 3: GROUPS (SHARED 7 GROUPS) ==================== */}
        {activeTab === 'groups' && (
          <>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-slate-900">
                  الأفواج المشتركة ({groups.length})
                </h2>
                <span className="text-[11px] text-slate-500 font-bold tabular-nums">
                  {groups.reduce((s, g) => s + g.rowCount, 0)} تلميذ
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                تستخدم شبكات التقويم والتقييم المستمر نفس الأفواج وقوائم التلاميذ المسجلة في دفتر الغياب تلقائياً.
              </p>

              <div className="space-y-1.5">
                {groups.map((grp, idx) => {
                  const selected = grp.id === activeGroup.id;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => setActiveGroupId(grp.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-right transition-colors cursor-pointer ${
                        selected
                          ? 'bg-sky-50 border-[#0b4da2]/60 text-[#0b4da2]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="font-display font-bold text-xs truncate">
                        {grp.name.trim() || `فوج ${idx + 1}`}
                      </span>
                      <span className="text-[11px] text-slate-500 font-bold tabular-nums shrink-0 mr-2">
                        {grp.rowCount} سطر
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2.5 pt-3 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900">
                {isAcquisView
                  ? 'أدوات شبكة تقويم المكتسبات (س5)'
                  : is1APObservation
                    ? 'ميدان وأدوات شبكة الملاحظة (سنة أولى)'
                    : isContinuousView
                      ? 'ميدان وأدوات شبكة التقويم المستمر'
                      : 'أدوات سريعة للشبكة المعروضة'}
              </h2>
              {isContinuousView && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">
                    ميدان المنهاج الرسمي
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {CURRICULUM_FIELDS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onUpdateContinuous({ activeFieldId: f.id })}
                        className={`w-full text-right px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          activeFieldId === f.id
                            ? 'bg-sky-50 border-[#0b4da2]/60 text-[#0b4da2]'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    isAcquisView
                      ? onFillSampleAcquis(activeGroup.id)
                      : isContinuousView
                        ? onFillSampleContinuous(activeGroup.id)
                        : onFillSampleMarks(activeGroup.id, activeDomain.id, currentKind)
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-[#0b4da2] hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {isAcquisView
                      ? 'ملء تقديرات تجريبية لتقييم المكتسبات (س5)'
                      : is1APObservation
                        ? 'ملء ملاحظات تجريبية للمعاينة (سنة أولى)'
                        : isContinuousView
                          ? 'ملء نقاط تجريبية للمعاينة (/10)'
                          : 'ملء تقديرات تجريبية للمعاينة'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    isAcquisView
                      ? onClearAcquis(activeGroup.id)
                      : isContinuousView
                        ? onClearContinuous(activeGroup.id)
                        : onClearMarks(activeGroup.id, activeDomain.id, currentKind)
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>
                    {isAcquisView
                      ? 'مسح تقديرات تقييم المكتسبات للفوج'
                      : is1APObservation
                        ? 'مسح ملاحظات الفوج الحالي'
                        : isContinuousView
                          ? 'مسح نقاط الفوج الحالي'
                          : 'مسح تقديرات الفوج الحالي'}
                  </span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {isAcquisView
                  ? 'انقر مباشرة على أي خلية (أ · ب · ج · د) للمعايير الخمسة، وتُحسب علامة تملك الكفاءة الشاملة تلقائياً أو بالنقر عليها لتغييرها يدوياً.'
                  : is1APObservation
                    ? 'للسنة الأولى ابتدائي يُعتمد نظام شبكة الملاحظة الوصفية دون نقاط. انقر على أي خلية لتغيير التقدير (أ · ب · ج · د)، واكتب الملاحظة التربوية مباشرة في عمود الملاحظات.'
                    : isContinuousView
                      ? 'أدخل النقاط مباشرة في الخلايا (السلوكيات /04 والمعايير /06) ويُحسب المجموع والمعدل تلقائياً، أو استخدم زر «تعبئة» عند تمرير المؤشر فوق عنوان العمود.'
                      : 'انقر مباشرة على أي خلية (أ · ب · ج · د) داخل الشبكة لوضع علامة ✓ أو إلغائها.'}
              </p>
            </section>
          </>
        )}

        {/* ==================== TAB 4: PRINT ==================== */}
        {activeTab === 'print' && (
          <>
            <section className="space-y-2.5">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                نمط التصميم الموحد
              </h2>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => onUpdatePrintSettings({ themeStyle: 'photo-hybrid' })}
                  className={`py-1.5 px-2 text-[11px] font-bold rounded-md transition-colors cursor-pointer ${
                    printSettings.themeStyle === 'photo-hybrid'
                      ? 'bg-white text-[#0b4da2] shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  الرسوم الرياضية
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePrintSettings({ themeStyle: 'vector-clean' })}
                  className={`py-1.5 px-2 text-[11px] font-bold rounded-md transition-colors cursor-pointer ${
                    printSettings.themeStyle === 'vector-clean'
                      ? 'bg-white text-[#0b4da2] shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  فيكتور صافي
                </button>
              </div>
            </section>

            <section className="space-y-2 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                الصفحات المشمولة في الطباعة (A4 عمودي)
              </h2>
              {(
                [
                  { key: 'includeMainCover', label: 'الغلاف الرئيسي: دفتر التقويم والتقييم' },
                  { key: 'includeAnalyticCover', label: 'غلاف فاصل: الشبكة التحليلية' },
                  { key: 'includeKey', label: 'مفتاح الشبكة التحليلية (3 ميادين)' },
                  { key: 'includeDiagnostic', label: 'شبكة التقويم التشخيصي' },
                  { key: 'includeContinuousCover', label: 'غلاف فاصل: دفتر المراقبة المستمرة' },
                  { key: 'includeContinuous', label: 'شبكة التقويم المستمر (/10 الرسمية)' },
                  { key: 'includeSummative', label: 'شبكة التقويم التحصيلي (أ-ب-ج-د)' },
                  { key: 'includeAcquisKey', label: 'مفتاح شبكة تقويم المكتسبات (س5 · أفقي)' },
                  {
                    key: 'includeAcquisGrid',
                    label: `شبكة تقويم الكفاءة الشاملة (س5 · ${(acquis.gridLayout ?? 'landscape') === 'portrait' ? 'عمودي' : 'أفقي'})`,
                  },
                  { key: 'printAllGroups', label: `توليد بطاقة لكل فوج (${groups.length} أفواج)` },
                  { key: 'includeMarksInPrint', label: 'إظهار النقاط والتقديرات المعبأة' },
                ] as const
              ).map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center justify-between py-1 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(assessment.printSettings[key])}
                    onChange={(e) => onUpdateAssessmentPrint({ [key]: e.target.checked })}
                    className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                  />
                </label>
              ))}
              {assessment.printSettings.includeKey && (
                <label className="flex items-center justify-between py-1 text-xs font-bold text-[#0b4da2] cursor-pointer pr-2 border-r-2 border-sky-200">
                  <span>طباعة مفتاح الشبكة لجميع المستويات (س1–س5)</span>
                  <input
                    type="checkbox"
                    checked={Boolean(assessment.printAllKeyLevels)}
                    onChange={(e) =>
                      onUpdateAssessment({ printAllKeyLevels: e.target.checked })
                    }
                    className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                  />
                </label>
              )}

              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => onTriggerPrint('assess-full')}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة الدفتر الكامل ({totalFullPages} صفحات)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerPrint('assess-acquis-only')}
                  className="w-full py-2 px-2 rounded-lg border border-emerald-200 bg-emerald-50/80 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  طباعة ملف تقييم المكتسبات س5 (المفتاح + الشبكة)
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerPrint('assess-continuous-only')}
                  className="w-full py-2 px-2 rounded-lg border border-orange-200 bg-orange-50/80 text-xs font-bold text-[#c2410c] hover:bg-orange-100 cursor-pointer"
                >
                  طباعة شبكة التقويم المستمر ({groups.length} أفواج)
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onTriggerPrint('assess-diagnostic-only')}
                    className="py-2 px-2 rounded-lg border border-sky-200 bg-sky-50/70 text-[11px] font-bold text-[#0b4da2] hover:bg-sky-100 cursor-pointer"
                  >
                    التشخيصي ({groups.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerPrint('assess-summative-only')}
                    className="py-2 px-2 rounded-lg border border-sky-200 bg-sky-50/70 text-[11px] font-bold text-[#0b4da2] hover:bg-sky-100 cursor-pointer"
                  >
                    التحصيلي ({groups.length})
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onTriggerPrint('assess-current')}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>طباعة الصفحة المعروضة فقط</span>
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  dir,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  dir?: 'rtl' | 'ltr';
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-600 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        dir={dir}
        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b4da2] focus:ring-2 focus:ring-[#0b4da2]/15"
      />
    </div>
  );
}
