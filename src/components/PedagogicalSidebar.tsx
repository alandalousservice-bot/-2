import React from 'react';
import {
  BookOpen,
  ClipboardList,
  Eraser,
  FileText,
  Printer,
  RotateCcw,
  Sparkles,
  Upload,
  UserSquare2,
  Users,
  X,
} from 'lucide-react';
import {
  CoverInfo,
  GroupData,
  PedagogicalData,
  PedagogicalPageView,
  PedagogicalPrintScope,
  PedagogicalSchoolCard,
  PedagogicalSchoolMapData,
  PedagogicalTeacherCard,
  PrintSettings,
} from '../types';

export type PedagogicalSidebarTab = 'covers' | 'profiles' | 'tables' | 'print';

interface PedagogicalSidebarProps {
  cover: CoverInfo;
  groups: GroupData[];
  pedagogical: PedagogicalData;
  activePage: PedagogicalPageView;
  setActivePage: (page: PedagogicalPageView) => void;
  activeTab: PedagogicalSidebarTab;
  setActiveTab: (tab: PedagogicalSidebarTab) => void;
  printSettings: PrintSettings;
  onUpdateCover: (patch: Partial<CoverInfo>) => void;
  onUpdatePedagogical: (patch: Partial<PedagogicalData>) => void;
  onUpdateTeacherCard: (patch: Partial<PedagogicalTeacherCard>) => void;
  onUpdateSchoolCard: (patch: Partial<PedagogicalSchoolCard>) => void;
  onUpdateSchoolMap: (patch: Partial<PedagogicalSchoolMapData>) => void;
  onUpdatePedagogicalPrint: (patch: Partial<PedagogicalData['printSettings']>) => void;
  onUpdatePrintSettings: (patch: Partial<PrintSettings>) => void;
  onSyncAssignedClassesFromGroups: () => void;
  onSyncSchoolStatsFromGroups: () => void;
  onSyncExemptFromAttendance: () => void;
  onDistributeGroupToMunicipality: (groupId: string) => void;
  onClearMunicipality: () => void;
  onFillSampleInventory: () => void;
  onClearInventory: () => void;
  onTriggerPrint: (scope: PedagogicalPrintScope) => void;
  onCloseMobile?: () => void;
}

const PEDAGOGICAL_PAGES: { id: PedagogicalPageView; label: string; badge: string }[] = [
  { id: 'ped-cover', label: 'الغلاف الرئيسي', badge: '01' },
  { id: 'ped-basmala', label: 'البسملة والآية', badge: '02' },
  { id: 'ped-teacher', label: 'البطاقة الفنية للأستاذ', badge: '03' },
  { id: 'ped-school', label: 'البطاقة الفنية للمدرسة', badge: '04' },
  { id: 'ped-school-map', label: 'مخطط المدرسة', badge: '05' },
  { id: 'ped-schedule', label: 'التوقيت والأقسام المسندة', badge: '06' },
  { id: 'ped-inventory', label: 'جرد العتاد الرياضي', badge: '07' },
  { id: 'ped-exempt', label: 'قائمة التلاميذ المعفيين', badge: '08' },
  { id: 'ped-municipality-cover', label: 'غلاف البلديات التربوية', badge: '09' },
  { id: 'ped-municipality-sheet', label: 'استمارة البلدية التربوية', badge: '10' },
];

