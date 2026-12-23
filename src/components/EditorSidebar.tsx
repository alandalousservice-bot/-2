import React, { useRef, useState } from 'react';
import {
  Copy,
  Download,
  Eraser,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  ListChecks,
  Plus,
  Printer,
  RotateCcw,
  Settings2,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_LANDSCAPE_MONTHS,
  DEFAULT_LEGEND_ITEMS,
  DEFAULT_PORTRAIT_MONTHS,
  LEGEND_COLOR_STYLES,
  SAMPLE_STUDENT_NAMES,
} from '../defaults';
import { PageRoleGuideCard } from './PageRoleGuideCard';
import {
  CoverInfo,
  GridHeaderFooter,
  GridLayout,
  GroupData,
  LegendHeader,
  LegendItem,
  MonthConfig,
  NotebookData,
  PageView,
  PrintScope,
  PrintSettings,
} from '../types';

export type SidebarTab = 'info' | 'groups' | 'legend' | 'print';

interface EditorSidebarProps {
  data: NotebookData;
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  activeGroup: GroupData;
  setActiveGroupId: (id: string) => void;
  activeView: PageView;
  onUpdateCover: (patch: Partial<CoverInfo>) => void;
  onUpdateGridMeta: (patch: Partial<GridHeaderFooter>) => void;
  onUpdateLegendHeader: (patch: Partial<LegendHeader>) => void;
  onUpdateLegendItem: (id: string, patch: Partial<LegendItem>) => void;
  onResetLegend: () => void;
  onAddGroup: (layout: GridLayout) => void;
  onDuplicateGroup: (id: string) => void;
  onDeleteGroup: (id: string) => void;
  onUpdateGroup: (id: string, patch: Partial<GroupData>) => void;
  onBulkPasteNames: (groupId: string, text: string) => void;
  onImportGroupSpreadsheet?: (groupId: string, file: File) => Promise<void> | void;
  onImportBatchGroupsSpreadsheet?: (file: File) => Promise<void> | void;
  onSortGroupNames: (groupId: string) => void;
  onFillSampleNames: (groupId: string) => void;
  onClearGroupNames: (groupId: string) => void;
  onClearGroupMarks: (groupId: string) => void;
  onUpdateMonth: (layout: GridLayout, monthId: string, patch: Partial<MonthConfig>) => void;
  onResetMonths: (layout: GridLayout) => void;
  onUpdatePrintSettings: (patch: Partial<PrintSettings>) => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onResetAll: () => void;
  onTriggerPrint: (scope?: PrintScope) => void;
  onOpenTeacherSettings?: () => void;
  onCloseMobile?: () => void;
}

const COLOR_OPTIONS: { value: LegendItem['colorScheme']; label: string; dot: string }[] = [
  { value: 'green', label: 'أخضر', dot: '#16a34a' },
  { value: 'red', label: 'أحمر', dot: '#dc2626' },
  { value: 'orange', label: 'برتقالي', dot: '#ea580c' },
  { value: 'purple', label: 'بنفسجي', dot: '#7c3aed' },
  { value: 'blue', label: 'أزرق', dot: '#2563eb' },
  { value: 'teal', label: 'فيروزي', dot: '#0d9488' },
];

