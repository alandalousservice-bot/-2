import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  FileSpreadsheet,
  Image as ImageIcon,
  Plus,
  Settings2,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { COLOR_THEME_PRESETS } from '../utils/colorTheme';
import {
  inferRecommendedGroupLayout,
  parsePastedStudentList,
  parseSpreadsheetFile,
} from '../utils/rosterImporter';
import {
  NewTeacherGroupDraft,
  NewTeacherNotebookInput,
  TeacherProfileSettingsInput,
  extractTeacherProfileSettings,
} from '../utils/teacherAccounts';
import { GridLayout, NotebookColorTheme, TeacherAccountProfile } from '../types';

export type AccountsModalMode = 'list' | 'create' | 'edit';

interface TeacherAccountsModalProps {
  isOpen: boolean;
  accounts: TeacherAccountProfile[];
  activeAccountId: string;
  initialMode?: AccountsModalMode;
  initialEditAccountId?: string | null;
  onSelectAccount: (accountId: string) => void;
  onCreateAccount: (input: NewTeacherNotebookInput) => void;
  onUpdateAccountSettings: (accountId: string, settings: TeacherProfileSettingsInput) => void;
  onDeleteAccount: (accountId: string) => void;
  onClose: () => void;
}

const LEVEL_QUICK_PRESETS: { label: string; layout: GridLayout }[] = [
  { label: 'أولى ابتدائي 1', layout: 'landscape' },
  { label: 'ثانية ابتدائي 1', layout: 'landscape' },
  { label: 'ثالثة ابتدائي 1', layout: 'landscape' },
  { label: 'رابعة ابتدائي 1', layout: 'portrait' },
  { label: 'خامسة ابتدائي 1', layout: 'portrait' },
];

function createEmptySettingsDraft(): TeacherProfileSettingsInput {
  const defaultPreset = COLOR_THEME_PRESETS[0];
  return {
    republic: 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry: 'وزارة التربية الوطنية',
    directorate: 'مديرية التربية لولاية سطيف',
    seasonYear: '2026 / 2027',
    customLogoUrl: null,
    colorTheme: {
      presetId: defaultPreset.id,
      primary: { ...defaultPreset.primary },
      secondary: { ...defaultPreset.secondary },
    },
    teacherName: '',
    birthDate: '',
    birthPlace: '',
    address: '',
    phone: '',
    email: '',
    maritalStatus: '',
    childrenCount: '',
    rank: 'أستاذ التعليم الابتدائي للتربية البدنية والرياضية',
    degree: '',
    specialty: 'تربية بدنية ورياضية',
    firstAppointmentDate: '',
    schoolAppointmentDate: '',
    assignedGroupsCount: '',
    assignedClassesCount: '',
    schoolName: '',
    municipality: '',
    district: '',
    wilaya: '',
    directorName: '',
    directorPhone: '',
    inspectorName: '',
    schoolAddress: '',
    schoolPhone: '',
    schoolEmail: '',
    foundedDate: '',
    classesCount: '',
    groupsCount: '',
    studentsCount: '',
    teachersCount: '',
    adminsCount: '',
    workersCount: '',
    educationalFacilities: '',
    sportsFacilities: '',
    syncAssignedFromGroups: false,
  };
}