export function PedagogicalSidebar({
  cover,
  groups,
  pedagogical,
  activePage,
  setActivePage,
  activeTab,
  setActiveTab,
  printSettings,
  onUpdateCover,
  onUpdatePedagogical,
  onUpdateTeacherCard,
  onUpdateSchoolCard,
  onUpdateSchoolMap,
  onUpdatePedagogicalPrint,
  onUpdatePrintSettings,
  onSyncAssignedClassesFromGroups,
  onSyncSchoolStatsFromGroups,
  onSyncExemptFromAttendance,
  onDistributeGroupToMunicipality,
  onClearMunicipality,
  onFillSampleInventory,
  onClearInventory,
  onTriggerPrint,
  onCloseMobile,
}: PedagogicalSidebarProps) {
  const [selectedMunicipalityGroupId, setSelectedMunicipalityGroupId] = React.useState(
    () => groups[0]?.id || ''
  );

  const tabs: { id: PedagogicalSidebarTab; label: string; icon: React.ReactNode }[] = [
    { id: 'covers', label: 'الصفحات', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'profiles', label: 'البطاقات', icon: <UserSquare2 className="w-4 h-4" /> },
    { id: 'tables', label: 'الجداول', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'print', label: 'الطباعة', icon: <Printer className="w-4 h-4" /> },
  ];

  const handleMapUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateSchoolMap({ customMapUrl: String(reader.result) });
    };
    reader.readAsDataURL(file);
  };

  return (
    <aside className="flex flex-col h-full bg-white border-l border-slate-200 select-none">
      {/* Tab Strip */}
      <div className="flex items-center justify-between border-b border-slate-200 px-2 pt-2 bg-slate-50/80 shrink-0">
        <div className="grid grid-cols-4 gap-1 flex-1 pb-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#0b4da2] shadow-sm ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-2 mr-1 mb-2 rounded-lg text-slate-500 hover:bg-slate-200"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-4 space-y-5">
        {activeTab === 'covers' && (
          <>
            <section className="space-y-2.5">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                فهرس صفحات الدفتر البيداغوجي (10)
              </h2>
              <div className="grid grid-cols-1 gap-1.5">
                {PEDAGOGICAL_PAGES.map((p) => {
                  const selected = activePage === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePage(p.id)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-sky-50 border-[#0b4da2]/60 text-[#0b4da2]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span className="text-[10px] font-display font-black opacity-70 tabular-nums">
                        {p.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="font-display font-bold text-xs text-slate-700">
                تخصيص نصوص الأغلفة والاستفتاح
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    عنوان الغلاف 1
                  </label>
                  <input
                    type="text"
                    value={pedagogical.coverTitleLine1}
                    onChange={(e) => onUpdatePedagogical({ coverTitleLine1: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0b4da2]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    عنوان الغلاف 2
                  </label>
                  <input
                    type="text"
                    value={pedagogical.coverTitleLine2}
                    onChange={(e) => onUpdatePedagogical({ coverTitleLine2: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0b4da2]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  مديرية التربية
                </label>
                <input
                  type="text"
                  value={cover.directorate}
                  onChange={(e) => onUpdateCover({ directorate: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0b4da2]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    المؤسسة
                  </label>
                  <input
                    type="text"
                    value={cover.schoolName}
                    onChange={(e) => onUpdateCover({ schoolName: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0b4da2]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    الأستاذ
                  </label>
                  <input
                    type="text"
                    value={cover.teacherName}
                    onChange={(e) => onUpdateCover({ teacherName: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0b4da2]"
                  />
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'profiles' && (
          <>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h2 className="font-display font-bold text-sm text-slate-900">
                  بطاقة الأستاذ والمدرسة
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePage('ped-teacher')}
                  className="text-[11px] font-bold text-[#0b4da2] hover:underline cursor-pointer"
                >
                  فتح بطاقة الأستاذ
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                يمكنك الكتابة مباشرة داخل أي خانة في البطاقة على ورقة المعاينة، أو استخدام أزرار المزامنة السريعة أدناه:
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateTeacherCard({
                      fullName: cover.teacherName,
                      schoolName: cover.schoolName,
                      assignedGroupsCount: String(groups.length),
                      assignedClassesCount: String(groups.length),
                    });
                    onUpdateSchoolCard({
                      schoolName: cover.schoolName,
                    });
                    onUpdateSchoolMap({
                      schoolName: cover.schoolName,
                    });
                    onSyncSchoolStatsFromGroups();
                  }}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>مزامنة الاسم والمؤسسة والإحصائيات تلقائياً</span>
                </button>
              </div>
            </section>

            <section className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-xs text-slate-800">
                  مخطط المدرسة (صورة المخطط العام)
                </h3>
                <button
                  type="button"
                  onClick={() => setActivePage('ped-school-map')}
                  className="text-[11px] font-bold text-[#0b4da2] hover:underline cursor-pointer"
                >
                  معاينة المخطط
                </button>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#0b4da2]" />
                  <span>رفع صورة مخطط المدرسة</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMapUpload}
                    className="hidden"
                  />
                </label>
                {pedagogical.schoolMap.customMapUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateSchoolMap({ customMapUrl: null })}
                    className="p-2 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                    title="حذف صورة المخطط"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </section>
          </>
        )}

        {activeTab === 'tables' && (
          <>
            {/* Schedule & Assigned Classes Sync */}
            <section className="space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h2 className="font-display font-bold text-xs text-slate-900">
                  التوقيت والأقسام المسندة
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePage('ped-schedule')}
                  className="text-[11px] font-bold text-[#0b4da2] hover:underline cursor-pointer"
                >
                  عرض الصفحة
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSyncAssignedClassesFromGroups();
                  setActivePage('ped-schedule');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>استيراد الأفواج المسجلة ({groups.length}) إلى الجدول</span>
              </button>
            </section>

            {/* Inventory Quick Actions */}
            <section className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xs text-slate-900">
                  بطاقة جرد العتاد الرياضي
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePage('ped-inventory')}
                  className="text-[11px] font-bold text-[#0b4da2] hover:underline cursor-pointer"
                >
                  عرض الصفحة
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onFillSampleInventory();
                    setActivePage('ped-inventory');
                  }}
                  className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-bold hover:bg-emerald-100 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>ملء كميات تجريبية</span>
                </button>
                <button
                  type="button"
                  onClick={onClearInventory}
                  className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-bold hover:bg-red-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>مسح الكميات</span>
                </button>
              </div>
            </section>

            {/* Exempt List Auto-Sync */}
            <section className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xs text-slate-900">
                  قائمة التلاميذ المعفيين
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePage('ped-exempt')}
                  className="text-[11px] font-bold text-[#0b4da2] hover:underline cursor-pointer"
                >
                  عرض الصفحة
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSyncExemptFromAttendance();
                  setActivePage('ped-exempt');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>جلب المعفيين (م) تلقائياً من دفتر الغياب</span>
              </button>
            </section>

            {/* Municipality Roster Quick Distribute */}
            <section className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xs text-slate-900">
                  البلدية التربوية (الأفواج الأربعة)
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePage('ped-municipality-sheet')}
                  className="text-[11px] font-bold text-[#0b4da2] hover:underline cursor-pointer"
                >
                  عرض الصفحة
                </button>
              </div>
              <select
                value={selectedMunicipalityGroupId}
                onChange={(e) => setSelectedMunicipalityGroupId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0b4da2] focus:outline-none focus:border-[#0b4da2]"
              >
                {groups.map((grp, i) => (
                  <option key={grp.id} value={grp.id}>
                    {grp.name.trim() ? grp.name : `فوج ${i + 1}`} ({grp.rowCount} تلميذ)
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedMunicipalityGroupId) {
                      onDistributeGroupToMunicipality(selectedMunicipalityGroupId);
                      setActivePage('ped-municipality-sheet');
                    }
                  }}
                  className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-sky-50 border border-sky-200 text-[#0b4da2] text-[11px] font-bold hover:bg-sky-100 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>توزيع على 4 أفواج</span>
                </button>
                <button
                  type="button"
                  onClick={onClearMunicipality}
                  className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-bold hover:bg-red-100 cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>مسح الاستمارة</span>
                </button>
              </div>
            </section>
          </>
        )}

        {activeTab === 'print' && (
          <>
            <section className="space-y-3">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1.5 border-b border-slate-100">
                مظهر صفحات الدفتر البيداغوجي
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdatePrintSettings({ themeStyle: 'photo-hybrid' })}
                  className={`p-2.5 rounded-lg border text-right cursor-pointer transition-all ${
                    printSettings.themeStyle === 'photo-hybrid'
                      ? 'bg-sky-50 border-[#0b4da2] ring-1 ring-[#0b4da2]'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-display font-black text-slate-900">رياضي مصوّر</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">خلفيات ورسوم رياضية</div>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePrintSettings({ themeStyle: 'vector-clean' })}
                  className={`p-2.5 rounded-lg border text-right cursor-pointer transition-all ${
                    printSettings.themeStyle === 'vector-clean'
                      ? 'bg-sky-50 border-[#0b4da2] ring-1 ring-[#0b4da2]'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-display font-black text-slate-900">فيكتور نظيف</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">توفير حبر الطابعة</div>
                </button>
              </div>

              <label className="flex items-center justify-between p-2 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                <span className="text-xs font-bold text-slate-700">تغميق خطوط الجداول للطباعة</span>
                <input
                  type="checkbox"
                  checked={printSettings.showCellBordersBold}
                  onChange={(e) => onUpdatePrintSettings({ showCellBordersBold: e.target.checked })}
                  className="accent-[#0b4da2] w-4 h-4"
                />
              </label>
            </section>

            <section className="space-y-1.5 pt-2 border-t border-slate-100">
              <h2 className="font-display font-bold text-sm text-slate-900 pb-1">
                الصفحات المدرجة في الطباعة الشاملة
              </h2>
              {(
                [
                  { key: 'includeCover', label: '01. الغلاف الرئيسي (الدفتر البيداغوجي)' },
                  { key: 'includeBasmala', label: '02. صفحة الاستفتاح (البسملة والآية)' },
                  { key: 'includeTeacher', label: '03. البطاقة الفنية للأستاذ' },
                  { key: 'includeSchool', label: '04. البطاقة الفنية للمدرسة' },
                  { key: 'includeSchoolMap', label: '05. مخطط المدرسة' },
                  { key: 'includeSchedule', label: '06. التوقيت الأسبوعي والأقسام المسندة' },
                  { key: 'includeInventory', label: '07. بطاقة جرد العتاد الرياضي' },
                  { key: 'includeExempt', label: '08. قائمة التلاميذ المعفيين' },
                  { key: 'includeMunicipalityCover', label: '09. غلاف البلديات التربوية' },
                  { key: 'includeMunicipalitySheet', label: '10. استمارة البلدية التربوية' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50"
                >
                  <span className="text-[11px] font-bold text-slate-700">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={pedagogical.printSettings[item.key]}
                    onChange={(e) => onUpdatePedagogicalPrint({ [item.key]: e.target.checked })}
                    className="accent-[#0b4da2] w-4 h-4"
                  />
                </label>
              ))}
            </section>

            <section className="space-y-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onTriggerPrint('ped-full')}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الدفتر البيداغوجي كاملاً</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerPrint('ped-current')}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة الصفحة المعروضة فقط</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerPrint('ped-municipality-only')}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة ملف البلديات التربوية فقط</span>
              </button>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