export function EditorSidebar({
  data,
  activeTab,
  setActiveTab,
  activeGroup,
  setActiveGroupId,
  activeView,
  onUpdateCover,
  onUpdateGridMeta,
  onUpdateLegendHeader,
  onUpdateLegendItem,
  onResetLegend,
  onAddGroup,
  onDuplicateGroup,
  onDeleteGroup,
  onUpdateGroup,
  onBulkPasteNames,
  onImportGroupSpreadsheet,
  onImportBatchGroupsSpreadsheet,
  onSortGroupNames,
  onFillSampleNames,
  onClearGroupNames,
  onClearGroupMarks,
  onUpdateMonth,
  onResetMonths,
  onUpdatePrintSettings,
  onExportJSON,
  onImportJSON,
  onResetAll,
  onTriggerPrint,
  onOpenTeacherSettings,
  onCloseMobile,
}: EditorSidebarProps) {
  const [bulkText, setBulkText] = useState('');
  const [showBulkBox, setShowBulkBox] = useState(false);
  const [showMonthsEditor, setShowMonthsEditor] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const batchGroupsFileRef = useRef<HTMLInputElement>(null);
  const groupStudentsFileRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2400);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify('الحد الأقصى لحجم الشعار هو 2 ميغابايت.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateCover({ customLogoUrl: reader.result });
        notify('تم تحديث الشعار بنجاح.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyBulkNames = () => {
    if (!bulkText.trim()) return;
    onBulkPasteNames(activeGroup.id, bulkText);
    setBulkText('');
    setShowBulkBox(false);
    notify('تم إدراج قائمة التلاميذ في الجدول.');
  };

  const activeMonths =
    activeView === 'portrait'
      ? data.portraitMonths
      : activeView === 'landscape'
        ? data.landscapeMonths
        : activeGroup.layout === 'portrait'
          ? data.portraitMonths
          : data.landscapeMonths;
  const activeMonthsLayout: GridLayout =
    activeView === 'portrait'
      ? 'portrait'
      : activeView === 'landscape'
        ? 'landscape'
        : activeGroup.layout;

  const totalSessions = activeMonths.reduce((acc, m) => acc + Math.max(1, m.sessions), 0);

  return (
    <aside
      dir="rtl"
      className="flex flex-col h-full bg-white border-l border-slate-200 w-full select-none"
    >
      {/* Mobile Close Header */}
      {onCloseMobile && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 lg:hidden">
          <span className="font-display font-bold text-slate-900">تعديل بيانات الدفتر</span>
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

      {/* Segmented Navigation Tabs */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-slate-200 bg-slate-50/70 shrink-0">
        {(
          [
            { id: 'info', label: 'البيانات', Icon: FileText },
            { id: 'groups', label: 'الأفواج', Icon: Users },
            { id: 'legend', label: 'الرموز', Icon: ListChecks },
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

      {/* Inline Feedback Banner */}
      {feedback && (
        <div className="px-4 py-2 bg-sky-50 border-b border-sky-200 text-xs font-bold text-[#0b4da2]">
          {feedback}
        </div>
      )}

      {/* Scrollable Editor Content */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-4 space-y-5">
        <PageRoleGuideCard pageKey={activeView} />
        {/* ================= TAB 1: INFO ================= */}
        {activeTab === 'info' && (
          <>
            {onOpenTeacherSettings && (
              <button
                type="button"
                onClick={onOpenTeacherSettings}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100/80 text-right transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="font-display font-bold text-xs text-[#0b4da2]">
                    بطاقة الإعدادات الشاملة للأستاذ
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                    املأ بيانات الأستاذ والمؤسسة لتحديث كل الدفاتر دفعة واحدة
                  </p>
                </div>
                <Settings2 className="w-4 h-4 text-[#0b4da2] shrink-0" />
              </button>
            )}

            <section className="space-y-3">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                البيانات الإدارية للغلاف
              </h2>

              <FieldInput
                label="الجمهورية"
                value={data.cover.republic}
                onChange={(v) => onUpdateCover({ republic: v })}
              />
              <FieldInput
                label="الوزارة"
                value={data.cover.ministry}
                onChange={(v) => onUpdateCover({ ministry: v })}
              />
              <FieldInput
                label="مديرية التربية"
                value={data.cover.directorate}
                onChange={(v) => onUpdateCover({ directorate: v })}
                placeholder="مثال: مديرية التربية لولاية سطيف"
              />

              {/* Custom School / Ministry Logo Upload */}
              <div className="pt-1">
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  شعار الغلاف
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-[#0b4da2]" />
                    <span>{data.cover.customLogoUrl ? 'تغيير الشعار' : 'رفع شعار خاص'}</span>
                  </button>
                  {data.cover.customLogoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateCover({ customLogoUrl: null });
                        notify('تمت استعادة شعار وزارة التربية.');
                      }}
                      className="py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      استعادة
                    </button>
                  )}
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                عنوان الدفتر والمادة
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <FieldInput
                  label="السطر الأول"
                  value={data.cover.titleLine1}
                  onChange={(v) => onUpdateCover({ titleLine1: v })}
                />
                <FieldInput
                  label="السطر الثاني"
                  value={data.cover.titleLine2}
                  onChange={(v) => onUpdateCover({ titleLine2: v })}
                />
              </div>
              <FieldInput
                label="المادة"
                value={data.cover.subject}
                onChange={(v) => onUpdateCover({ subject: v })}
              />
              <FieldInput
                label="الطور التعليمي"
                value={data.cover.stage}
                onChange={(v) => onUpdateCover({ stage: v })}
              />
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h2 className="font-display font-bold text-sm text-slate-900">
                  المؤسسة والأستاذ
                </h2>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.cover.leaveInfoBlank}
                    onChange={(e) => onUpdateCover({ leaveInfoBlank: e.target.checked })}
                    className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                  />
                  <span>تركها فارغة</span>
                </label>
              </div>
              <FieldInput
                label="اسم المؤسسة"
                value={data.cover.schoolName}
                onChange={(v) => onUpdateCover({ schoolName: v })}
                disabled={data.cover.leaveInfoBlank}
                placeholder="مثال: مدرسة مزيان عمار (بيضاء برج)"
              />
              <FieldInput
                label="اسم الأستاذ"
                value={data.cover.teacherName}
                onChange={(v) => onUpdateCover({ teacherName: v })}
                disabled={data.cover.leaveInfoBlank}
                placeholder="مثال: نابتي عبد المالك"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <FieldInput
                  label="عبارة الموسم"
                  value={data.cover.seasonLabel}
                  onChange={(v) => onUpdateCover({ seasonLabel: v })}
                />
                <FieldInput
                  label="السنة الدراسية"
                  value={data.cover.seasonYear}
                  onChange={(v) => onUpdateCover({ seasonYear: v })}
                  dir="ltr"
                  placeholder="2026 / 2027"
                />
              </div>
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                تذييل التوقيعات (الشبكات)
              </h2>
              <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer py-1">
                <span>إظهار خانات المدير والمفتش</span>
                <input
                  type="checkbox"
                  checked={data.gridMeta.showSignatures}
                  onChange={(e) => onUpdateGridMeta({ showSignatures: e.target.checked })}
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>
              {data.gridMeta.showSignatures && (
                <div className="grid grid-cols-2 gap-2.5">
                  <FieldInput
                    label="اسم المدير (اختياري)"
                    value={data.gridMeta.directorName}
                    onChange={(v) => onUpdateGridMeta({ directorName: v })}
                    placeholder="سطر منقط للكتابة"
                  />
                  <FieldInput
                    label="اسم المفتش (اختياري)"
                    value={data.gridMeta.inspectorName}
                    onChange={(v) => onUpdateGridMeta({ inspectorName: v })}
                    placeholder="سطر منقط للكتابة"
                  />
                </div>
              )}
              <FieldInput
                label="عنوان الشبكات"
                value={data.gridMeta.title}
                onChange={(v) => onUpdateGridMeta({ title: v })}
              />
              <FieldInput
                label="العنوان الفرعي للشبكات"
                value={data.gridMeta.subtitle}
                onChange={(v) => onUpdateGridMeta({ subtitle: v })}
              />
            </section>
          </>
        )}

        {/* ================= TAB 2: GROUPS & STUDENTS ================= */}
        {activeTab === 'groups' && (
          <>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-sm text-slate-900">
                  الأفواج الدراسية ({data.groups.length}
                  <span className="text-slate-500 font-medium text-xs tabular-nums">
                    {' · '}
                    {data.groups.reduce(
                      (sum, g) => sum + g.students.filter((s) => s.name.trim()).length,
                      0
                    )}{' '}
                    تلميذ
                  </span>
                  )
                </h2>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onImportBatchGroupsSpreadsheet && (
                    <>
                      <button
                        type="button"
                        onClick={() => batchGroupsFileRef.current?.click()}
                        className="flex items-center gap-1 py-1.5 px-2 rounded-lg border border-sky-200 bg-sky-50 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors cursor-pointer"
                        title="استيراد أفواج وقوائم تلاميذ من ملف Excel أو CSV"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Excel</span>
                      </button>
                      <input
                        ref={batchGroupsFileRef}
                        type="file"
                        accept=".xlsx,.xls,.ods,.csv,.tsv,.txt"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) {
                            void onImportBatchGroupsSpreadsheet(file);
                          }
                        }}
                        className="hidden"
                      />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onAddGroup(activeView === 'portrait' ? 'portrait' : 'landscape')}
                    className="flex items-center gap-1 py-1.5 px-2.5 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة فوج</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {data.groups.map((grp, idx) => {
                  const selected = grp.id === activeGroup.id;
                  const filledCount = grp.students.filter((s) => s.name.trim()).length;
                  return (
                    <div
                      key={grp.id}
                      onClick={() => setActiveGroupId(grp.id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-sky-50 border-[#0b4da2]/50 text-[#0b4da2]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold text-xs truncate">
                          {grp.name.trim() ? grp.name : `فوج رقم ${idx + 1} (غير مسمى)`}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {grp.layout === 'landscape' ? 'أفقي (حصتان)' : 'عمودي (حصة)'}
                          <span aria-hidden="true"> · </span>
                          {grp.rowCount} سطر
                          {filledCount > 0 ? ` · ${filledCount} اسم` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateGroup(grp.id);
                            notify('تم نسخ الفوج.');
                          }}
                          className="p-1.5 rounded-md text-slate-500 hover:text-[#0b4da2] hover:bg-white transition-colors"
                          title="نسخ الفوج"
                          aria-label="نسخ الفوج"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {data.groups.length > 1 && (
                          confirmDeleteId === grp.id ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteGroup(grp.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded bg-red-600 text-white text-[10px] font-bold"
                            >
                              تأكيد
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(grp.id);
                              }}
                              className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-white transition-colors"
                              title="حذف الفوج"
                              aria-label="حذف الفوج"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Active Group Config */}
            <section className="space-y-3 pt-3 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900">
                إعدادات الفوج المحدد
              </h2>

              <FieldInput
                label="اسم الفوج (اتركه فارغاً لسطر منقط)"
                value={activeGroup.name}
                onChange={(v) => onUpdateGroup(activeGroup.id, { name: v })}
                placeholder="مثال: السنة الخامسة — فوج 01"
              />

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  تخطيط الطباعة الافتراضي للفوج
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => onUpdateGroup(activeGroup.id, { layout: 'landscape' })}
                    className={`py-1.5 px-2 text-[11px] font-bold rounded-md transition-colors cursor-pointer leading-snug ${
                      activeGroup.layout === 'landscape'
                        ? 'bg-white text-[#0b4da2] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    أفقي (س 1 · 2 · 3)
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateGroup(activeGroup.id, { layout: 'portrait' })}
                    className={`py-1.5 px-2 text-[11px] font-bold rounded-md transition-colors cursor-pointer leading-snug ${
                      activeGroup.layout === 'portrait'
                        ? 'bg-white text-[#0b4da2] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    عمودي (س 4 · 5)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-slate-600">حجم الفوج (من 20 إلى 40 تلميذ)</label>
                  <span className="font-display font-black text-[#0b4da2] tabular-nums">
                    {activeGroup.rowCount} سطر
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {[20, 25, 30, 35, 40].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onUpdateGroup(activeGroup.id, { rowCount: preset })}
                      className={`py-1 rounded-md border text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                        activeGroup.rowCount === preset
                          ? 'bg-[#0b4da2] text-white border-[#0b4da2]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={20}
                  max={40}
                  step={1}
                  value={Math.min(40, Math.max(20, activeGroup.rowCount))}
                  onChange={(e) =>
                    onUpdateGroup(activeGroup.id, { rowCount: Number(e.target.value) })
                  }
                  className="w-full accent-[#0b4da2]"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                  <span>20</span>
                  <span>25</span>
                  <span>30</span>
                  <span>35</span>
                  <span>40</span>
                </div>
                {(() => {
                  const filled = activeGroup.students.filter((s) => s.name.trim()).length;
                  const target = Math.min(40, Math.max(20, filled));
                  if (filled > 0 && target !== activeGroup.rowCount) {
                    return (
                      <button
                        type="button"
                        onClick={() => onUpdateGroup(activeGroup.id, { rowCount: target })}
                        className="w-full py-1.5 px-2.5 rounded-lg bg-sky-50 border border-sky-200 text-[11px] font-bold text-[#0b4da2] hover:bg-sky-100 transition-colors cursor-pointer"
                      >
                        ضبط الأسطر تلقائياً على عدد الأسماء ({target} سطر)
                      </button>
                    );
                  }
                  return null;
                })()}
              </div>

              {/* Bulk Paste / Import Student Names */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">قائمة أسماء التلاميذ</span>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {onImportGroupSpreadsheet && (
                      <>
                        <button
                          type="button"
                          onClick={() => groupStudentsFileRef.current?.click()}
                          className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>ملف Excel / CSV</span>
                        </button>
                        <input
                          ref={groupStudentsFileRef}
                          type="file"
                          accept=".xlsx,.xls,.ods,.csv,.tsv,.txt"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (file) {
                              void onImportGroupSpreadsheet(activeGroup.id, file);
                            }
                          }}
                          className="hidden"
                        />
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowBulkBox((v) => !v)}
                      className="text-xs font-bold text-[#0b4da2] hover:underline cursor-pointer"
                    >
                      {showBulkBox ? 'إخفاء اللصق' : 'لصق قائمة'}
                    </button>
                  </div>
                </div>

                {showBulkBox && (
                  <div className="space-y-2">
                    <textarea
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      rows={6}
                      placeholder="الصق أسماء التلاميذ من Excel أو Word (يدعم تلقائياً: اللقب، الاسم، وتاريخ الميلاد)..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:border-[#0b4da2] focus:ring-2 focus:ring-[#0b4da2]/15 resize-y"
                    />
                    <button
                      type="button"
                      onClick={handleApplyBulkNames}
                      className="w-full py-2 px-3 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
                    >
                      إدراج الأسماء في الجدول
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onFillSampleNames(activeGroup.id);
                      notify(`تم إدراج ${SAMPLE_STUDENT_NAMES.length} اسماً تجريبياً.`);
                    }}
                    className="py-2 px-2.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    إدراج أسماء تجريبية
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSortGroupNames(activeGroup.id);
                      notify('تم ترتيب الأسماء أبجدياً.');
                    }}
                    className="py-2 px-2.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    ترتيب أبجدي
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearGroupNames(activeGroup.id);
                      notify('تم تفريغ الأسماء لطباعة جدول فارغ.');
                    }}
                    className="py-2 px-2.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    مسح الأسماء
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearGroupMarks(activeGroup.id);
                      notify('تم مسح جميع علامات الحضور.');
                    }}
                    className="flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>مسح العلامات</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  يمكنك أيضاً النقر مباشرة على أي اسم أو خلية داخل المعاينة للتعديل الفوري.
                </p>
              </div>
            </section>

            {/* Customize Months & Sessions */}
            <section className="space-y-2.5 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-slate-900">
                  الأشهر والحصص ({totalSessions} حصة)
                </h2>
                <button
                  type="button"
                  onClick={() => setShowMonthsEditor((v) => !v)}
                  className="text-xs font-bold text-[#0b4da2] hover:underline cursor-pointer"
                >
                  {showMonthsEditor ? 'إخفاء' : 'تعديل'}
                </button>
              </div>
              {showMonthsEditor && (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-500">
                    الشبكة المعدّلة حالياً:{' '}
                    <strong className="text-slate-800">
                      {activeMonthsLayout === 'landscape' ? 'الأفقية (حصتان)' : 'العمودية (حصة)'}
                    </strong>
                  </p>
                  {activeMonths.map((month) => (
                    <div
                      key={month.id}
                      className="flex items-center gap-2 py-1 border-b border-slate-100 last:border-none"
                    >
                      <input
                        type="text"
                        value={month.name}
                        onChange={(e) =>
                          onUpdateMonth(activeMonthsLayout, month.id, { name: e.target.value })
                        }
                        className="flex-1 min-w-0 rounded-md border border-slate-200 px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0b4da2]"
                      />
                      <select
                        value={month.sessions}
                        onChange={(e) =>
                          onUpdateMonth(activeMonthsLayout, month.id, {
                            sessions: Number(e.target.value),
                          })
                        }
                        className="w-16 rounded-md border border-slate-200 px-1.5 py-1 text-xs font-bold text-slate-800 tabular-nums focus:outline-none focus:border-[#0b4da2]"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMonth(activeMonthsLayout, month.id, {
                            headerColor: month.headerColor === 'orange' ? 'blue' : 'orange',
                          })
                        }
                        className="w-6 h-6 rounded-md shrink-0 cursor-pointer border border-white shadow-sm"
                        style={{
                          backgroundColor: month.headerColor === 'orange' ? '#f57c00' : '#1e88e5',
                        }}
                        title="تبديل اللون (أزرق / برتقالي)"
                        aria-label="تبديل لون الشهر"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onResetMonths(activeMonthsLayout);
                      notify('تمت استعادة التقويم الشهري الافتراضي.');
                    }}
                    className="w-full py-1.5 text-xs font-bold text-slate-600 hover:text-[#0b4da2] transition-colors cursor-pointer"
                  >
                    استعادة الأشهر الافتراضية (
                    {activeMonthsLayout === 'landscape'
                      ? DEFAULT_LANDSCAPE_MONTHS.reduce((s, m) => s + m.sessions, 0)
                      : DEFAULT_PORTRAIT_MONTHS.reduce((s, m) => s + m.sessions, 0)}{' '}
                    حصة)
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* ================= TAB 3: LEGEND ================= */}
        {activeTab === 'legend' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900">
                تخصيص مفتاح الرموز
              </h2>
              <button
                type="button"
                onClick={() => {
                  onResetLegend();
                  notify('تمت استعادة الرموز الافتراضية.');
                }}
                className="flex items-center gap-1 text-xs font-bold text-[#0b4da2] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>استعادة</span>
              </button>
            </div>

            <FieldInput
              label="عنوان الصفحة"
              value={data.legendHeader.title}
              onChange={(v) => onUpdateLegendHeader({ title: v })}
            />
            <FieldInput
              label="العنوان الفرعي"
              value={data.legendHeader.subtitle}
              onChange={(v) => onUpdateLegendHeader({ subtitle: v })}
            />

            <div className="space-y-4 pt-2 border-t border-slate-100">
              {data.legendItems.map((item) => {
                const style = LEGEND_COLOR_STYLES[item.colorScheme] || LEGEND_COLOR_STYLES.blue;
                return (
                  <div key={item.id} className="space-y-2 pb-3 border-b border-slate-100 last:border-none">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-display font-black text-lg shrink-0"
                        style={{ background: style.tileGradient }}
                      >
                        {item.symbol}
                      </div>
                      <input
                        type="text"
                        value={item.symbol}
                        maxLength={3}
                        onChange={(e) => onUpdateLegendItem(item.id, { symbol: e.target.value })}
                        className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-center text-xs font-bold text-slate-900 focus:outline-none focus:border-[#0b4da2]"
                        aria-label="الرمز"
                      />
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => onUpdateLegendItem(item.id, { label: e.target.value })}
                        className="flex-1 min-w-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#0b4da2]"
                        aria-label="التسمية"
                      />
                    </div>
                    <textarea
                      value={item.description}
                      onChange={(e) => onUpdateLegendItem(item.id, { description: e.target.value })}
                      rows={2}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 leading-relaxed focus:outline-none focus:border-[#0b4da2]"
                      aria-label="الشرح"
                    />
                    <div className="flex items-center gap-1.5">
                      {COLOR_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => onUpdateLegendItem(item.id, { colorScheme: opt.value })}
                          className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                            item.colorScheme === opt.value
                              ? 'ring-2 ring-offset-1 ring-slate-800 scale-110'
                              : 'opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: opt.dot }}
                          title={opt.label}
                          aria-label={`لون ${opt.label}`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
              <p className="text-[11px] text-slate-500">
                الرموز الافتراضية المعتمدة: {DEFAULT_LEGEND_ITEMS.map((i) => i.symbol).join(' · ')}
              </p>
            </div>
          </section>
        )}

        {/* ================= TAB 4: PRINT & THEME ================= */}
        {activeTab === 'print' && (
          <>
            <section className="space-y-3">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                نمط التصميم والخلفية
              </h2>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onUpdatePrintSettings({ themeStyle: 'photo-hybrid' })}
                  className={`w-full text-right p-3 rounded-xl border transition-colors cursor-pointer ${
                    data.printSettings.themeStyle === 'photo-hybrid'
                      ? 'bg-sky-50 border-[#0b4da2] text-[#0b4da2]'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-display font-bold text-xs">تصميم مطابق للصور الأصلية (رسوم رياضية)</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    يدمج صور الكرات واللاعبين والشرائط الزرقاء والبرتقالية الأصلية مع نصوص وجداول متجهة عالية الدقة.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePrintSettings({ themeStyle: 'vector-clean' })}
                  className={`w-full text-right p-3 rounded-xl border transition-colors cursor-pointer ${
                    data.printSettings.themeStyle === 'vector-clean'
                      ? 'bg-sky-50 border-[#0b4da2] text-[#0b4da2]'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-display font-bold text-xs">تصميم فيكتور صافي (اقتصادي للحبر)</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    شرائط هندسية خفيفة بالأزرق والبرتقالي فقط دون صور ثقيلة، مثالي للطباعة اليومية السريعة.
                  </p>
                </button>
              </div>
            </section>

            <section className="space-y-2.5 pt-3 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                الصفحات المشمولة في الطباعة
              </h2>
              <label className="flex items-center justify-between py-1 text-xs font-medium text-slate-700 cursor-pointer">
                <span>تضمين صفحة الغلاف (A4 عمودي)</span>
                <input
                  type="checkbox"
                  checked={data.printSettings.includeCover}
                  onChange={(e) => onUpdatePrintSettings({ includeCover: e.target.checked })}
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>
              <label className="flex items-center justify-between py-1 text-xs font-medium text-slate-700 cursor-pointer">
                <span>تضمين مفتاح متابعة الغياب (A4 عمودي)</span>
                <input
                  type="checkbox"
                  checked={data.printSettings.includeLegend}
                  onChange={(e) => onUpdatePrintSettings({ includeLegend: e.target.checked })}
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>
              <label className="flex items-center justify-between py-1 text-xs font-medium text-slate-700 cursor-pointer">
                <span>إظهار رموز الحضور المعبأة عند الطباعة</span>
                <input
                  type="checkbox"
                  checked={data.printSettings.includeMarksInPrint}
                  onChange={(e) =>
                    onUpdatePrintSettings({ includeMarksInPrint: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>
              <label className="flex items-center justify-between py-1 text-xs font-medium text-slate-700 cursor-pointer">
                <span>إرفاق صفحة ملخص الإحصائيات (A4 عمودي)</span>
                <input
                  type="checkbox"
                  checked={data.printSettings.includeSummaryInPrint}
                  onChange={(e) =>
                    onUpdatePrintSettings({ includeSummaryInPrint: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>
              <label className="flex items-center justify-between py-1 text-xs font-medium text-slate-700 cursor-pointer">
                <span>تغميق خطوط خلايا الجدول</span>
                <input
                  type="checkbox"
                  checked={data.printSettings.showCellBordersBold}
                  onChange={(e) =>
                    onUpdatePrintSettings({ showCellBordersBold: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
                />
              </label>

              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => onTriggerPrint('full')}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة الدفتر الكامل ({
                    (data.printSettings.includeCover ? 1 : 0) +
                    (data.printSettings.includeLegend ? 1 : 0) +
                    data.groups.length * (data.printSettings.includeSummaryInPrint ? 2 : 1)
                  } صفحات)</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onTriggerPrint('landscape-only')}
                    className="py-2 px-2 rounded-lg border border-sky-200 bg-sky-50/70 text-[11px] font-bold text-[#0b4da2] hover:bg-sky-100 transition-colors cursor-pointer"
                  >
                    الأفقي س1-س2-س3 ({data.groups.filter((g) => g.layout === 'landscape').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerPrint('portrait-only')}
                    className="py-2 px-2 rounded-lg border border-sky-200 bg-sky-50/70 text-[11px] font-bold text-[#0b4da2] hover:bg-sky-100 transition-colors cursor-pointer"
                  >
                    العمودي س4-س5 ({data.groups.filter((g) => g.layout === 'portrait').length})
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onTriggerPrint('current')}
                    className="py-2 px-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    الصفحة الحالية فقط
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerPrint('grids-only')}
                    className="py-2 px-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    كل شبكات الأفواج
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  عند الطباعة إلى PDF في المتصفح: فعّل خيار «رسومات الخلفية» (Background graphics) واجعل الهوامش «بلا هوامش» (None) للحصول على نفس الجودة تماماً.
                </p>
              </div>
            </section>

            {/* Backup & Reset */}
            <section className="space-y-2.5 pt-3 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                النسخ الاحتياطي وإعادة الضبط
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onExportJSON();
                    notify('تم حفظ نسخة احتياطية JSON.');
                  }}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير نسخة</span>
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>استيراد نسخة</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      onImportJSON(f);
                      notify('تم استيراد البيانات بنجاح.');
                    }
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </div>

              {confirmResetAll ? (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmResetAll(false);
                      notify('تمت إعادة ضبط الدفتر إلى النموذج الافتراضي.');
                    }}
                    className="flex-1 py-2 px-3 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    نعم، أعد الضبط
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(false)}
                    className="py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(true)}
                  className="w-full py-2 px-3 rounded-lg border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  إعادة ضبط النموذج الافتراضي
                </button>
              )}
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
  disabled,
  dir = 'rtl',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  dir?: 'rtl' | 'ltr';
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-600 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        dir={dir}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b4da2] focus:ring-2 focus:ring-[#0b4da2]/15 disabled:bg-slate-100 disabled:text-slate-400 transition-colors"
      />
    </div>
  );
}