export function TeacherAccountsModal({
  isOpen,
  accounts,
  activeAccountId,
  initialMode = 'list',
  initialEditAccountId = null,
  onSelectAccount,
  onCreateAccount,
  onUpdateAccountSettings,
  onDeleteAccount,
  onClose,
}: TeacherAccountsModalProps) {
  const [mode, setMode] = useState<AccountsModalMode>(initialMode);
  const [editingAccountId, setEditingAccountId] = useState<string>(
    initialEditAccountId || activeAccountId
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Unified Settings Card Form State (shared between 'create' & 'edit')
  const [formSettings, setFormSettings] = useState<TeacherProfileSettingsInput>(
    createEmptySettingsDraft
  );

  // Draft Groups State (for 'create' mode)
  const [draftGroups, setDraftGroups] = useState<NewTeacherGroupDraft[]>([
    {
      id: `draft-grp-${Date.now()}`,
      name: 'أولى ابتدائي 1',
      layout: 'landscape',
      rowCount: 25,
      students: [],
    },
  ]);
  const [expandedPasteGroupId, setExpandedPasteGroupId] = useState<string | null>(null);
  const [pasteTextMap, setPasteTextMap] = useState<Record<string, string>>({});

  const batchFileRef = useRef<HTMLInputElement>(null);
  const perGroupFileRef = useRef<HTMLInputElement>(null);
  const logoFileRef = useRef<HTMLInputElement>(null);
  const targetGroupIdRef = useRef<string | null>(null);

  const openEditForAccount = (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId) || accounts[0];
    if (!target) return;
    setEditingAccountId(target.id);
    setFormSettings(extractTeacherProfileSettings(target.data));
    setErrorMsg(null);
    setImportFeedback(null);
    setMode('edit');
  };

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setImportFeedback(null);
    if (initialMode === 'edit') {
      const targetId = initialEditAccountId || activeAccountId;
      const target = accounts.find((a) => a.id === targetId) || accounts[0];
      if (target) {
        setEditingAccountId(target.id);
        setFormSettings(extractTeacherProfileSettings(target.data));
        setMode('edit');
        return;
      }
    }
    if (initialMode === 'create') {
      resetCreateForm();
      setMode('create');
      return;
    }
    setMode('list');
  }, [isOpen, initialMode, initialEditAccountId]);

  if (!isOpen) return null;

  const updateField = <K extends keyof TeacherProfileSettingsInput>(
    key: K,
    value: TeacherProfileSettingsInput[K]
  ) => {
    setFormSettings((prev) => ({ ...prev, [key]: value }));
  };

  const resetCreateForm = () => {
    setFormSettings(createEmptySettingsDraft());
    setDraftGroups([
      {
        id: `draft-grp-${Date.now()}`,
        name: 'أولى ابتدائي 1',
        layout: 'landscape',
        rowCount: 25,
        students: [],
      },
    ]);
    setExpandedPasteGroupId(null);
    setPasteTextMap({});
    setImportFeedback(null);
    setErrorMsg(null);
  };

  const addDraftGroup = (name: string, layout?: GridLayout) => {
    const resolvedName = name.trim() || `فوج ${draftGroups.length + 1}`;
    const resolvedLayout = layout || inferRecommendedGroupLayout(resolvedName);
    setDraftGroups((prev) => [
      ...prev,
      {
        id: `draft-grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: resolvedName,
        layout: resolvedLayout,
        rowCount: 25,
        students: [],
      },
    ]);
  };

  const handleBatchSpreadsheetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setErrorMsg(null);
      const result = await parseSpreadsheetFile(file);
      if (result.groups.length === 0 && result.students.length === 0) {
        setErrorMsg('لم يتم العثور على قوائم تلاميذ صالحة في هذا الملف.');
        return;
      }

      const imported: NewTeacherGroupDraft[] =
        result.groups.length > 0
          ? result.groups.map((g, idx) => ({
              id: `draft-imp-${Date.now()}-${idx}`,
              name: g.name,
              layout: g.layout,
              rowCount: Math.min(40, Math.max(20, g.students.length)),
              students: g.students,
            }))
          : [
              {
                id: `draft-imp-${Date.now()}-1`,
                name: file.name.replace(/\.[^.]+$/, '') || 'فوج مستورد',
                layout: 'landscape',
                rowCount: Math.min(40, Math.max(20, result.students.length)),
                students: result.students,
              },
            ];

      setDraftGroups((prev) => {
        const hasOnlyEmptyStarter =
          prev.length === 1 && prev[0].students.length === 0;
        return hasOnlyEmptyStarter ? imported : [...prev, ...imported];
      });
      setImportFeedback(
        `تم استيراد ${imported.length} أفواج بإجمالي ${result.students.length} تلميذ من الملف.`
      );
    } catch {
      setErrorMsg('تعذّر قراءة الملف. تأكد من أنه ملف Excel أو CSV / TXT صالح.');
    }
  };

  const handlePerGroupFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = targetGroupIdRef.current;
    e.target.value = '';
    if (!file || !targetId) return;
    try {
      setErrorMsg(null);
      const result = await parseSpreadsheetFile(file);
      if (result.students.length === 0) {
        setErrorMsg('لم يتم العثور على أسماء تلاميذ في الملف المحدد.');
        return;
      }
      setDraftGroups((prev) =>
        prev.map((g) =>
          g.id === targetId
            ? {
                ...g,
                students: result.students,
                rowCount: Math.min(40, Math.max(20, result.students.length)),
              }
            : g
        )
      );
      setImportFeedback(`تم استيراد ${result.students.length} تلميذ للفوج المحدد.`);
    } catch {
      setErrorMsg('تعذّر قراءة ملف القائمة.');
    }
  };

  const handleApplyGroupPaste = (groupId: string) => {
    const raw = pasteTextMap[groupId] || '';
    if (!raw.trim()) return;
    const parsed = parsePastedStudentList(raw);
    if (parsed.students.length === 0) {
      setErrorMsg('لم يتم التعرف على أسماء تلاميذ في النص الملصوق.');
      return;
    }
    setErrorMsg(null);
    setDraftGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              students: parsed.students,
              rowCount: Math.min(40, Math.max(20, parsed.students.length)),
            }
          : g
      )
    );
    setExpandedPasteGroupId(null);
    setPasteTextMap((prev) => ({ ...prev, [groupId]: '' }));
    setImportFeedback(`تم إدراج ${parsed.students.length} تلميذ بنجاح.`);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('الحد الأقصى لحجم الشعار هو 2 ميغابايت.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('customLogoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSettings.teacherName.trim()) {
      setErrorMsg('يرجى إدخال اسم الأستاذ واللقب على الأقل.');
      return;
    }
    onCreateAccount({
      ...formSettings,
      groups: draftGroups,
    });
    resetCreateForm();
    setMode('list');
    onClose();
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSettings.teacherName.trim()) {
      setErrorMsg('يرجى إدخال اسم الأستاذ واللقب على الأقل.');
      return;
    }
    onUpdateAccountSettings(editingAccountId, formSettings);
    setImportFeedback('تم تحديث بطاقة إعدادات الأستاذ ومزامنة الدفاتر الثلاثة.');
    setMode('list');
  };

  const totalDraftStudents = draftGroups.reduce((s, g) => s + g.students.length, 0);
  const editingAccount = accounts.find((a) => a.id === editingAccountId) || accounts[0];

  const renderSettingsCardFields = (isEditMode: boolean) => (
    <>
      {/* 1. Teacher Personal Info */}
      <section className="space-y-3">
        <h3 className="font-display font-black text-sm text-slate-900 pb-1.5 border-b border-slate-100">
          1. البيانات الشخصية للأستاذ
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <ModalInput
            label="الاسم واللقب للأستاذ *"
            required
            value={formSettings.teacherName}
            onChange={(v) => updateField('teacherName', v)}
            placeholder="مثال: ربعي عبد الرزاق"
          />
          <ModalInput
            label="تاريخ الميلاد"
            value={formSettings.birthDate}
            onChange={(v) => updateField('birthDate', v)}
            placeholder="مثال: 1990/05/12"
            dir="ltr"
          />
          <ModalInput
            label="مكان الميلاد"
            value={formSettings.birthPlace}
            onChange={(v) => updateField('birthPlace', v)}
            placeholder="مثال: سطيف"
          />
          <ModalInput
            label="رقم الهاتف"
            value={formSettings.phone}
            onChange={(v) => updateField('phone', v)}
            placeholder="06..."
            dir="ltr"
          />
          <ModalInput
            label="البريد الإلكتروني"
            value={formSettings.email}
            onChange={(v) => updateField('email', v)}
            placeholder="teacher@example.com"
            dir="ltr"
          />
          <ModalInput
            label="العنوان الشخصي"
            value={formSettings.address}
            onChange={(v) => updateField('address', v)}
            placeholder="البلدية / الحي"
          />
          <ModalInput
            label="الحالة العائلية"
            value={formSettings.maritalStatus}
            onChange={(v) => updateField('maritalStatus', v)}
            placeholder="متزوج(ة) / أعزب"
          />
          <ModalInput
            label="عدد الأولاد"
            value={formSettings.childrenCount}
            onChange={(v) => updateField('childrenCount', v)}
            placeholder="0"
          />
        </div>
      </section>

      {/* 2. Career & Pedagogical Info */}
      <section className="space-y-3 pt-2 border-t border-slate-100">
        <h3 className="font-display font-black text-sm text-slate-900 pb-1.5 border-b border-slate-100">
          2. المسار المهني والوظيفي
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <ModalInput
            label="الرتبة المهنية"
            value={formSettings.rank}
            onChange={(v) => updateField('rank', v)}
            placeholder="أستاذ التعليم الابتدائي..."
          />
          <ModalInput
            label="الشهادة / المؤهل العلمي"
            value={formSettings.degree}
            onChange={(v) => updateField('degree', v)}
            placeholder="ليسانس / ماستر STAPS"
          />
          <ModalInput
            label="التخصص"
            value={formSettings.specialty}
            onChange={(v) => updateField('specialty', v)}
            placeholder="تربية بدنية ورياضية"
          />
          <ModalInput
            label="تاريخ أول تعيين"
            value={formSettings.firstAppointmentDate}
            onChange={(v) => updateField('firstAppointmentDate', v)}
            placeholder="YYYY/MM/DD"
            dir="ltr"
          />
          <ModalInput
            label="تاريخ التعيين بالمؤسسة"
            value={formSettings.schoolAppointmentDate}
            onChange={(v) => updateField('schoolAppointmentDate', v)}
            placeholder="YYYY/MM/DD"
            dir="ltr"
          />
          {isEditMode && (
            <ModalInput
              label="عدد الأفواج المسندة"
              value={formSettings.assignedGroupsCount}
              onChange={(v) => updateField('assignedGroupsCount', v)}
              placeholder="7"
            />
          )}
        </div>
      </section>

      {/* 3. School & Administrative Info */}
      <section className="space-y-3 pt-2 border-t border-slate-100">
        <h3 className="font-display font-black text-sm text-slate-900 pb-1.5 border-b border-slate-100">
          3. معلومات المؤسسة والإدارة والأغلفة
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <ModalInput
            label="الجمهورية"
            value={formSettings.republic}
            onChange={(v) => updateField('republic', v)}
          />
          <ModalInput
            label="الوزارة"
            value={formSettings.ministry}
            onChange={(v) => updateField('ministry', v)}
          />
          <ModalInput
            label="مديرية التربية"
            value={formSettings.directorate}
            onChange={(v) => updateField('directorate', v)}
            placeholder="مديرية التربية لولاية سطيف"
          />
          <ModalInput
            label="اسم المؤسسة (المدرسة)"
            value={formSettings.schoolName}
            onChange={(v) => updateField('schoolName', v)}
            placeholder="مثال: ابتدائية الشهيد حربي العربي"
          />
          <ModalInput
            label="الولاية"
            value={formSettings.wilaya}
            onChange={(v) => updateField('wilaya', v)}
            placeholder="مثال: سطيف"
          />
          <ModalInput
            label="البلدية"
            value={formSettings.municipality}
            onChange={(v) => updateField('municipality', v)}
            placeholder="مثال: بيضاء برج"
          />
          <ModalInput
            label="المقاطعة التربوية / الدائرة"
            value={formSettings.district}
            onChange={(v) => updateField('district', v)}
            placeholder="مثال: مقاطعة عين آزال"
          />
          <ModalInput
            label="السنة الدراسية"
            value={formSettings.seasonYear}
            onChange={(v) => updateField('seasonYear', v)}
            placeholder="2026 / 2027"
            dir="ltr"
          />
          <ModalInput
            label="اسم المدير(ة)"
            value={formSettings.directorName}
            onChange={(v) => updateField('directorName', v)}
            placeholder="يظهر في التذييل والبطاقات"
          />
          <ModalInput
            label="هاتف المدير(ة)"
            value={formSettings.directorPhone}
            onChange={(v) => updateField('directorPhone', v)}
            dir="ltr"
          />
          <ModalInput
            label="اسم المفتش(ة)"
            value={formSettings.inspectorName}
            onChange={(v) => updateField('inspectorName', v)}
            placeholder="يظهر في تذييل الشبكات"
          />
          <ModalInput
            label="هاتف المؤسسة"
            value={formSettings.schoolPhone}
            onChange={(v) => updateField('schoolPhone', v)}
            dir="ltr"
          />
          <ModalInput
            label="بريد المؤسسة الإلكتروني"
            value={formSettings.schoolEmail}
            onChange={(v) => updateField('schoolEmail', v)}
            dir="ltr"
          />
          <ModalInput
            label="عنوان المؤسسة"
            value={formSettings.schoolAddress}
            onChange={(v) => updateField('schoolAddress', v)}
          />
          <ModalInput
            label="تاريخ التأسيس / الفتح"
            value={formSettings.foundedDate}
            onChange={(v) => updateField('foundedDate', v)}
            dir="ltr"
          />
          <ModalInput
            label="عدد الحجرات / الأقسام"
            value={formSettings.classesCount}
            onChange={(v) => updateField('classesCount', v)}
          />
          <ModalInput
            label="مجموع تلاميذ المدرسة"
            value={formSettings.studentsCount}
            onChange={(v) => updateField('studentsCount', v)}
          />
          <ModalInput
            label="عدد الأساتذة / المعلمين"
            value={formSettings.teachersCount}
            onChange={(v) => updateField('teachersCount', v)}
          />
          <ModalInput
            label="عدد الإداريين"
            value={formSettings.adminsCount}
            onChange={(v) => updateField('adminsCount', v)}
          />
          <ModalInput
            label="عدد العمال المهنيين"
            value={formSettings.workersCount}
            onChange={(v) => updateField('workersCount', v)}
          />
          <ModalInput
            label="المرافق التربوية"
            value={formSettings.educationalFacilities}
            onChange={(v) => updateField('educationalFacilities', v)}
            placeholder="مكتبة، قاعة إعلام آلي..."
          />
          <ModalInput
            label="المرافق والمنشآت الرياضية"
            value={formSettings.sportsFacilities}
            onChange={(v) => updateField('sportsFacilities', v)}
            placeholder="ساحة، ملعب، مخزن عتاد..."
          />
        </div>

        {isEditMode && (
          <label className="flex items-center gap-2 pt-1 text-xs font-bold text-[#0b4da2] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(formSettings.syncAssignedFromGroups)}
              onChange={(e) => updateField('syncAssignedFromGroups', e.target.checked)}
              className="rounded border-slate-300 text-[#0b4da2] focus:ring-[#0b4da2]"
            />
            <span>مزامنة جدول الأقسام المسندة وإحصائيات البطاقة تلقائياً مع قوائم الأفواج</span>
          </label>
        )}
      </section>

      {/* 4. Color Theme & Cover Logo */}
      <section className="space-y-3 pt-2 border-t border-slate-100">
        <h3 className="font-display font-black text-sm text-slate-900 pb-1.5 border-b border-slate-100">
          4. المظهر اللوني والشعار الخاص بالدفاتر
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {COLOR_THEME_PRESETS.map((preset) => {
            const active = formSettings.colorTheme.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  updateField('colorTheme', {
                    presetId: preset.id,
                    primary: { ...preset.primary },
                    secondary: { ...preset.secondary },
                  })
                }
                className={`flex items-center gap-2 p-2 rounded-lg border text-right transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0b4da2] bg-sky-50/70'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-md shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${preset.primary.start}, ${preset.secondary.end})`,
                  }}
                />
                <span className="text-[11px] font-bold text-slate-800 truncate">
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => logoFileRef.current?.click()}
            className="flex items-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4 text-[#0b4da2]" />
            <span>{formSettings.customLogoUrl ? 'تغيير شعار الغلاف' : 'رفع شعار خاص للأستاذ / المؤسسة'}</span>
          </button>
          {formSettings.customLogoUrl && (
            <button
              type="button"
              onClick={() => updateField('customLogoUrl', null)}
              className="py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
            >
              استعادة الشعار الرسمي
            </button>
          )}
          <input
            ref={logoFileRef}
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="hidden"
          />
        </div>
      </section>
    </>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0b4da2] shrink-0">
              {mode === 'edit' ? (
                <Settings2 className="w-5 h-5" />
              ) : (
                <Users className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-black text-base text-slate-900 truncate">
                {mode === 'list'
                  ? 'حسابات الأساتذة وتوليد الدفاتر'
                  : mode === 'edit'
                    ? `بطاقة إعدادات الأستاذ: ${editingAccount?.data.cover.teacherName || ''}`
                    : 'إضافة أستاذ جديد وتوليد دفاتره'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {mode === 'list'
                  ? 'لكل أستاذ حساب مستقل وبطاقة إعدادات شاملة تملأ جميع دفاتره وبطاقاته تلقائياً'
                  : mode === 'edit'
                    ? 'املأ أو عدّل جميع معلومات الأستاذ والمؤسسة لتتحدّث كل الأغلفة والبطاقات والجداول فوراً'
                    : 'املأ بطاقة إعدادات الأستاذ ثم أضف أفواجه أو استورد قوائم التلاميذ من Excel / CSV'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setMode('list');
                setErrorMsg(null);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                mode === 'list'
                  ? 'bg-white text-[#0b4da2] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الحسابات المسجلة ({accounts.length})
            </button>
            <button
              type="button"
              onClick={() => openEditForAccount(activeAccountId)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                mode === 'edit'
                  ? 'bg-white text-[#0b4da2] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>بطاقة الإعدادات</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetCreateForm();
                setMode('create');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                mode === 'create'
                  ? 'bg-white text-[#0b4da2] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>إضافة أستاذ جديد</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
              {errorMsg}
            </div>
          )}
          {importFeedback && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
              {importFeedback}
            </div>
          )}

          {mode === 'list' ? (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {accounts.map((acc) => {
                  const isActive = acc.id === activeAccountId;
                  const totalSt = acc.data.groups.reduce(
                    (s, g) => s + g.students.filter((st) => st.name.trim()).length,
                    0
                  );
                  return (
                    <div
                      key={acc.id}
                      className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                        isActive
                          ? 'border-[#0b4da2] bg-sky-50/50'
                          : 'border-slate-200 bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-black text-sm text-slate-900 truncate">
                            {acc.data.cover.teacherName || 'أستاذ غير مسمى'}
                          </h3>
                          {isActive && (
                            <span className="text-[11px] font-bold text-[#0b4da2] inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>الحساب النشط</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 truncate">
                          {acc.data.cover.schoolName || 'مؤسسة غير محددة'}
                          <span aria-hidden="true"> · </span>
                          {acc.data.cover.directorate}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {acc.data.groups.length} أفواج
                          <span aria-hidden="true"> · </span>
                          {totalSt} تلميذ
                          <span aria-hidden="true"> · </span>
                          الموسم {acc.data.cover.seasonYear}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditForAccount(acc.id)}
                          className="flex items-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-[#0b4da2]/40 transition-colors cursor-pointer"
                        >
                          <Settings2 className="w-3.5 h-3.5 text-[#0b4da2]" />
                          <span>بطاقة الإعدادات</span>
                        </button>
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectAccount(acc.id);
                              onClose();
                            }}
                            className="py-2 px-4 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
                          >
                            فتح الحساب
                          </button>
                        )}
                        {accounts.length > 1 &&
                          (confirmDeleteId === acc.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAccount(acc.id);
                                setConfirmDeleteId(null);
                              }}
                              className="py-2 px-3 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                            >
                              تأكيد الحذف
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(acc.id)}
                              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="حذف الحساب"
                              aria-label="حذف الحساب"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  resetCreateForm();
                  setMode('create');
                }}
                className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-[#0b4da2]/40 bg-sky-50/40 text-[#0b4da2] font-display font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-sky-50 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة أستاذ جديد وتوليد دفاتره</span>
              </button>
            </div>
          ) : mode === 'edit' ? (
            <form id="edit-teacher-form" onSubmit={handleSubmitEdit} className="space-y-6">
              {accounts.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-600">الحساب المحدد للتعديل:</span>
                  {accounts.map((acc) => {
                    const selected = acc.id === editingAccountId;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => openEditForAccount(acc.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#0b4da2] bg-sky-50 text-[#0b4da2]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {acc.data.cover.teacherName || 'أستاذ'}
                      </button>
                    );
                  })}
                </div>
              )}

              {renderSettingsCardFields(true)}
            </form>
          ) : (
            <form id="create-teacher-form" onSubmit={handleSubmitCreate} className="space-y-6">
              {renderSettingsCardFields(false)}

              {/* 5. Groups & Roster Imports */}
              <section className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                  <div>
                    <h3 className="font-display font-black text-sm text-slate-900">
                      5. الأفواج المسندة وقوائم التلاميذ
                    </h3>
                    <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                      {draftGroups.length} أفواج
                      <span aria-hidden="true"> · </span>
                      {totalDraftStudents} تلميذ مستورد
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => batchFileRef.current?.click()}
                    className="flex items-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>استيراد ملف Excel / CSV شامل للأفواج</span>
                  </button>
                  <input
                    ref={batchFileRef}
                    type="file"
                    accept=".xlsx,.xls,.ods,.csv,.tsv,.txt"
                    onChange={handleBatchSpreadsheetUpload}
                    className="hidden"
                  />
                  <input
                    ref={perGroupFileRef}
                    type="file"
                    accept=".xlsx,.xls,.ods,.csv,.tsv,.txt"
                    onChange={handlePerGroupFileUpload}
                    className="hidden"
                  />
                </div>

                {/* Quick Add Level Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 ml-1">إضافة سريعة:</span>
                  {LEVEL_QUICK_PRESETS.map((lvl) => (
                    <button
                      key={lvl.label}
                      type="button"
                      onClick={() => addDraftGroup(lvl.label, lvl.layout)}
                      className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 hover:bg-sky-50 hover:border-sky-300 hover:text-[#0b4da2] transition-colors cursor-pointer"
                    >
                      + {lvl.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => addDraftGroup(`فوج ${draftGroups.length + 1}`)}
                    className="px-2.5 py-1 rounded-md border border-[#0b4da2]/30 bg-sky-50 text-[11px] font-bold text-[#0b4da2] hover:bg-sky-100 transition-colors cursor-pointer"
                  >
                    + فوج مخصص
                  </button>
                </div>

                {/* Group Draft Cards */}
                <div className="space-y-2.5">
                  {draftGroups.map((grp, gIdx) => {
                    const isPasteOpen = expandedPasteGroupId === grp.id;
                    return (
                      <div
                        key={grp.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-[#0b4da2] text-white text-xs font-display font-black flex items-center justify-center shrink-0 tabular-nums">
                            {gIdx + 1}
                          </span>
                          <input
                            type="text"
                            value={grp.name}
                            onChange={(e) => {
                              const nextName = e.target.value;
                              setDraftGroups((prev) =>
                                prev.map((item) =>
                                  item.id === grp.id
                                    ? {
                                        ...item,
                                        name: nextName,
                                        layout: inferRecommendedGroupLayout(nextName),
                                      }
                                    : item
                                )
                              );
                            }}
                            placeholder="اسم الفوج (مثال: ثالثة ابتدائي 1)"
                            className="flex-1 min-w-[160px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#0b4da2]"
                          />

                          {/* Layout segmented control */}
                          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-200/80">
                            <button
                              type="button"
                              onClick={() =>
                                setDraftGroups((prev) =>
                                  prev.map((item) =>
                                    item.id === grp.id ? { ...item, layout: 'landscape' } : item
                                  )
                                )
                              }
                              className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                grp.layout === 'landscape'
                                  ? 'bg-white text-[#0b4da2] shadow-xs'
                                  : 'text-slate-600'
                              }`}
                            >
                              أفقي
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftGroups((prev) =>
                                  prev.map((item) =>
                                    item.id === grp.id ? { ...item, layout: 'portrait' } : item
                                  )
                                )
                              }
                              className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                grp.layout === 'portrait'
                                  ? 'bg-white text-[#0b4da2] shadow-xs'
                                  : 'text-slate-600'
                              }`}
                            >
                              عمودي
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              targetGroupIdRef.current = grp.id;
                              perGroupFileRef.current?.click();
                            }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5 text-[#0b4da2]" />
                            <span>ملف تلاميذ</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPasteGroupId(isPasteOpen ? null : grp.id)
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-[11px] font-bold text-[#0b4da2] hover:bg-sky-100 cursor-pointer"
                          >
                            {isPasteOpen ? 'إغلاق اللصق' : 'لصق قائمة'}
                          </button>

                          {draftGroups.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftGroups((prev) =>
                                  prev.filter((item) => item.id !== grp.id)
                                )
                              }
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white transition-colors cursor-pointer"
                              aria-label="حذف الفوج"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Imported student preview summary */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-1">
                          <span>
                            {grp.students.length > 0 ? (
                              <>
                                <strong className="text-emerald-700 tabular-nums">
                                  {grp.students.length} تلميذ مستورد
                                </strong>
                                {' · '}
                                {grp.students
                                  .slice(0, 3)
                                  .map((s) => s.name)
                                  .join('، ')}
                                {grp.students.length > 3 ? '...' : ''}
                              </>
                            ) : (
                              `جدول فارغ جاهز للكتابة (${grp.rowCount} سطر)`
                            )}
                          </span>
                          {grp.students.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftGroups((prev) =>
                                  prev.map((item) =>
                                    item.id === grp.id ? { ...item, students: [] } : item
                                  )
                                )
                              }
                              className="text-red-600 font-bold hover:underline cursor-pointer"
                            >
                              تفريغ القائمة
                            </button>
                          )}
                        </div>

                        {isPasteOpen && (
                          <div className="space-y-2 pt-1">
                            <textarea
                              rows={4}
                              value={pasteTextMap[grp.id] || ''}
                              onChange={(e) =>
                                setPasteTextMap((prev) => ({
                                  ...prev,
                                  [grp.id]: e.target.value,
                                }))
                              }
                              placeholder="الصق القائمة مباشرة من Excel أو الرقمنة (اللقب والاسم، أو أعمدة الرقم/اللقب/الاسم/تاريخ الميلاد)..."
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#0b4da2]"
                            />
                            <button
                              type="button"
                              onClick={() => handleApplyGroupPaste(grp.id)}
                              className="py-1.5 px-3 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] cursor-pointer"
                            >
                              اعتماد الأسماء لهذا الفوج
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          {mode === 'list' ? (
            <>
              <span className="text-xs text-slate-500">
                يتم حفظ جميع الحسابات وبطاقات الإعدادات تلقائياً في المتصفح
              </span>
              <button
                type="button"
                onClick={onClose}
                className="py-2 px-4 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                إغلاق
              </button>
            </>
          ) : mode === 'edit' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setMode('list');
                  setErrorMsg(null);
                }}
                className="py-2 px-4 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                رجوع لقائمة الحسابات
              </button>
              <button
                type="submit"
                form="edit-teacher-form"
                className="py-2 px-5 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
              >
                حفظ بطاقة الإعدادات ومزامنة الدفاتر
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setMode('list');
                  setErrorMsg(null);
                }}
                className="py-2 px-4 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                رجوع لقائمة الحسابات
              </button>
              <button
                type="submit"
                form="create-teacher-form"
                className="py-2 px-5 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
              >
                إنشاء الحساب وتوليد الدفاتر الثلاثة
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ModalInput({
  label,
  value,
  onChange,
  placeholder,
  required,
  dir = 'rtl',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  dir?: 'rtl' | 'ltr';
}) {
  return (
    <div>
      <label className="block text-[11px] font-bold text-slate-700 mb-1">{label}</label>
      <input
        type="text"
        required={required}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b4da2] ${
          dir === 'ltr' ? 'text-right' : ''
        }`}
      />
    </div>
  );
}
