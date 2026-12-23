import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eraser,
  Maximize2,
  Palette,
  Printer,
  Settings2,
  SlidersHorizontal,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AcquisGridSheet } from './components/AcquisGridSheet';
import { AcquisKeySheet } from './components/AcquisKeySheet';
import { AttendanceGridSheet } from './components/AttendanceGridSheet';
import { AssessmentCoverSheet } from './components/AssessmentCoverSheet';
import { AssessmentGridSheet } from './components/AssessmentGridSheet';
import { AssessmentKeySheet } from './components/AssessmentKeySheet';
import { AssessmentSidebar, AssessmentSidebarTab } from './components/AssessmentSidebar';
import { ColorThemeModal } from './components/ColorThemeModal';
import { ContinuousEvaluationSheet } from './components/ContinuousEvaluationSheet';
import { CoverSheet } from './components/CoverSheet';
import { EditorSidebar, SidebarTab } from './components/EditorSidebar';
import { LegendSheet } from './components/LegendSheet';
import { MonthlySummaryPanel } from './components/MonthlySummaryPanel';
import { PedagogicalCoverSheet } from './components/PedagogicalCoverSheet';
import { PedagogicalExemptSheet } from './components/PedagogicalExemptSheet';
import { PedagogicalInventorySheet } from './components/PedagogicalInventorySheet';
import { PedagogicalMunicipalitySheet } from './components/PedagogicalMunicipalitySheet';
import { PedagogicalScheduleSheet } from './components/PedagogicalScheduleSheet';
import { PedagogicalSchoolMapSheet } from './components/PedagogicalSchoolMapSheet';
import { PedagogicalSchoolSheet } from './components/PedagogicalSchoolSheet';
import {
  PedagogicalSidebar,
  PedagogicalSidebarTab,
} from './components/PedagogicalSidebar';
import { PedagogicalTeacherSheet } from './components/PedagogicalTeacherSheet';
import {
  AccountsModalMode,
  TeacherAccountsModal,
} from './components/TeacherAccountsModal';
import { INITIAL_ACQUIS_DATA, isFifthYearGroup } from './data/acquis5ap';
import { ANNUAL_PLANS } from './data/annualPlans';
import { CURRICULUM_FIELDS } from './data/continuousCurriculum';
import { INITIAL_PEDAGOGICAL_DATA } from './data/pedagogicalDefaults';
import { resolveSymbolMap } from './utils/attendanceStats';
import { getThemeCssVars, resolveColorTheme } from './utils/colorTheme';
import { parsePastedStudentList, parseSpreadsheetFile } from './utils/rosterImporter';
import {
  NewTeacherNotebookInput,
  TeacherProfileSettingsInput,
  applyTeacherProfileSettings,
  generateTeacherNotebookData,
  loadTeacherAccountsStore,
  normalizeLoadedNotebookData,
  saveTeacherAccountsStore,
} from './utils/teacherAccounts';
import {
  DEFAULT_LANDSCAPE_MONTHS,
  DEFAULT_LEGEND_ITEMS,
  DEFAULT_PORTRAIT_MONTHS,
  INITIAL_ASSESSMENT_DATA,
  INITIAL_CONTINUOUS_SETTINGS,
  INITIAL_NOTEBOOK_DATA,
  LEGEND_COLOR_STYLES,
  SAMPLE_STUDENT_NAMES,
  createDefaultGroup,
  ensureStudentRows,
  inferLevelFromGroupName,
  inferLevelIndexFromGroupName,
  isFirstYearGroup,
} from './defaults';
import {
  AcquisEvaluationData,
  AcquisRecord,
  AssessmentData,
  AssessmentDomain,
  AssessmentGridKind,
  AssessmentGridRecord,
  AssessmentLevel,
  AssessmentPageView,
  AssessmentPrintScope,
  ContinuousEvaluationSettings,
  ContinuousSheetRecord,
  ContinuousStudentScores,
  CoverInfo,
  GridHeaderFooter,
  GridLayout,
  GroupData,
  LegendHeader,
  LegendItem,
  MonthConfig,
  NotebookColorTheme,
  NotebookData,
  NotebookMode,
  PageView,
  PedagogicalAssignedClassRow,
  PedagogicalData,
  PedagogicalExemptRow,
  PedagogicalInventoryRow,
  PedagogicalMunicipalityData,
  PedagogicalPageView,
  PedagogicalPrintScope,
  PedagogicalScheduleRow,
  PedagogicalSchoolCard,
  PedagogicalSchoolMapData,
  PedagogicalTeacherCard,
  PrintScope,
  PrintSettings,
  TeacherAccountProfile,
  TeacherAccountsStore,
} from './types';

export default function App() {
  const [accountsStore, setAccountsStore] = useState<TeacherAccountsStore>(
    loadTeacherAccountsStore
  );
  const activeAccount = useMemo(
    () =>
      accountsStore.accounts.find((a) => a.id === accountsStore.activeAccountId) ||
      accountsStore.accounts[0],
    [accountsStore]
  );
  const data = activeAccount.data;

  const setData = (updater: NotebookData | ((prev: NotebookData) => NotebookData)) => {
    setAccountsStore((prevStore) => ({
      ...prevStore,
      accounts: prevStore.accounts.map((acc) =>
        acc.id === prevStore.activeAccountId
          ? {
              ...acc,
              updatedAt: new Date().toISOString(),
              data: typeof updater === 'function' ? updater(acc.data) : updater,
            }
          : acc
      ),
    }));
  };

  const [notebookMode, setNotebookMode] = useState<NotebookMode>('attendance');
  const [activeView, setActiveView] = useState<PageView>('cover');
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('info');
  const [assessmentPage, setAssessmentPage] = useState<AssessmentPageView>('assess-cover');
  const [assessmentSidebarTab, setAssessmentSidebarTab] =
    useState<AssessmentSidebarTab>('covers');
  const [assessmentPrintScopeOverride, setAssessmentPrintScopeOverride] =
    useState<AssessmentPrintScope | null>(null);
  const [pedagogicalPage, setPedagogicalPage] = useState<PedagogicalPageView>('ped-cover');
  const [pedagogicalSidebarTab, setPedagogicalSidebarTab] =
    useState<PedagogicalSidebarTab>('covers');
  const [pedagogicalPrintScopeOverride, setPedagogicalPrintScopeOverride] =
    useState<PedagogicalPrintScope | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string>(
    () => data.groups[0]?.id || 'grp-1'
  );
  const [zoom, setZoom] = useState<number>(0.72);
  const [activeBrush, setActiveBrush] = useState<string | null>(
    () => data.legendItems[0]?.symbol || 'ح'
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [printScopeOverride, setPrintScopeOverride] = useState<PrintScope | null>(null);
  const [showAllMatchingCards, setShowAllMatchingCards] = useState<boolean>(false);
  const [colorThemeModalOpen, setColorThemeModalOpen] = useState<boolean>(false);
  const [accountsModalOpen, setAccountsModalOpen] = useState<boolean>(false);
  const [accountsModalMode, setAccountsModalMode] = useState<AccountsModalMode>('list');
  const [draftColorTheme, setDraftColorTheme] = useState<NotebookColorTheme | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);

  const savedColorTheme = useMemo(
    () => resolveColorTheme(data.colorTheme),
    [data.colorTheme]
  );
  const activeColorTheme = draftColorTheme || savedColorTheme;
  const themeCssVars = useMemo(
    () => getThemeCssVars(activeColorTheme),
    [activeColorTheme]
  );

  // Auto-persist every edit across isolated teacher accounts locally
  useEffect(() => {
    saveTeacherAccountsStore(accountsStore);
  }, [accountsStore]);

  const landscapeGroups = useMemo(
    () => data.groups.filter((g) => g.layout === 'landscape'),
    [data.groups]
  );
  const portraitGroups = useMemo(
    () => data.groups.filter((g) => g.layout === 'portrait'),
    [data.groups]
  );

  // Groups belonging to the currently opened grid orientation
  const viewMatchingGroups = useMemo(() => {
    if (activeView === 'landscape') return landscapeGroups;
    if (activeView === 'portrait') return portraitGroups;
    return data.groups;
  }, [activeView, landscapeGroups, portraitGroups, data.groups]);

  // Keep active group valid within the active grid orientation
  const activeGroup = useMemo(() => {
    const matchInView = viewMatchingGroups.find((g) => g.id === activeGroupId);
    if (matchInView) return matchInView;
    if (viewMatchingGroups.length > 0) return viewMatchingGroups[0];
    return data.groups.find((g) => g.id === activeGroupId) || data.groups[0];
  }, [viewMatchingGroups, data.groups, activeGroupId]);

  // Compute optimal zoom to fit A4 paper comfortably inside the preview stage
  const fitToStage = (
    view: PageView = activeView,
    mode: NotebookMode = notebookMode,
    assessView: AssessmentPageView = assessmentPage,
    acquisLayout: 'landscape' | 'portrait' = data.assessment?.acquis?.gridLayout ?? 'landscape'
  ) => {
    const el = stageRef.current;
    if (!el) return;
    const isLandscape =
      (mode === 'attendance' && view === 'landscape') ||
      (mode === 'assessment' &&
        (assessView === 'assess-acquis-key' ||
          (assessView === 'assess-acquis-grid' && acquisLayout !== 'portrait')));
    // Convert mm to px at 96dpi (1mm ≈ 3.7795px)
    const paperW = (isLandscape ? 297 : 210) * 3.7795;
    const paperH = (isLandscape ? 210 : 297) * 3.7795;
    const availW = Math.max(280, el.clientWidth - 48);
    const availH = Math.max(320, el.clientHeight - 88);
    const nextZoom = Math.min(availW / paperW, availH / paperH, 1.05);
    setZoom(Math.max(0.32, Number(nextZoom.toFixed(2))));
  };

  useEffect(() => {
    fitToStage(
      activeView,
      notebookMode,
      assessmentPage,
      data.assessment?.acquis?.gridLayout ?? 'landscape'
    );
    const handleResize = () =>
      fitToStage(
        activeView,
        notebookMode,
        assessmentPage,
        data.assessment?.acquis?.gridLayout ?? 'landscape'
      );
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeView, notebookMode, assessmentPage, pedagogicalPage, data.assessment?.acquis?.gridLayout]);

  // Sync sidebar tab & active group nicely when user switches preview page
  const handleSelectView = (view: PageView) => {
    setActiveView(view);
    if (view === 'cover') setSidebarTab('info');
    else if (view === 'legend') setSidebarTab('legend');
    else {
      setSidebarTab('groups');
      const matching = data.groups.filter((g) => g.layout === view);
      if (matching.length > 0 && !matching.some((g) => g.id === activeGroupId)) {
        setActiveGroupId(matching[0].id);
      }
    }
  };

  const handleSelectGroup = (id: string) => {
    setActiveGroupId(id);
    const target = data.groups.find((g) => g.id === id);
    if (target && (activeView === 'landscape' || activeView === 'portrait')) {
      setActiveView(target.layout);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  // Updaters
  const onUpdateCover = (patch: Partial<CoverInfo>) =>
    setData((prev) => ({ ...prev, cover: { ...prev.cover, ...patch } }));

  const onUpdateGridMeta = (patch: Partial<GridHeaderFooter>) =>
    setData((prev) => ({ ...prev, gridMeta: { ...prev.gridMeta, ...patch } }));

  const onUpdateLegendHeader = (patch: Partial<LegendHeader>) =>
    setData((prev) => ({ ...prev, legendHeader: { ...prev.legendHeader, ...patch } }));

  const onUpdateLegendItem = (id: string, patch: Partial<LegendItem>) =>
    setData((prev) => ({
      ...prev,
      legendItems: prev.legendItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));

  const onResetLegend = () =>
    setData((prev) => ({
      ...prev,
      legendHeader: INITIAL_NOTEBOOK_DATA.legendHeader,
      legendItems: DEFAULT_LEGEND_ITEMS,
    }));

  const onAddGroup = (layout: GridLayout) => {
    const newGrp = createDefaultGroup(
      `grp-${Date.now()}`,
      `فوج ${String(data.groups.length + 1).padStart(2, '0')}`,
      layout,
      40
    );
    setData((prev) => ({ ...prev, groups: [...prev.groups, newGrp] }));
    setActiveGroupId(newGrp.id);
    setActiveView(layout);
  };

  const onDuplicateGroup = (id: string) => {
    const source = data.groups.find((g) => g.id === id);
    if (!source) return;
    const copy: GroupData = {
      ...source,
      id: `grp-${Date.now()}`,
      name: source.name ? `${source.name} (نسخة)` : '',
      students: source.students.map((s, idx) => ({
        ...s,
        id: `s-${Date.now()}-${idx}`,
        marks: { ...s.marks },
      })),
    };
    setData((prev) => ({ ...prev, groups: [...prev.groups, copy] }));
    setActiveGroupId(copy.id);
  };

  const onDeleteGroup = (id: string) => {
    setData((prev) => {
      if (prev.groups.length <= 1) return prev;
      const next = prev.groups.filter((g) => g.id !== id);
      if (activeGroupId === id) {
        setActiveGroupId(next[0].id);
      }
      return { ...prev, groups: next };
    });
  };

  const onUpdateGroup = (id: string, patch: Partial<GroupData>) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) => {
        if (grp.id !== id) return grp;
        const rowCount = patch.rowCount ?? grp.rowCount;
        const students = ensureStudentRows(patch.students ?? grp.students, rowCount);
        return { ...grp, ...patch, rowCount, students };
      }),
    }));
  };

  const onUpdateStudentName = (groupId: string, studentId: string, name: string) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) =>
        grp.id !== groupId
          ? grp
          : {
              ...grp,
              students: grp.students.map((s) => (s.id === studentId ? { ...s, name } : s)),
            }
      ),
    }));
  };

  const onCellClick = (groupId: string, studentId: string, cellKey: string) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) =>
        grp.id !== groupId
          ? grp
          : {
              ...grp,
              students: grp.students.map((s) => {
                if (s.id !== studentId) return s;
                const current = s.marks[cellKey] || '';
                const nextMark =
                  activeBrush === null
                    ? ''
                    : current === activeBrush
                      ? ''
                      : activeBrush;
                const updatedMarks = { ...s.marks };
                if (nextMark) updatedMarks[cellKey] = nextMark;
                else delete updatedMarks[cellKey];
                return { ...s, marks: updatedMarks };
              }),
            }
      ),
    }));
  };

  const onBulkPasteNames = (groupId: string, text: string) => {
    const parsed = parsePastedStudentList(text);
    if (parsed.students.length === 0) return;

    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) => {
        if (grp.id !== groupId) return grp;
        const nextRowCount = Math.min(40, Math.max(20, parsed.students.length));
        const padded = ensureStudentRows(grp.students, nextRowCount);
        const students = padded.map((row, idx) => ({
          ...row,
          name: parsed.students[idx]?.name ?? row.name,
          birthDate: parsed.students[idx]?.birthDate ?? row.birthDate,
        }));
        return { ...grp, rowCount: nextRowCount, students };
      }),
    }));
  };

  const onImportGroupSpreadsheet = async (groupId: string, file: File) => {
    try {
      const result = await parseSpreadsheetFile(file);
      if (result.students.length === 0) {
        showToast('لم يتم العثور على أسماء تلاميذ في الملف المحدد.');
        return;
      }
      setData((prev) => ({
        ...prev,
        groups: prev.groups.map((grp) => {
          if (grp.id !== groupId) return grp;
          const nextRowCount = Math.min(40, Math.max(20, result.students.length));
          const padded = ensureStudentRows(grp.students, nextRowCount);
          const students = padded.map((row, idx) => ({
            ...row,
            name: result.students[idx]?.name ?? '',
            birthDate: result.students[idx]?.birthDate ?? row.birthDate,
          }));
          return { ...grp, rowCount: nextRowCount, students };
        }),
      }));
      showToast(`تم استيراد ${result.students.length} تلميذ إلى الفوج.`);
    } catch {
      showToast('تعذّر قراءة الملف. تأكد من أنه بصيغة Excel أو CSV صالحة.');
    }
  };

  const onImportBatchGroupsSpreadsheet = async (file: File) => {
    try {
      const result = await parseSpreadsheetFile(file);
      if (result.groups.length === 0 && result.students.length === 0) {
        showToast('لم يتم العثور على أفواج أو تلاميذ في الملف.');
        return;
      }
      const uid = Date.now().toString(36);
      const sourceGroups =
        result.groups.length > 0
          ? result.groups
          : [
              {
                name: file.name.replace(/\.[^.]+$/, '') || 'فوج مستورد',
                layout: 'landscape' as GridLayout,
                students: result.students,
              },
            ];

      const importedGroups: GroupData[] = sourceGroups.map((g, idx) => {
        const gid = `grp-${uid}-${idx + 1}`;
        const rowCount = Math.min(40, Math.max(20, g.students.length));
        const seeded = g.students.slice(0, 45).map((st, sIdx) => ({
          id: `${gid}-s-${sIdx + 1}`,
          name: st.name,
          birthDate: st.birthDate,
          marks: {},
        }));
        return {
          id: gid,
          name: g.name,
          layout: g.layout,
          rowCount,
          students: ensureStudentRows(seeded, rowCount),
        };
      });

      setData((prev) => {
        const onlyEmptyStarter =
          prev.groups.length === 1 &&
          prev.groups[0].students.every((s) => !s.name.trim());
        const nextGroups = onlyEmptyStarter
          ? importedGroups
          : [...prev.groups, ...importedGroups];
        const totalStudents = nextGroups.reduce(
          (sum, grp) => sum + grp.students.filter((s) => s.name.trim()).length,
          0
        );
        const curPed = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
        const nextAssignedClasses: PedagogicalAssignedClassRow[] = Array.from(
          { length: Math.max(8, nextGroups.length) },
          (_, i) => {
            const grp = nextGroups[i];
            if (!grp) {
              return {
                num: String(i + 1).padStart(2, '0'),
                level: '',
                section: '',
                group: '',
                studentsCount: '',
                notes: '',
              };
            }
            const plan = ANNUAL_PLANS[inferLevelIndexFromGroupName(grp.name)] || ANNUAL_PLANS[0];
            const count = grp.students.filter((s) => s.name.trim()).length;
            return {
              num: String(i + 1).padStart(2, '0'),
              level: plan.shortName,
              section: grp.name,
              group: grp.name,
              studentsCount: count > 0 ? String(count) : String(grp.rowCount),
              notes: '',
            };
          }
        );

        return {
          ...prev,
          groups: nextGroups,
          pedagogical: {
            ...curPed,
            teacherCard: {
              ...curPed.teacherCard,
              assignedGroupsCount: String(nextGroups.length),
              assignedClassesCount: String(nextGroups.length),
            },
            schoolCard: {
              ...curPed.schoolCard,
              classesCount: String(nextGroups.length),
              groupsCount: String(nextGroups.length),
              studentsCount: totalStudents > 0 ? String(totalStudents) : curPed.schoolCard.studentsCount,
            },
            assignedClasses: nextAssignedClasses,
          },
        };
      });

      setActiveGroupId(importedGroups[0].id);
      if (activeView === 'landscape' || activeView === 'portrait') {
        setActiveView(importedGroups[0].layout);
      }
      showToast(`تم استيراد ${importedGroups.length} أفواج ومزامنة الدفاتر.`);
    } catch {
      showToast('تعذّر قراءة ملف Excel / CSV.');
    }
  };

  const openTeacherAccountsModal = (mode: AccountsModalMode = 'list') => {
    setAccountsModalMode(mode);
    setAccountsModalOpen(true);
  };

  const handleSelectAccount = (accountId: string) => {
    const target = accountsStore.accounts.find((a) => a.id === accountId);
    if (!target) return;
    setAccountsStore((prev) => ({ ...prev, activeAccountId: accountId }));
    setActiveGroupId(target.data.groups[0]?.id || 'grp-1');
    setDraftColorTheme(null);
    setAccountsModalOpen(false);
    showToast(`تم فتح حساب الأستاذ: ${target.data.cover.teacherName || 'أستاذ'}`);
  };

  const handleCreateAccount = (input: NewTeacherNotebookInput) => {
    const generatedData = generateTeacherNotebookData(input);
    const now = new Date().toISOString();
    const newProfile: TeacherAccountProfile = {
      id: `teacher-${Date.now().toString(36)}`,
      createdAt: now,
      updatedAt: now,
      data: generatedData,
    };
    setAccountsStore((prev) => ({
      ...prev,
      activeAccountId: newProfile.id,
      accounts: [...prev.accounts, newProfile],
    }));
    setActiveGroupId(generatedData.groups[0]?.id || 'grp-1');
    setDraftColorTheme(null);
    setAccountsModalOpen(false);
    showToast(
      `تم إنشاء حساب الأستاذ «${generatedData.cover.teacherName}» وتوليد الدفاتر الثلاثة.`
    );
  };

  const handleUpdateAccountSettings = (
    accountId: string,
    settings: TeacherProfileSettingsInput
  ) => {
    setAccountsStore((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              updatedAt: new Date().toISOString(),
              data: applyTeacherProfileSettings(acc.data, settings),
            }
          : acc
      ),
    }));
    setDraftColorTheme(null);
    showToast('تم حفظ بطاقة الإعدادات ومزامنة الدفاتر الثلاثة.');
  };

  const handleDeleteAccount = (accountId: string) => {
    if (accountsStore.accounts.length <= 1) return;
    const remaining = accountsStore.accounts.filter((a) => a.id !== accountId);
    const nextActive =
      accountsStore.activeAccountId === accountId ? remaining[0] : activeAccount;
    setAccountsStore((prev) => {
      const prevDeleted = prev.deletedSeededIds || [];
      const nextDeleted =
        accountId === 'teacher-rebai' || accountId === 'teacher-nabti'
          ? Array.from(new Set([...prevDeleted, accountId]))
          : prevDeleted;
      return {
        ...prev,
        activeAccountId: nextActive.id,
        accounts: remaining,
        deletedSeededIds: nextDeleted,
      };
    });
    if (accountsStore.activeAccountId === accountId) {
      setActiveGroupId(nextActive.data.groups[0]?.id || 'grp-1');
    }
    showToast('تم حذف حساب الأستاذ.');
  };

  const onSortGroupNames = (groupId: string) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) => {
        if (grp.id !== groupId) return grp;
        const named = grp.students
          .filter((s) => s.name.trim())
          .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        const empty = grp.students.filter((s) => !s.name.trim());
        return { ...grp, students: [...named, ...empty] };
      }),
    }));
  };

  const onFillSampleNames = (groupId: string) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) => {
        if (grp.id !== groupId) return grp;
        const students = grp.students.map((s, idx) => ({
          ...s,
          name: SAMPLE_STUDENT_NAMES[idx] || '',
        }));
        return { ...grp, students };
      }),
    }));
  };

  const onClearGroupNames = (groupId: string) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) =>
        grp.id !== groupId
          ? grp
          : { ...grp, students: grp.students.map((s) => ({ ...s, name: '' })) }
      ),
    }));
  };

  const onClearGroupMarks = (groupId: string) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) =>
        grp.id !== groupId
          ? grp
          : { ...grp, students: grp.students.map((s) => ({ ...s, marks: {} })) }
      ),
    }));
  };

  const onFillSampleMarks = (groupId: string, layout: GridLayout) => {
    const syms = resolveSymbolMap(data.legendItems);
    const months = layout === 'landscape' ? data.landscapeMonths : data.portraitMonths;
    const demoMonths = months.slice(0, 4);

    setData((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) => {
        if (grp.id !== groupId) return grp;
        const hasNames = grp.students.some((s) => s.name.trim());
        const students = grp.students.map((s, rIdx) => {
          const name = hasNames ? s.name : SAMPLE_STUDENT_NAMES[rIdx] || '';
          if (!name.trim()) return { ...s, name };
          const nextMarks = { ...s.marks };
          demoMonths.forEach((m, mIdx) => {
            const count = Math.max(1, m.sessions);
            for (let si = 1; si <= count; si++) {
              const seed = (rIdx * 13 + mIdx * 7 + si * 5) % 20;
              const key = `${m.id}-${si}`;
              if (seed === 0 || (rIdx % 7 === 0 && seed < 4)) nextMarks[key] = syms.absent;
              else if (seed === 2) nextMarks[key] = syms.noKit;
              else if (rIdx === 4 && mIdx === 1) nextMarks[key] = syms.exempt;
              else if (seed === 19) nextMarks[key] = syms.bonus;
              else nextMarks[key] = syms.present;
            }
          });
          return { ...s, name, marks: nextMarks };
        });
        return { ...grp, students };
      }),
    }));
    showToast('تم إدراج بيانات حضور تجريبية لمعاينة الإحصائيات.');
  };

  const onUpdateMonth = (
    layout: GridLayout,
    monthId: string,
    patch: Partial<MonthConfig>
  ) => {
    const key = layout === 'landscape' ? 'landscapeMonths' : 'portraitMonths';
    setData((prev) => ({
      ...prev,
      [key]: prev[key].map((m) => (m.id === monthId ? { ...m, ...patch } : m)),
    }));
  };

  const onResetMonths = (layout: GridLayout) => {
    setData((prev) =>
      layout === 'landscape'
        ? { ...prev, landscapeMonths: DEFAULT_LANDSCAPE_MONTHS }
        : { ...prev, portraitMonths: DEFAULT_PORTRAIT_MONTHS }
    );
  };

  const onUpdatePrintSettings = (patch: Partial<PrintSettings>) =>
    setData((prev) => ({ ...prev, printSettings: { ...prev.printSettings, ...patch } }));

  const onExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-notebook-${data.cover.seasonYear.replace(/[^0-9]/g, '-') || 'backup'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as NotebookData;
        if (parsed && parsed.cover && Array.isArray(parsed.groups) && parsed.groups.length > 0) {
          const normalized = normalizeLoadedNotebookData(parsed);
          setData(normalized);
          setActiveGroupId(normalized.groups[0].id);
        } else {
          showToast('صيغة الملف غير صالحة.');
        }
      } catch {
        showToast('تعذّر قراءة ملف النسخة الاحتياطية.');
      }
    };
    reader.readAsText(file);
  };

  const onResetAll = () => {
    setData(INITIAL_NOTEBOOK_DATA);
    setActiveGroupId(INITIAL_NOTEBOOK_DATA.groups[0].id);
  };

  // ==================== ASSESSMENT NOTEBOOK STATE & HANDLERS ====================
  const assessment: AssessmentData = data.assessment || INITIAL_ASSESSMENT_DATA;
  const activeDomain: AssessmentDomain =
    assessment.domains.find((d) => d.id === assessment.activeDomainId) ||
    assessment.domains[0];
  const assessmentActiveGroup: GroupData =
    data.groups.find((g) => g.id === activeGroupId) || data.groups[0];

  const getAssessmentRecord = (
    groupId: string,
    domainId: string,
    kind: AssessmentGridKind
  ): AssessmentGridRecord => {
    const recKey = `${groupId}__${domainId}__${kind}`;
    return assessment.records[recKey] || { marks: {}, notes: {}, pageCounter: '1 / 1' };
  };

  const onUpdateAssessment = (patch: Partial<AssessmentData>) =>
    setData((prev) => ({
      ...prev,
      assessment: { ...(prev.assessment || INITIAL_ASSESSMENT_DATA), ...patch },
    }));

  const onUpdateAssessmentPrint = (patch: Partial<AssessmentData['printSettings']>) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      return {
        ...prev,
        assessment: { ...cur, printSettings: { ...cur.printSettings, ...patch } },
      };
    });

  const onUpdateAssessmentDomain = (domainId: string, patch: Partial<AssessmentDomain>) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      return {
        ...prev,
        assessment: {
          ...cur,
          domains: cur.domains.map((d) => (d.id === domainId ? { ...d, ...patch } : d)),
        },
      };
    });

  const onUpdateLevelCriterion = (
    levelIndex: number,
    domainId: string,
    critNum: number,
    patch: { name?: string; indicators?: string }
  ) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const overrides = { ...(cur.levelDomainOverrides || {}) };
      const key = `${levelIndex}__${domainId}`;
      const existing = overrides[key] || {};
      const existingCriteria = { ...(existing.criteria || {}) };
      existingCriteria[critNum] = { ...(existingCriteria[critNum] || {}), ...patch };
      overrides[key] = { ...existing, criteria: existingCriteria };
      return {
        ...prev,
        assessment: { ...cur, levelDomainOverrides: overrides },
      };
    });

  const onUpdateLevelFinalCompetency = (
    levelIndex: number,
    domainId: string,
    value: string
  ) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const overrides = { ...(cur.levelDomainOverrides || {}) };
      const key = `${levelIndex}__${domainId}`;
      overrides[key] = { ...(overrides[key] || {}), finalCompetency: value };
      return {
        ...prev,
        assessment: { ...cur, levelDomainOverrides: overrides },
      };
    });

  const onResetLevelOverrides = (levelIndex: number, domainId: string) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const overrides = { ...(cur.levelDomainOverrides || {}) };
      delete overrides[`${levelIndex}__${domainId}`];
      return {
        ...prev,
        assessment: { ...cur, levelDomainOverrides: overrides },
      };
    });

  const onToggleAssessmentCell = (
    groupId: string,
    domainId: string,
    kind: AssessmentGridKind,
    slotKey: string,
    level: AssessmentLevel
  ) => {
    const recKey = `${groupId}__${domainId}__${kind}`;
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const existing = cur.records[recKey] || { marks: {}, notes: {}, pageCounter: '1 / 1' };
      const nextMarks = { ...existing.marks };
      if (nextMarks[slotKey] === level) delete nextMarks[slotKey];
      else nextMarks[slotKey] = level;
      return {
        ...prev,
        assessment: {
          ...cur,
          records: { ...cur.records, [recKey]: { ...existing, marks: nextMarks } },
        },
      };
    });
  };

  const onUpdateAssessmentNote = (
    groupId: string,
    domainId: string,
    kind: AssessmentGridKind,
    studentId: string,
    note: string
  ) => {
    const recKey = `${groupId}__${domainId}__${kind}`;
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const existing = cur.records[recKey] || { marks: {}, notes: {}, pageCounter: '1 / 1' };
      return {
        ...prev,
        assessment: {
          ...cur,
          records: {
            ...cur.records,
            [recKey]: { ...existing, notes: { ...existing.notes, [studentId]: note } },
          },
        },
      };
    });
  };

  const onFillSampleAssessmentMarks = (
    groupId: string,
    domainId: string,
    kind: AssessmentGridKind
  ) => {
    const targetGrp = data.groups.find((g) => g.id === groupId);
    if (!targetGrp) return;
    const levels: AssessmentLevel[] = ['أ', 'ب', 'ج', 'د'];
    const recKey = `${groupId}__${domainId}__${kind}`;
    const marks: Record<string, AssessmentLevel> = {};
    targetGrp.students.slice(0, targetGrp.rowCount).forEach((st, rIdx) => {
      ['c1', 'c2', 'c3', 'c4', 'final'].forEach((slot, sIdx) => {
        const idx = (rIdx * 3 + sIdx * 5) % 10;
        const lv: AssessmentLevel = idx <= 3 ? levels[0] : idx <= 6 ? levels[1] : idx <= 8 ? levels[2] : levels[3];
        marks[`${st.id}__${slot}`] = lv;
      });
    });
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const existing = cur.records[recKey] || { marks: {}, notes: {}, pageCounter: '1 / 1' };
      return {
        ...prev,
        assessment: {
          ...cur,
          records: { ...cur.records, [recKey]: { ...existing, marks } },
        },
      };
    });
    showToast('تم إدراج تقديرات تقويم تجريبية لمعاينة الشبكة.');
  };

  const onClearAssessmentMarks = (
    groupId: string,
    domainId: string,
    kind: AssessmentGridKind
  ) => {
    const recKey = `${groupId}__${domainId}__${kind}`;
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      return {
        ...prev,
        assessment: {
          ...cur,
          records: {
            ...cur.records,
            [recKey]: { marks: {}, notes: {}, pageCounter: '1 / 1' },
          },
        },
      };
    });
    showToast('تم مسح تقديرات وملاحظات الشبكة الحالية.');
  };

  // ==================== CONTINUOUS EVALUATION (شبكة التقويم المستمر) HANDLERS ====================
  const continuous: ContinuousEvaluationSettings =
    assessment.continuous || INITIAL_CONTINUOUS_SETTINGS;

  const getContinuousKey = (groupId: string, fieldId: number) =>
    `${groupId}__f${fieldId}`;

  const getContinuousRecord = (
    groupId: string,
    fieldId: number
  ): ContinuousSheetRecord => {
    return (
      continuous.records[getContinuousKey(groupId, fieldId)] || { scores: {} }
    );
  };

  const onUpdateContinuous = (patch: Partial<ContinuousEvaluationSettings>) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curCont = cur.continuous || INITIAL_CONTINUOUS_SETTINGS;
      return {
        ...prev,
        assessment: {
          ...cur,
          continuous: { ...curCont, ...patch },
        },
      };
    });

  const onUpdateContinuousScore = (
    groupId: string,
    fieldId: number,
    studentId: string,
    section: 'behaviors' | 'skills',
    index: number,
    value: string
  ) => {
    const recKey = getContinuousKey(groupId, fieldId);
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curCont = cur.continuous || INITIAL_CONTINUOUS_SETTINGS;
      const existingRec = curCont.records[recKey] || { scores: {} };
      const existingStu: ContinuousStudentScores = existingRec.scores[studentId] || {
        behaviors: ['', '', '', ''],
        skills: ['', '', '', ''],
      };
      const nextSection = [...existingStu[section]] as [string, string, string, string];
      nextSection[index] = value;
      return {
        ...prev,
        assessment: {
          ...cur,
          continuous: {
            ...curCont,
            records: {
              ...curCont.records,
              [recKey]: {
                ...existingRec,
                scores: {
                  ...existingRec.scores,
                  [studentId]: { ...existingStu, [section]: nextSection },
                },
              },
            },
          },
        },
      };
    });
  };

  const onQuickFillContinuousColumn = (
    groupId: string,
    fieldId: number,
    section: 'behaviors' | 'skills',
    index: number,
    value: string
  ) => {
    const targetGrp = data.groups.find((g) => g.id === groupId);
    if (!targetGrp) return;
    const recKey = getContinuousKey(groupId, fieldId);
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curCont = cur.continuous || INITIAL_CONTINUOUS_SETTINGS;
      const existingRec = curCont.records[recKey] || { scores: {} };
      const nextScores: Record<string, ContinuousStudentScores> = {
        ...existingRec.scores,
      };
      targetGrp.students.slice(0, targetGrp.rowCount).forEach((st) => {
        if (!st || !st.name.trim()) return;
        const prevStu: ContinuousStudentScores = nextScores[st.id] || {
          behaviors: ['', '', '', ''],
          skills: ['', '', '', ''],
        };
        const nextArr = [...prevStu[section]] as [string, string, string, string];
        nextArr[index] = value;
        nextScores[st.id] = { ...prevStu, [section]: nextArr };
      });
      return {
        ...prev,
        assessment: {
          ...cur,
          continuous: {
            ...curCont,
            records: {
              ...curCont.records,
              [recKey]: { ...existingRec, scores: nextScores },
            },
          },
        },
      };
    });
    showToast('تم ملء العمود لجميع تلاميذ الفوج.');
  };

  const onUpdateContinuousNote = (
    groupId: string,
    fieldId: number,
    studentId: string,
    note: string
  ) => {
    const recKey = getContinuousKey(groupId, fieldId);
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curCont = cur.continuous || INITIAL_CONTINUOUS_SETTINGS;
      const existingRec = curCont.records[recKey] || { scores: {} };
      return {
        ...prev,
        assessment: {
          ...cur,
          continuous: {
            ...curCont,
            records: {
              ...curCont.records,
              [recKey]: {
                ...existingRec,
                notes: {
                  ...(existingRec.notes || {}),
                  [studentId]: note,
                },
              },
            },
          },
        },
      };
    });
  };

  const onFillSampleContinuous = (groupId: string) => {
    const targetGrp = data.groups.find((g) => g.id === groupId);
    if (!targetGrp) return;
    const fieldId = continuous.activeFieldId;
    const recKey = getContinuousKey(groupId, fieldId);
    const is1AP = isFirstYearGroup(targetGrp.name);
    const nextScores: Record<string, ContinuousStudentScores> = {};
    const nextNotes: Record<string, string> = {};

    if (is1AP) {
      const obsPool = ['أ', 'أ', 'ب', 'أ', 'ب', 'ج', 'أ', 'ب'];
      const notePool = [
        'مشاركة فعالة والتزام حسن بالتعليمات',
        'ينجز الوضعيات بتوازن وثبات',
        'تعاون جيد مع الزملاء ويحتاج تشجيعاً',
        'أداء ممتاز وانضباط مستمر داخل الفوج',
        'تحكم مقبول في الحركات الأساسية',
        'يحتاج مرافقة لتصحيح الوضعية',
      ];
      targetGrp.students.slice(0, targetGrp.rowCount).forEach((st, rIdx) => {
        if (!st || !st.name.trim()) return;
        nextScores[st.id] = {
          behaviors: [
            obsPool[(rIdx * 3) % obsPool.length],
            obsPool[(rIdx * 5 + 1) % obsPool.length],
            obsPool[(rIdx * 7 + 2) % obsPool.length],
            obsPool[(rIdx * 2 + 3) % obsPool.length],
          ],
          skills: [
            obsPool[(rIdx * 2 + 1) % obsPool.length],
            obsPool[(rIdx * 5 + 2) % obsPool.length],
            obsPool[(rIdx * 3 + 4) % obsPool.length],
            obsPool[(rIdx * 7) % obsPool.length],
          ],
        };
        nextNotes[st.id] = notePool[rIdx % notePool.length];
      });
    } else {
      const behPool = ['1', '0.75', '1', '0.5', '1', '0.75'];
      const skillPool = ['1.5', '1.25', '1', '1.5', '0.75', '1.25', '1.5'];
      targetGrp.students.slice(0, targetGrp.rowCount).forEach((st, rIdx) => {
        if (!st || !st.name.trim()) return;
        nextScores[st.id] = {
          behaviors: [
            behPool[(rIdx * 3) % behPool.length],
            behPool[(rIdx * 5 + 1) % behPool.length],
            behPool[(rIdx * 7 + 2) % behPool.length],
            behPool[(rIdx * 2 + 3) % behPool.length],
          ],
          skills: [
            skillPool[(rIdx * 3) % skillPool.length],
            skillPool[(rIdx * 5 + 2) % skillPool.length],
            skillPool[(rIdx * 7 + 1) % skillPool.length],
            skillPool[(rIdx * 2 + 4) % skillPool.length],
          ],
        };
      });
    }

    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curCont = cur.continuous || INITIAL_CONTINUOUS_SETTINGS;
      const existingRec = curCont.records[recKey] || { scores: {} };
      return {
        ...prev,
        assessment: {
          ...cur,
          continuous: {
            ...curCont,
            records: {
              ...curCont.records,
              [recKey]: is1AP
                ? { ...existingRec, scores: nextScores, notes: nextNotes }
                : { ...existingRec, scores: nextScores },
            },
          },
        },
      };
    });
    showToast(
      is1AP
        ? 'تم إدراج ملاحظات وصفية تجريبية للسنة الأولى.'
        : 'تم إدراج نقاط تجريبية لمعاينة حساب المعدل (/10).'
    );
  };

  const onClearContinuous = (groupId: string) => {
    const targetGrp = data.groups.find((g) => g.id === groupId);
    const is1AP = targetGrp ? isFirstYearGroup(targetGrp.name) : false;
    const fieldId = continuous.activeFieldId;
    const recKey = getContinuousKey(groupId, fieldId);
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curCont = cur.continuous || INITIAL_CONTINUOUS_SETTINGS;
      const existingRec = curCont.records[recKey] || { scores: {} };
      return {
        ...prev,
        assessment: {
          ...cur,
          continuous: {
            ...curCont,
            records: {
              ...curCont.records,
              [recKey]: { ...existingRec, scores: {}, notes: {} },
            },
          },
        },
      };
    });
    showToast(
      is1AP
        ? 'تم مسح ملاحظات شبكة السنة الأولى لهذا الفوج.'
        : 'تم مسح نقاط شبكة التقويم المستمر لهذا الفوج.'
    );
  };

  // ==================== 5AP ACQUIS EVALUATION (تقويم المكتسبات س5) HANDLERS ====================
  const acquis: AcquisEvaluationData = assessment.acquis || INITIAL_ACQUIS_DATA;
  const fifthYearGroups = useMemo(
    () => data.groups.filter((g) => isFifthYearGroup(g.name)),
    [data.groups]
  );

  const selectAssessmentPage = (page: AssessmentPageView) => {
    setAssessmentPage(page);
    if (
      (page === 'assess-acquis-key' || page === 'assess-acquis-grid') &&
      !isFifthYearGroup(assessmentActiveGroup.name) &&
      fifthYearGroups.length > 0
    ) {
      setActiveGroupId(fifthYearGroups[0].id);
    }
  };

  const getAcquisRecord = (groupId: string): AcquisRecord => {
    return acquis.records[groupId] || { marks: {} };
  };

  const onUpdateAcquis = (patch: Partial<AcquisEvaluationData>) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curAcquis = cur.acquis || INITIAL_ACQUIS_DATA;
      return {
        ...prev,
        assessment: {
          ...cur,
          acquis: { ...curAcquis, ...patch },
        },
      };
    });

  const onUpdateAcquisCriterion = (
    critNum: number,
    patch: { name?: string; indicators?: string[] }
  ) =>
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curAcquis = cur.acquis || INITIAL_ACQUIS_DATA;
      return {
        ...prev,
        assessment: {
          ...cur,
          acquis: {
            ...curAcquis,
            criteria: curAcquis.criteria.map((c) =>
              c.num === critNum ? { ...c, ...patch } : c
            ),
          },
        },
      };
    });

  const onResetAcquis = () => {
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curAcquis = cur.acquis || INITIAL_ACQUIS_DATA;
      return {
        ...prev,
        assessment: {
          ...cur,
          acquis: {
            ...INITIAL_ACQUIS_DATA,
            records: curAcquis.records,
          },
        },
      };
    });
    showToast('تمت استعادة المعايير والمؤشرات الرسمية للسنة الخامسة.');
  };

  const onToggleAcquisCell = (
    groupId: string,
    slotKey: string,
    level: AssessmentLevel
  ) => {
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curAcquis = cur.acquis || INITIAL_ACQUIS_DATA;
      const existing = curAcquis.records[groupId] || { marks: {} };
      const nextMarks = { ...existing.marks };
      if (nextMarks[slotKey] === level) delete nextMarks[slotKey];
      else nextMarks[slotKey] = level;
      return {
        ...prev,
        assessment: {
          ...cur,
          acquis: {
            ...curAcquis,
            records: {
              ...curAcquis.records,
              [groupId]: { ...existing, marks: nextMarks },
            },
          },
        },
      };
    });
  };

  const onCycleAcquisFinalGrade = (
    groupId: string,
    studentId: string,
    current: AssessmentLevel | null
  ) => {
    const order: AssessmentLevel[] = ['أ', 'ب', 'ج', 'د'];
    const finalKey = `${studentId}__final`;
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curAcquis = cur.acquis || INITIAL_ACQUIS_DATA;
      const existing = curAcquis.records[groupId] || { marks: {} };
      const nextMarks = { ...existing.marks };
      const hasManual = Boolean(nextMarks[finalKey]);

      if (!current) {
        nextMarks[finalKey] = 'أ';
      } else {
        const idx = order.indexOf(current);
        if (hasManual && idx === order.length - 1) {
          delete nextMarks[finalKey];
        } else {
          nextMarks[finalKey] = order[(idx + 1) % order.length];
        }
      }

      return {
        ...prev,
        assessment: {
          ...cur,
          acquis: {
            ...curAcquis,
            records: {
              ...curAcquis.records,
              [groupId]: { ...existing, marks: nextMarks },
            },
          },
        },
      };
    });
  };

  const onFillSampleAcquis = (groupId: string) => {
    const targetGrp = data.groups.find((g) => g.id === groupId);
    if (!targetGrp) return;
    const levels: AssessmentLevel[] = ['أ', 'ب', 'ج', 'د'];
    const marks: Record<string, AssessmentLevel> = {};
    targetGrp.students.slice(0, targetGrp.rowCount).forEach((st, rIdx) => {
      if (!st || !st.name.trim()) return;
      ['c1', 'c2', 'c3', 'c4', 'c5'].forEach((slot, sIdx) => {
        const idx = (rIdx * 3 + sIdx * 5) % 12;
        const lv: AssessmentLevel =
          idx <= 4 ? levels[0] : idx <= 8 ? levels[1] : idx <= 10 ? levels[2] : levels[3];
        marks[`${st.id}__${slot}`] = lv;
      });
    });
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curAcquis = cur.acquis || INITIAL_ACQUIS_DATA;
      return {
        ...prev,
        assessment: {
          ...cur,
          acquis: {
            ...curAcquis,
            records: {
              ...curAcquis.records,
              [groupId]: { marks },
            },
          },
        },
      };
    });
    showToast('تم إدراج تقديرات تجريبية لشبكة تقويم المكتسبات.');
  };

  const onClearAcquis = (groupId: string) => {
    setData((prev) => {
      const cur = prev.assessment || INITIAL_ASSESSMENT_DATA;
      const curAcquis = cur.acquis || INITIAL_ACQUIS_DATA;
      return {
        ...prev,
        assessment: {
          ...cur,
          acquis: {
            ...curAcquis,
            records: {
              ...curAcquis.records,
              [groupId]: { marks: {} },
            },
          },
        },
      };
    });
    showToast('تم مسح تقديرات شبكة المكتسبات لهذا الفوج.');
  };

  // ==================== PEDAGOGICAL NOTEBOOK (الدفتر البيداغوجي) HANDLERS ====================
  const pedagogical: PedagogicalData = data.pedagogical || INITIAL_PEDAGOGICAL_DATA;

  const onUpdatePedagogical = (patch: Partial<PedagogicalData>) =>
    setData((prev) => ({
      ...prev,
      pedagogical: { ...(prev.pedagogical || INITIAL_PEDAGOGICAL_DATA), ...patch },
    }));

  const onUpdateTeacherCard = (patch: Partial<PedagogicalTeacherCard>) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      return {
        ...prev,
        pedagogical: {
          ...cur,
          teacherCard: { ...cur.teacherCard, ...patch },
        },
      };
    });

  const onUpdateSchoolCard = (patch: Partial<PedagogicalSchoolCard>) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      return {
        ...prev,
        pedagogical: {
          ...cur,
          schoolCard: { ...cur.schoolCard, ...patch },
        },
      };
    });

  const onUpdateSchoolMap = (patch: Partial<PedagogicalSchoolMapData>) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      return {
        ...prev,
        pedagogical: {
          ...cur,
          schoolMap: { ...cur.schoolMap, ...patch },
        },
      };
    });

  const onUpdatePedagogicalPrint = (patch: Partial<PedagogicalData['printSettings']>) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      return {
        ...prev,
        pedagogical: {
          ...cur,
          printSettings: { ...cur.printSettings, ...patch },
        },
      };
    });

  const onUpdateScheduleCell = (
    rowIdx: number,
    field: keyof PedagogicalScheduleRow,
    value: string
  ) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      const rows = [...cur.scheduleRows];
      rows[rowIdx] = { ...rows[rowIdx], [field]: value };
      return { ...prev, pedagogical: { ...cur, scheduleRows: rows } };
    });

  const onUpdateAssignedCell = (
    rowIdx: number,
    field: keyof PedagogicalAssignedClassRow,
    value: string
  ) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      const rows = [...cur.assignedClasses];
      rows[rowIdx] = { ...rows[rowIdx], [field]: value };
      return { ...prev, pedagogical: { ...cur, assignedClasses: rows } };
    });

  const onUpdateInventoryRow = (
    rowIdx: number,
    patch: Partial<PedagogicalInventoryRow>
  ) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      const rows = [...cur.inventoryRows];
      rows[rowIdx] = { ...rows[rowIdx], ...patch };
      return { ...prev, pedagogical: { ...cur, inventoryRows: rows } };
    });

  const onUpdateExemptRow = (
    rowIdx: number,
    patch: Partial<PedagogicalExemptRow>
  ) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      const rows = [...cur.exemptRows];
      rows[rowIdx] = { ...rows[rowIdx], ...patch };
      return { ...prev, pedagogical: { ...cur, exemptRows: rows } };
    });

  const onUpdateMunicipality = (patch: Partial<PedagogicalMunicipalityData>) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      return {
        ...prev,
        pedagogical: {
          ...cur,
          municipality: { ...cur.municipality, ...patch },
        },
      };
    });

  const onUpdateMunicipalitySquadStudent = (
    squadIdx: number,
    slotIdx: number,
    name: string
  ) =>
    setData((prev) => {
      const cur = prev.pedagogical || INITIAL_PEDAGOGICAL_DATA;
      const nextSquads = cur.municipality.squads.map((sq, idx) => {
        if (idx !== squadIdx) return sq;
        const copy = [...sq];
        copy[slotIdx] = name;
        return copy;
      }) as [string[], string[], string[], string[]];
      return {
        ...prev,
        pedagogical: {
          ...cur,
          municipality: { ...cur.municipality, squads: nextSquads },
        },
      };
    });

  const onSyncAssignedClassesFromGroups = () => {
    const nextRows: PedagogicalAssignedClassRow[] = Array.from({ length: 8 }, (_, idx) => {
      const grp = data.groups[idx];
      if (!grp) {
        return {
          num: String(idx + 1).padStart(2, '0'),
          level: '',
          section: '',
          group: '',
          studentsCount: '',
          notes: '',
        };
      }
      const actualCount = grp.students.filter((s) => s.name && s.name.trim()).length || grp.rowCount;
      return {
        num: String(idx + 1).padStart(2, '0'),
        level: inferLevelFromGroupName(grp.name).replace(' ابتدائي', ''),
        section: grp.name,
        group: `فوج ${idx + 1}`,
        studentsCount: String(actualCount),
        notes: grp.layout === 'landscape' ? 'نظام كلي' : 'نظام مختصر',
      };
    });
    onUpdatePedagogical({ assignedClasses: nextRows });
    showToast('تم استيراد الأفواج المسندة وعدد تلاميذها إلى الجدول.');
  };

  const onSyncSchoolStatsFromGroups = () => {
    const totalStudents = data.groups.reduce(
      (sum, g) => sum + (g.students.filter((s) => s.name && s.name.trim()).length || g.rowCount),
      0
    );
    onUpdateSchoolCard({
      groupsCount: String(data.groups.length),
      classesCount: String(data.groups.length),
      studentsCount: String(totalStudents),
    });
    showToast('تمت مزامنة بيانات المدرسة والأستاذ والإحصائيات.');
  };

  const onSyncExemptFromAttendance = () => {
    const syms = resolveSymbolMap(data.legendItems);
    const exemptList: PedagogicalExemptRow[] = [];
    data.groups.forEach((grp) => {
      grp.students.forEach((st) => {
        if (st.name.trim() && Object.values(st.marks).includes(syms.exempt)) {
          exemptList.push({
            studentName: st.name,
            section: grp.name,
            notes: 'إعفاء طبي مسجل',
          });
        }
      });
    });
    const padded = Array.from({ length: 18 }, (_, i) => exemptList[i] || { studentName: '', section: '', notes: '' });
    onUpdatePedagogical({ exemptRows: padded });
    showToast(
      exemptList.length > 0
        ? `تم جلب ${exemptList.length} تلميذ(ة) معفى من دفتر الغياب.`
        : 'لا توجد حالات إعفاء (م) مسجلة حالياً في دفتر الغياب.'
    );
  };

  const onDistributeGroupToMunicipality = (groupId: string) => {
    const grp = data.groups.find((g) => g.id === groupId);
    if (!grp) return;
    const named = grp.students
      .slice(0, grp.rowCount)
      .map((s) => s.name.trim())
      .filter(Boolean);
    const squads: [string[], string[], string[], string[]] = [
      Array.from({ length: 10 }, () => ''),
      Array.from({ length: 10 }, () => ''),
      Array.from({ length: 10 }, () => ''),
      Array.from({ length: 10 }, () => ''),
    ];
    named.slice(0, 40).forEach((name, idx) => {
      const squadIdx = idx % 4;
      const slotIdx = Math.floor(idx / 4);
      if (slotIdx < 10) squads[squadIdx][slotIdx] = name;
    });
    const syms = resolveSymbolMap(data.legendItems);
    const exemptCount = grp.students
      .slice(0, grp.rowCount)
      .filter((s) => s.name.trim() && Object.values(s.marks).includes(syms.exempt)).length;

    onUpdateMunicipality({
      groupLabel: grp.name,
      sectionName: grp.name,
      exemptCount: exemptCount > 0 ? String(exemptCount) : '',
      squads,
    });
    showToast(`تم توزيع تلاميذ «${grp.name}» بالتساوي على الأفواج الأربعة.`);
  };

  const onClearMunicipality = () => {
    onUpdateMunicipality({
      groupLabel: '',
      femalesCount: '',
      exemptCount: '',
      sectionName: '',
      malesCount: '',
      equipmentManager: '',
      squads: [
        Array.from({ length: 10 }, () => ''),
        Array.from({ length: 10 }, () => ''),
        Array.from({ length: 10 }, () => ''),
        Array.from({ length: 10 }, () => ''),
      ],
    });
    showToast('تم مسح بيانات استمارة البلدية التربوية.');
  };

  const onFillSampleInventory = () => {
    const qtyPool = ['8', '6', '4', '10', '6', '24', '16', '3', '2', '8', '2', '30', '15', '10', '2', '4', '', '', '', ''];
    const condPool = ['جيدة', 'جيدة', 'ممتازة', 'جيدة', 'متوسطة', 'ممتازة', 'جيدة', 'جيدة', 'ممتازة', 'جيدة', 'ممتازة', 'جيدة', 'جيدة', 'متوسطة', 'جيدة', 'جيدة', '', '', '', ''];
    const next = pedagogical.inventoryRows.map((r, i) => ({
      ...r,
      quantity: qtyPool[i] ?? '',
      condition: condPool[i] ?? '',
    }));
    onUpdatePedagogical({ inventoryRows: next });
    showToast('تم إدراج كميات وحالات تجريبية لبطاقة جرد العتاد الرياضي.');
  };

  const onClearInventory = () => {
    const next = pedagogical.inventoryRows.map((r) => ({
      ...r,
      quantity: '',
      condition: '',
      notes: '',
    }));
    onUpdatePedagogical({ inventoryRows: next });
    showToast('تم مسح كميات وحالات جرد العتاد الرياضي.');
  };

  const handlePrintPedagogical = (scope: PedagogicalPrintScope) => {
    setPedagogicalPrintScopeOverride(scope);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setPedagogicalPrintScopeOverride(null), 300);
    }, 120);
  };

  const handlePrintAssessment = (scope: AssessmentPrintScope) => {
    setAssessmentPrintScopeOverride(scope);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setAssessmentPrintScopeOverride(null), 300);
    }, 120);
  };

  const handlePrint = (scope?: PrintScope) => {
    const effective = scope || data.printSettings.printScope;
    setPrintScopeOverride(effective);
    // Allow React to flush the print-only container before opening print dialog
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setPrintScopeOverride(null), 300);
    }, 120);
  };

  const effectivePrintScope = printScopeOverride || data.printSettings.printScope;
  const effectiveAssessPrintScope: AssessmentPrintScope =
    assessmentPrintScopeOverride || 'assess-full';
  const effectivePedPrintScope: PedagogicalPrintScope =
    pedagogicalPrintScopeOverride || 'ped-full';

  const acquisGridLayout: 'landscape' | 'portrait' = acquis.gridLayout ?? 'landscape';

  // Dimensions for wrapper sizing so CSS transform: scale() reserves exact scroll area
  const isCurrentLandscape =
    (notebookMode === 'attendance' && activeView === 'landscape') ||
    (notebookMode === 'assessment' &&
      (assessmentPage === 'assess-acquis-key' ||
        (assessmentPage === 'assess-acquis-grid' && acquisGridLayout !== 'portrait')));
  const paperWidthPx = (isCurrentLandscape ? 297 : 210) * 3.7795;
  const paperHeightPx = (isCurrentLandscape ? 210 : 297) * 3.7795;

  const isGridView =
    notebookMode === 'attendance' && (activeView === 'landscape' || activeView === 'portrait');
  const isAssessmentGridView =
    notebookMode === 'assessment' &&
    (assessmentPage === 'assess-diagnostic' || assessmentPage === 'assess-summative');
  const isContinuousView =
    notebookMode === 'assessment' && assessmentPage === 'assess-continuous';
  const isAcquisView =
    notebookMode === 'assessment' &&
    (assessmentPage === 'assess-acquis-key' || assessmentPage === 'assess-acquis-grid');
  const activeContinuousRecord = getContinuousRecord(
    assessmentActiveGroup.id,
    continuous.activeFieldId
  );
  const activeAcquisRecord = getAcquisRecord(assessmentActiveGroup.id);
  const currentAssessKind: AssessmentGridKind =
    assessmentPage === 'assess-summative' ? 'summative' : 'diagnostic';
  const activeAssessRecord = getAssessmentRecord(
    assessmentActiveGroup.id,
    activeDomain.id,
    currentAssessKind
  );

  return (
    <div
      dir="rtl"
      style={themeCssVars}
      className="min-h-screen flex flex-col bg-[#eef3f8] text-slate-900"
    >
      {/* ==================== TOP BAR (3 Zones, Single Line) ==================== */}
      <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-slate-200 flex items-center justify-between gap-4 px-4 lg:px-6 shrink-0">
        {/* Zone 1: Compact Notebook Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 shrink-0">
          <button
            type="button"
            onClick={() => setNotebookMode('pedagogical')}
            className={`px-2.5 py-1.5 rounded-md font-display font-black text-xs transition-all whitespace-nowrap cursor-pointer ${
              notebookMode === 'pedagogical'
                ? 'bg-white text-[#0b3c85] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            الدفتر البيداغوجي
          </button>
          <button
            type="button"
            onClick={() => setNotebookMode('attendance')}
            className={`px-2.5 py-1.5 rounded-md font-display font-black text-xs transition-all whitespace-nowrap cursor-pointer ${
              notebookMode === 'attendance'
                ? 'bg-white text-[#0b3c85] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            دفتر الغياب
          </button>
          <button
            type="button"
            onClick={() => setNotebookMode('assessment')}
            className={`px-2.5 py-1.5 rounded-md font-display font-black text-xs transition-all whitespace-nowrap cursor-pointer ${
              notebookMode === 'assessment'
                ? 'bg-white text-[#0b3c85] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            دفتر التقويم والتقييم
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        {notebookMode === 'attendance' ? (
          <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600">
            {(
              [
                { id: 'cover', label: 'الغلاف' },
                { id: 'legend', label: 'مفتاح الرموز' },
                { id: 'landscape', label: 'الشبكة الأفقية' },
                { id: 'portrait', label: 'الشبكة العمودية' },
              ] as const
            ).map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectView(item.id)}
                  className={`relative py-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#0b4da2]' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#0b4da2] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>
        ) : notebookMode === 'assessment' ? (
          <nav className="hidden md:flex items-center gap-4 text-sm font-bold text-slate-600">
            {(
              [
                { id: 'assess-cover', label: 'الغلاف' },
                { id: 'assess-key', label: 'مفتاح الشبكة' },
                { id: 'assess-diagnostic', label: 'التقويم التشخيصي' },
                { id: 'assess-summative', label: 'التقويم التحصيلي' },
                { id: 'assess-continuous', label: 'التقويم المستمر' },
                { id: 'assess-acquis-grid', label: 'تقويم المكتسبات س5' },
              ] as const
            ).map((item) => {
              const active =
                assessmentPage === item.id ||
                (item.id === 'assess-cover' &&
                  (assessmentPage === 'assess-analytic-cover' ||
                    assessmentPage === 'assess-continuous-cover')) ||
                (item.id === 'assess-acquis-grid' && assessmentPage === 'assess-acquis-key');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    selectAssessmentPage(item.id);
                    if (item.id === 'assess-cover') setAssessmentSidebarTab('covers');
                    else if (item.id === 'assess-key') setAssessmentSidebarTab('domains');
                    else setAssessmentSidebarTab('groups');
                  }}
                  className={`relative py-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#0b4da2]' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#0b4da2] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>
        ) : (
          <nav className="hidden md:flex items-center gap-4 text-sm font-bold text-slate-600">
            {(
              [
                {
                  id: 'ped-cover' as PedagogicalPageView,
                  label: 'الغلاف والاستفتاح',
                  matches: ['ped-cover', 'ped-basmala'],
                  tab: 'covers' as PedagogicalSidebarTab,
                },
                {
                  id: 'ped-teacher' as PedagogicalPageView,
                  label: 'الأستاذ والمدرسة',
                  matches: ['ped-teacher', 'ped-school', 'ped-school-map'],
                  tab: 'profiles' as PedagogicalSidebarTab,
                },
                {
                  id: 'ped-schedule' as PedagogicalPageView,
                  label: 'التوقيت والأقسام',
                  matches: ['ped-schedule'],
                  tab: 'tables' as PedagogicalSidebarTab,
                },
                {
                  id: 'ped-inventory' as PedagogicalPageView,
                  label: 'العتاد والمعفيين',
                  matches: ['ped-inventory', 'ped-exempt'],
                  tab: 'tables' as PedagogicalSidebarTab,
                },
                {
                  id: 'ped-municipality-sheet' as PedagogicalPageView,
                  label: 'البلديات التربوية',
                  matches: ['ped-municipality-cover', 'ped-municipality-sheet'],
                  tab: 'tables' as PedagogicalSidebarTab,
                },
              ] as const
            ).map((item) => {
              const active = (item.matches as readonly string[]).includes(pedagogicalPage);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPedagogicalPage(item.id);
                    setPedagogicalSidebarTab(item.tab);
                  }}
                  className={`relative py-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#0b4da2]' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#0b4da2] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: Primary Action & Teacher Switcher */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openTeacherAccountsModal('list')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-[#0b4da2]/40 text-xs font-bold text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="حسابات الأساتذة وإضافة أستاذ جديد"
          >
            <Users className="w-4 h-4 text-[#0b4da2] shrink-0" />
            <span className="max-w-[135px] truncate">
              {data.cover.teacherName.trim() || 'حساب الأستاذ'}
            </span>
            {accountsStore.accounts.length > 1 && (
              <span className="text-[11px] font-black text-[#0b4da2] tabular-nums">
                ({accountsStore.accounts.length})
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => openTeacherAccountsModal('edit')}
            className="p-2 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-[#0b4da2]/40 text-slate-700 hover:text-[#0b4da2] transition-colors shrink-0 cursor-pointer"
            title="بطاقة إعدادات الأستاذ والمؤسسة"
            aria-label="بطاقة إعدادات الأستاذ والمؤسسة"
          >
            <Settings2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            aria-label="فتح لوحة التعديل"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>تعديل</span>
          </button>
          <button
            type="button"
            onClick={() =>
              notebookMode === 'attendance'
                ? handlePrint('full')
                : notebookMode === 'assessment'
                  ? handlePrintAssessment('assess-full')
                  : handlePrintPedagogical('ped-full')
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>طباعة / PDF</span>
          </button>
        </div>
      </header>

      {/* Mobile page switcher row */}
      <div className="no-print md:hidden flex items-center gap-1 overflow-x-auto px-3 py-2 bg-white border-b border-slate-200">
        {notebookMode === 'attendance'
          ? (
              [
                { id: 'cover', label: 'الغلاف' },
                { id: 'legend', label: 'مفتاح الرموز' },
                { id: 'landscape', label: 'أفقي' },
                { id: 'portrait', label: 'عمودي' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap shrink-0 ${
                  activeView === item.id ? 'bg-sky-50 text-[#0b4da2]' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))
          : notebookMode === 'assessment'
            ? (
                [
                  { id: 'assess-cover', label: 'الغلاف' },
                  { id: 'assess-key', label: 'مفتاح الشبكة' },
                  { id: 'assess-diagnostic', label: 'التشخيصي' },
                  { id: 'assess-summative', label: 'التحصيلي' },
                  { id: 'assess-continuous', label: 'المستمر' },
                  { id: 'assess-acquis-grid', label: 'مكتسبات س5' },
                ] as const
              ).map((item) => {
                const active =
                  assessmentPage === item.id ||
                  (item.id === 'assess-acquis-grid' && assessmentPage === 'assess-acquis-key');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectAssessmentPage(item.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap shrink-0 ${
                      active ? 'bg-sky-50 text-[#0b4da2]' : 'text-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })
            : (
                [
                  { id: 'ped-cover', label: 'الغلاف' },
                  { id: 'ped-basmala', label: 'الاستفتاح' },
                  { id: 'ped-teacher', label: 'الأستاذ' },
                  { id: 'ped-school', label: 'المدرسة' },
                  { id: 'ped-school-map', label: 'المخطط' },
                  { id: 'ped-schedule', label: 'التوقيت' },
                  { id: 'ped-inventory', label: 'العتاد' },
                  { id: 'ped-exempt', label: 'المعفيين' },
                  { id: 'ped-municipality-cover', label: 'غلاف البلديات' },
                  { id: 'ped-municipality-sheet', label: 'البلدية التربوية' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPedagogicalPage(item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap shrink-0 ${
                    pedagogicalPage === item.id ? 'bg-sky-50 text-[#0b4da2]' : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
      </div>

      {/* Inline Notification Toast */}
      {toast && (
        <div className="no-print fixed bottom-5 left-5 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      {/* ==================== MAIN TWO-ZONE WORKSPACE ==================== */}
      <div className="no-print flex-1 flex min-h-0 h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Desktop Right Sidebar (Editor Controls) */}
        <div className="hidden lg:block w-[360px] xl:w-[390px] shrink-0 h-full">
          {notebookMode === 'attendance' ? (
            <EditorSidebar
              data={data}
              activeTab={sidebarTab}
              setActiveTab={setSidebarTab}
              activeGroup={activeGroup}
              setActiveGroupId={handleSelectGroup}
              activeView={activeView}
              onUpdateCover={onUpdateCover}
              onUpdateGridMeta={onUpdateGridMeta}
              onUpdateLegendHeader={onUpdateLegendHeader}
              onUpdateLegendItem={onUpdateLegendItem}
              onResetLegend={onResetLegend}
              onAddGroup={onAddGroup}
              onDuplicateGroup={onDuplicateGroup}
              onDeleteGroup={onDeleteGroup}
              onUpdateGroup={onUpdateGroup}
              onBulkPasteNames={onBulkPasteNames}
              onImportGroupSpreadsheet={onImportGroupSpreadsheet}
              onImportBatchGroupsSpreadsheet={onImportBatchGroupsSpreadsheet}
              onSortGroupNames={onSortGroupNames}
              onFillSampleNames={onFillSampleNames}
              onClearGroupNames={onClearGroupNames}
              onClearGroupMarks={onClearGroupMarks}
              onUpdateMonth={onUpdateMonth}
              onResetMonths={onResetMonths}
              onUpdatePrintSettings={onUpdatePrintSettings}
              onExportJSON={onExportJSON}
              onImportJSON={onImportJSON}
              onResetAll={onResetAll}
              onTriggerPrint={handlePrint}
              onOpenTeacherSettings={() => openTeacherAccountsModal('edit')}
            />
          ) : notebookMode === 'assessment' ? (
            <AssessmentSidebar
              cover={data.cover}
              groups={data.groups}
              activeGroup={assessmentActiveGroup}
              setActiveGroupId={setActiveGroupId}
              assessment={assessment}
              activeDomain={activeDomain}
              activePage={assessmentPage}
              setActivePage={selectAssessmentPage}
              activeTab={assessmentSidebarTab}
              setActiveTab={setAssessmentSidebarTab}
              printSettings={data.printSettings}
              onUpdateCover={onUpdateCover}
              onUpdateAssessment={onUpdateAssessment}
              onUpdateContinuous={onUpdateContinuous}
              onUpdateAssessmentPrint={onUpdateAssessmentPrint}
              onUpdatePrintSettings={onUpdatePrintSettings}
              onUpdateDomain={onUpdateAssessmentDomain}
              onUpdateLevelCriterion={onUpdateLevelCriterion}
              onUpdateLevelFinalCompetency={onUpdateLevelFinalCompetency}
              onResetLevelOverrides={onResetLevelOverrides}
              onUpdateAcquis={onUpdateAcquis}
              onUpdateAcquisCriterion={onUpdateAcquisCriterion}
              onResetAcquis={onResetAcquis}
              onFillSampleMarks={onFillSampleAssessmentMarks}
              onClearMarks={onClearAssessmentMarks}
              onFillSampleContinuous={onFillSampleContinuous}
              onClearContinuous={onClearContinuous}
              onFillSampleAcquis={onFillSampleAcquis}
              onClearAcquis={onClearAcquis}
              onTriggerPrint={handlePrintAssessment}
            />
          ) : (
            <PedagogicalSidebar
              cover={data.cover}
              groups={data.groups}
              pedagogical={pedagogical}
              activePage={pedagogicalPage}
              setActivePage={setPedagogicalPage}
              activeTab={pedagogicalSidebarTab}
              setActiveTab={setPedagogicalSidebarTab}
              printSettings={data.printSettings}
              onUpdateCover={onUpdateCover}
              onUpdatePedagogical={onUpdatePedagogical}
              onUpdateTeacherCard={onUpdateTeacherCard}
              onUpdateSchoolCard={onUpdateSchoolCard}
              onUpdateSchoolMap={onUpdateSchoolMap}
              onUpdatePedagogicalPrint={onUpdatePedagogicalPrint}
              onUpdatePrintSettings={onUpdatePrintSettings}
              onSyncAssignedClassesFromGroups={onSyncAssignedClassesFromGroups}
              onSyncSchoolStatsFromGroups={onSyncSchoolStatsFromGroups}
              onSyncExemptFromAttendance={onSyncExemptFromAttendance}
              onDistributeGroupToMunicipality={onDistributeGroupToMunicipality}
              onClearMunicipality={onClearMunicipality}
              onFillSampleInventory={onFillSampleInventory}
              onClearInventory={onClearInventory}
              onTriggerPrint={handlePrintPedagogical}
            />
          )}
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="w-[min(90vw,360px)] h-full bg-white shadow-2xl">
              {notebookMode === 'attendance' ? (
                <EditorSidebar
                  data={data}
                  activeTab={sidebarTab}
                  setActiveTab={setSidebarTab}
                  activeGroup={activeGroup}
                  setActiveGroupId={handleSelectGroup}
                  activeView={activeView}
                  onUpdateCover={onUpdateCover}
                  onUpdateGridMeta={onUpdateGridMeta}
                  onUpdateLegendHeader={onUpdateLegendHeader}
                  onUpdateLegendItem={onUpdateLegendItem}
                  onResetLegend={onResetLegend}
                  onAddGroup={onAddGroup}
                  onDuplicateGroup={onDuplicateGroup}
                  onDeleteGroup={onDeleteGroup}
                  onUpdateGroup={onUpdateGroup}
                  onBulkPasteNames={onBulkPasteNames}
                  onImportGroupSpreadsheet={onImportGroupSpreadsheet}
                  onImportBatchGroupsSpreadsheet={onImportBatchGroupsSpreadsheet}
                  onSortGroupNames={onSortGroupNames}
                  onFillSampleNames={onFillSampleNames}
                  onClearGroupNames={onClearGroupNames}
                  onClearGroupMarks={onClearGroupMarks}
                  onUpdateMonth={onUpdateMonth}
                  onResetMonths={onResetMonths}
                  onUpdatePrintSettings={onUpdatePrintSettings}
                  onExportJSON={onExportJSON}
                  onImportJSON={onImportJSON}
                  onResetAll={onResetAll}
                  onTriggerPrint={handlePrint}
                  onOpenTeacherSettings={() => {
                    setMobileDrawerOpen(false);
                    openTeacherAccountsModal('edit');
                  }}
                  onCloseMobile={() => setMobileDrawerOpen(false)}
                />
              ) : notebookMode === 'assessment' ? (
                <AssessmentSidebar
                  cover={data.cover}
                  groups={data.groups}
                  activeGroup={assessmentActiveGroup}
                  setActiveGroupId={setActiveGroupId}
                  assessment={assessment}
                  activeDomain={activeDomain}
                  activePage={assessmentPage}
                  setActivePage={selectAssessmentPage}
                  activeTab={assessmentSidebarTab}
                  setActiveTab={setAssessmentSidebarTab}
                  printSettings={data.printSettings}
                  onUpdateCover={onUpdateCover}
                  onUpdateAssessment={onUpdateAssessment}
                  onUpdateContinuous={onUpdateContinuous}
                  onUpdateAssessmentPrint={onUpdateAssessmentPrint}
                  onUpdatePrintSettings={onUpdatePrintSettings}
                  onUpdateDomain={onUpdateAssessmentDomain}
                  onUpdateLevelCriterion={onUpdateLevelCriterion}
                  onUpdateLevelFinalCompetency={onUpdateLevelFinalCompetency}
                  onResetLevelOverrides={onResetLevelOverrides}
                  onUpdateAcquis={onUpdateAcquis}
                  onUpdateAcquisCriterion={onUpdateAcquisCriterion}
                  onResetAcquis={onResetAcquis}
                  onFillSampleMarks={onFillSampleAssessmentMarks}
                  onClearMarks={onClearAssessmentMarks}
                  onFillSampleContinuous={onFillSampleContinuous}
                  onClearContinuous={onClearContinuous}
                  onFillSampleAcquis={onFillSampleAcquis}
                  onClearAcquis={onClearAcquis}
                  onTriggerPrint={handlePrintAssessment}
                  onCloseMobile={() => setMobileDrawerOpen(false)}
                />
              ) : (
                <PedagogicalSidebar
                  cover={data.cover}
                  groups={data.groups}
                  pedagogical={pedagogical}
                  activePage={pedagogicalPage}
                  setActivePage={setPedagogicalPage}
                  activeTab={pedagogicalSidebarTab}
                  setActiveTab={setPedagogicalSidebarTab}
                  printSettings={data.printSettings}
                  onUpdateCover={onUpdateCover}
                  onUpdatePedagogical={onUpdatePedagogical}
                  onUpdateTeacherCard={onUpdateTeacherCard}
                  onUpdateSchoolCard={onUpdateSchoolCard}
                  onUpdateSchoolMap={onUpdateSchoolMap}
                  onUpdatePedagogicalPrint={onUpdatePedagogicalPrint}
                  onUpdatePrintSettings={onUpdatePrintSettings}
                  onSyncAssignedClassesFromGroups={onSyncAssignedClassesFromGroups}
                  onSyncSchoolStatsFromGroups={onSyncSchoolStatsFromGroups}
                  onSyncExemptFromAttendance={onSyncExemptFromAttendance}
                  onDistributeGroupToMunicipality={onDistributeGroupToMunicipality}
                  onClearMunicipality={onClearMunicipality}
                  onFillSampleInventory={onFillSampleInventory}
                  onClearInventory={onClearInventory}
                  onTriggerPrint={handlePrintPedagogical}
                  onCloseMobile={() => setMobileDrawerOpen(false)}
                />
              )}
            </div>
            <div
              className="flex-1 bg-slate-900/40"
              onClick={() => setMobileDrawerOpen(false)}
            />
          </div>
        )}

        {/* Left / Center Live Print Preview Stage */}
        <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {/* Clean Workspace Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-[#f5f8fc] border-b border-slate-200 shrink-0">
            {/* Page Info (unboxed metadata) + Matching Group Selector */}
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              {notebookMode === 'attendance' ? (
                <>
                  <span className="text-xs font-bold text-slate-600 whitespace-nowrap">
                    {activeView === 'cover' && 'الغلاف · A4 عمودي · 210 × 297 مم'}
                    {activeView === 'legend' && 'مفتاح الرموز · A4 عمودي · 210 × 297 مم'}
                    {activeView === 'landscape' &&
                      `الشبكة الأفقية (س1 · س2 · س3) · ${landscapeGroups.length} أفواج`}
                    {activeView === 'portrait' &&
                      `الشبكة العمودية (س4 · س5) · ${portraitGroups.length} أفواج`}
                  </span>
                  {isGridView && viewMatchingGroups.length > 0 && (
                    <>
                      <select
                        value={activeGroup.id}
                        onChange={(e) => {
                          setActiveGroupId(e.target.value);
                          setShowAllMatchingCards(false);
                        }}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0b4da2] focus:outline-none focus:border-[#0b4da2]"
                        aria-label="اختيار الفوج"
                      >
                        {viewMatchingGroups.map((grp, i) => (
                          <option key={grp.id} value={grp.id}>
                            {grp.name.trim() ? grp.name : `فوج ${i + 1}`} ({grp.rowCount} تلميذ)
                          </option>
                        ))}
                      </select>

                      {viewMatchingGroups.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setShowAllMatchingCards((v) => !v)}
                          className={`px-2.5 py-1 rounded-md border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            showAllMatchingCards
                              ? 'bg-[#0b4da2] text-white border-[#0b4da2]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {showAllMatchingCards
                            ? 'عرض فوج واحد'
                            : `عرض جميع البطاقات (${viewMatchingGroups.length})`}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handlePrint(
                            activeView === 'landscape' ? 'landscape-only' : 'portrait-only'
                          )
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>
                          طباعة {activeView === 'landscape' ? 'الأفقي' : 'العمودي'} ({viewMatchingGroups.length})
                        </span>
                      </button>
                    </>
                  )}
                </>
              ) : (
                <>
                  <span className="text-xs font-bold text-slate-600 whitespace-nowrap">
                    {assessmentPage === 'assess-cover' && 'الغلاف الرئيسي · A4 عمودي · 210 × 297 مم'}
                    {assessmentPage === 'assess-analytic-cover' &&
                      'غلاف الشبكة التحليلية · A4 عمودي · 210 × 297 مم'}
                    {assessmentPage === 'assess-continuous-cover' &&
                      'غلاف المراقبة المستمرة · A4 عمودي · 210 × 297 مم'}
                    {assessmentPage === 'assess-key' &&
                      'مفتاح الشبكة التحليلية · 3 ميادين · A4 عمودي'}
                    {assessmentPage === 'assess-diagnostic' && 'شبكة التقويم التشخيصي · A4 عمودي'}
                    {assessmentPage === 'assess-summative' && 'شبكة التقويم التحصيلي · A4 عمودي'}
                    {assessmentPage === 'assess-continuous' &&
                      `${continuous.title} · A4 عمودي · ${assessmentActiveGroup.rowCount} تلميذ`}
                    {assessmentPage === 'assess-acquis-key' &&
                      'مفتاح تقويم المكتسبات (س5) · A4 أفقي · 297 × 210 مم'}
                    {assessmentPage === 'assess-acquis-grid' &&
                      `شبكة تقويم الكفاءة الشاملة (س5) · ${
                        acquisGridLayout === 'portrait' ? 'A4 عمودي' : 'A4 أفقي'
                      } · ${assessmentActiveGroup.rowCount} تلميذ`}
                  </span>
                  {assessmentPage === 'assess-key' && (
                    <>
                      <select
                        value={assessment.keyLevelIndex ?? 0}
                        onChange={(e) =>
                          onUpdateAssessment({ keyLevelIndex: Number(e.target.value) })
                        }
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0b4da2] focus:outline-none focus:border-[#0b4da2]"
                        aria-label="اختيار المستوى"
                      >
                        {ANNUAL_PLANS.map((lvl) => (
                          <option key={lvl.id} value={lvl.index}>
                            {lvl.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handlePrintAssessment('assess-key-only')}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>
                          طباعة {assessment.printAllKeyLevels ? 'المستويات (5)' : 'المفتاح'}
                        </span>
                      </button>
                    </>
                  )}
                  {isAssessmentGridView && (
                    <>
                      <select
                        value={assessmentActiveGroup.id}
                        onChange={(e) => setActiveGroupId(e.target.value)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0b4da2] focus:outline-none focus:border-[#0b4da2]"
                        aria-label="اختيار الفوج"
                      >
                        {data.groups.map((grp, i) => (
                          <option key={grp.id} value={grp.id}>
                            {grp.name.trim() ? grp.name : `فوج ${i + 1}`} ({grp.rowCount} تلميذ)
                          </option>
                        ))}
                      </select>

                      <select
                        value={activeDomain.id}
                        onChange={(e) => onUpdateAssessment({ activeDomainId: e.target.value })}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#0b4da2]"
                        aria-label="اختيار الميدان"
                      >
                        {assessment.domains.map((dom) => (
                          <option key={dom.id} value={dom.id}>
                            {dom.title}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          handlePrintAssessment(
                            assessmentPage === 'assess-diagnostic'
                              ? 'assess-diagnostic-only'
                              : 'assess-summative-only'
                          )
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة الكل ({data.groups.length})</span>
                      </button>
                    </>
                  )}
                  {isContinuousView && (
                    <>
                      <select
                        value={assessmentActiveGroup.id}
                        onChange={(e) => setActiveGroupId(e.target.value)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0b4da2] focus:outline-none focus:border-[#0b4da2]"
                        aria-label="اختيار الفوج"
                      >
                        {data.groups.map((grp, i) => (
                          <option key={grp.id} value={grp.id}>
                            {grp.name.trim() ? grp.name : `فوج ${i + 1}`} ({grp.rowCount} تلميذ)
                          </option>
                        ))}
                      </select>

                      <select
                        value={continuous.activeFieldId}
                        onChange={(e) =>
                          onUpdateContinuous({ activeFieldId: Number(e.target.value) })
                        }
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#0b4da2]"
                        aria-label="اختيار الميدان"
                      >
                        {CURRICULUM_FIELDS.map((field) => (
                          <option key={field.id} value={field.id}>
                            {field.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handlePrintAssessment('assess-continuous-only')}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة الكل ({data.groups.length})</span>
                      </button>
                    </>
                  )}
                  {isAcquisView && (
                    <>
                      <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-200/70">
                        <button
                          type="button"
                          onClick={() => selectAssessmentPage('assess-acquis-key')}
                          className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                            assessmentPage === 'assess-acquis-key'
                              ? 'bg-white text-[#0b4da2] shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          مفتاح المكتسبات (س5)
                        </button>
                        <button
                          type="button"
                          onClick={() => selectAssessmentPage('assess-acquis-grid')}
                          className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                            assessmentPage === 'assess-acquis-grid'
                              ? 'bg-white text-[#0b4da2] shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          شبكة الكفاءة الشاملة (س5)
                        </button>
                      </div>

                      {assessmentPage === 'assess-acquis-grid' && (
                        <>
                          <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-slate-200/70">
                            <button
                              type="button"
                              onClick={() => onUpdateAcquis({ gridLayout: 'landscape' })}
                              className={`px-2 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                acquisGridLayout === 'landscape'
                                  ? 'bg-white text-[#0b4da2] shadow-sm'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              أفقي
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateAcquis({ gridLayout: 'portrait' })}
                              className={`px-2 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                acquisGridLayout === 'portrait'
                                  ? 'bg-white text-[#0b4da2] shadow-sm'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              عمودي
                            </button>
                          </div>

                          <select
                            value={assessmentActiveGroup.id}
                            onChange={(e) => setActiveGroupId(e.target.value)}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0b4da2] focus:outline-none focus:border-[#0b4da2]"
                            aria-label="اختيار الفوج"
                          >
                            {(fifthYearGroups.length > 0 ? fifthYearGroups : data.groups).map(
                              (grp, i) => (
                                <option key={grp.id} value={grp.id}>
                                  {grp.name.trim() ? grp.name : `فوج ${i + 1}`} ({grp.rowCount} تلميذ)
                                </option>
                              )
                            )}
                          </select>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => handlePrintAssessment('assess-acquis-only')}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة المكتسبات (س5)</span>
                      </button>
                    </>
                  )}
                </>
              )}

              {notebookMode === 'pedagogical' && (
                <>
                  <span className="text-xs font-bold text-slate-600 whitespace-nowrap">
                    {pedagogicalPage === 'ped-cover' && 'الغلاف الرئيسي · الدفتر البيداغوجي · A4 عمودي'}
                    {pedagogicalPage === 'ped-basmala' && 'صفحة الاستفتاح (البسملة والآية) · A4 عمودي'}
                    {pedagogicalPage === 'ped-teacher' && 'البطاقة الفنية للأستاذ · A4 عمودي'}
                    {pedagogicalPage === 'ped-school' && 'البطاقة الفنية للمدرسة · A4 عمودي'}
                    {pedagogicalPage === 'ped-school-map' && 'مخطط المدرسة · A4 عمودي'}
                    {pedagogicalPage === 'ped-schedule' && 'التوقيت الأسبوعي والأقسام المسندة · A4 عمودي'}
                    {pedagogicalPage === 'ped-inventory' && 'بطاقة جرد العتاد الرياضي · A4 عمودي'}
                    {pedagogicalPage === 'ped-exempt' && 'قائمة التلاميذ المعفيين · A4 عمودي'}
                    {pedagogicalPage === 'ped-municipality-cover' && 'غلاف البلديات التربوية · A4 عمودي'}
                    {pedagogicalPage === 'ped-municipality-sheet' && 'استمارة البلدية التربوية · A4 عمودي'}
                  </span>

                  {(pedagogicalPage === 'ped-cover' || pedagogicalPage === 'ped-basmala') && (
                    <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-cover')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-cover'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        الغلاف الرئيسي
                      </button>
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-basmala')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-basmala'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        البسملة والآية
                      </button>
                    </div>
                  )}

                  {(pedagogicalPage === 'ped-teacher' ||
                    pedagogicalPage === 'ped-school' ||
                    pedagogicalPage === 'ped-school-map') && (
                    <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-teacher')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-teacher'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        بطاقة الأستاذ
                      </button>
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-school')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-school'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        بطاقة المدرسة
                      </button>
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-school-map')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-school-map'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        مخطط المدرسة
                      </button>
                    </div>
                  )}

                  {(pedagogicalPage === 'ped-inventory' || pedagogicalPage === 'ped-exempt') && (
                    <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-inventory')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-inventory'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        جرد العتاد الرياضي
                      </button>
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-exempt')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-exempt'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        التلاميذ المعفيين
                      </button>
                    </div>
                  )}

                  {(pedagogicalPage === 'ped-municipality-cover' ||
                    pedagogicalPage === 'ped-municipality-sheet') && (
                    <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-municipality-cover')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-municipality-cover'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        غلاف البلديات التربوية
                      </button>
                      <button
                        type="button"
                        onClick={() => setPedagogicalPage('ped-municipality-sheet')}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          pedagogicalPage === 'ped-municipality-sheet'
                            ? 'bg-white text-[#0b4da2] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        استمارة البلدية التربوية
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handlePrintPedagogical('ped-current')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0b4da2] text-xs font-bold hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>طباعة هذه الورقة</span>
                  </button>
                </>
              )}
            </div>

            {/* Interactive Attendance Stamp Brush Bar (only when editing grid) */}
            {isGridView && (
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                {data.legendItems.map((item) => {
                  const palette = LEGEND_COLOR_STYLES[item.colorScheme] || LEGEND_COLOR_STYLES.blue;
                  const active = activeBrush === item.symbol;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveBrush(item.symbol)}
                      title={`الختم النشط: ${item.label}`}
                      className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white shadow-sm ring-1 ring-slate-300'
                          : 'hover:bg-white/60 text-slate-700'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded text-white flex items-center justify-center text-[11px] font-display font-black"
                        style={{ background: palette.tileGradient }}
                      >
                        {item.symbol}
                      </span>
                      <span className="hidden xl:inline text-[11px] text-slate-700">
                        {item.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setActiveBrush(null)}
                  title="ممحاة"
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeBrush === null
                      ? 'bg-white text-red-600 shadow-sm ring-1 ring-slate-300'
                      : 'text-slate-600 hover:bg-white/60'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Theme Customization & Zoom Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDraftColorTheme(savedColorTheme);
                  setColorThemeModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="تخصيص ألوان الترويسات والأغلفة"
              >
                <span
                  className="w-4 h-4 rounded-full border border-slate-300/80 shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${savedColorTheme.primary.start} 0%, ${savedColorTheme.primary.end} 50%, ${savedColorTheme.secondary.start} 50%, ${savedColorTheme.secondary.end} 100%)`,
                  }}
                />
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">الألوان</span>
              </button>
              <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.32, Number((z - 0.1).toFixed(2))))}
                className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
                aria-label="تصغير"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 w-10 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
                aria-label="تكبير"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => fitToStage(activeView, notebookMode, assessmentPage)}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer whitespace-nowrap"
                title="ملاءمة للشاشة"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ملاءمة</span>
              </button>
              </div>
            </div>
          </div>

          {/* Centered Scrollable Paper Canvas + Monthly Summary Panel */}
          <div
            ref={stageRef}
            className="flex-1 overflow-auto p-6 flex flex-col items-center justify-start gap-8"
          >
            {isGridView && viewMatchingGroups.length === 0 ? (
              <div className="max-w-md text-center bg-white border border-slate-200 rounded-xl p-6 shadow-sm mt-8">
                <p className="font-display font-bold text-slate-900 text-sm">
                  لا توجد أفواج مخصّصة لهذا التخطيط حالياً
                </p>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  يمكنك تغيير تخطيط أي فوج من تبويب «الأفواج» أو إضافة فوج جديد.
                </p>
                <button
                  type="button"
                  onClick={() => onAddGroup(activeView === 'landscape' ? 'landscape' : 'portrait')}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#0b4da2] text-white text-xs font-bold hover:bg-[#083a7d] transition-colors cursor-pointer"
                >
                  إضافة فوج جديد
                </button>
              </div>
            ) : isGridView && showAllMatchingCards ? (
              viewMatchingGroups.map((grp) => {
                const layoutType = activeView === 'landscape' ? 'landscape' : 'portrait';
                const grpMonths =
                  layoutType === 'landscape' ? data.landscapeMonths : data.portraitMonths;
                return (
                  <div key={`stack-${grp.id}`} className="flex flex-col items-center gap-2 shrink-0">
                    <div className="text-xs font-bold text-slate-600 tabular-nums">
                      {grp.name} · {grp.rowCount} تلميذ ·{' '}
                      {layoutType === 'landscape' ? 'A4 أفقي' : 'A4 عمودي'}
                    </div>
                    <div
                      className="relative shrink-0 origin-top"
                      style={{
                        width: `${paperWidthPx * zoom}px`,
                        height: `${paperHeightPx * zoom}px`,
                      }}
                    >
                      <div
                        style={{
                          transform: `scale(${zoom})`,
                          transformOrigin: 'top right',
                          position: 'absolute',
                          top: 0,
                          right: 0,
                        }}
                      >
                        <AttendanceGridSheet
                          layout={layoutType}
                          group={grp}
                          months={grpMonths}
                          meta={data.gridMeta}
                          seasonYear={data.cover.seasonYear}
                          themeStyle={data.printSettings.themeStyle}
                          legendItems={data.legendItems}
                          showMarks={true}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onUpdateStudentName={(sid, name) =>
                            onUpdateStudentName(grp.id, sid, name)
                          }
                          onCellClick={(sid, key) => onCellClick(grp.id, sid, key)}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div
                className="relative shrink-0 origin-top"
                style={{
                  width: `${paperWidthPx * zoom}px`,
                  height: `${paperHeightPx * zoom}px`,
                }}
              >
                <div
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top right',
                    position: 'absolute',
                    top: 0,
                    right: 0,
                  }}
                >
                  {notebookMode === 'attendance' ? (
                    <>
                      {activeView === 'cover' && (
                        <CoverSheet
                          cover={data.cover}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {activeView === 'legend' && (
                        <LegendSheet
                          header={data.legendHeader}
                          items={data.legendItems}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {activeView === 'landscape' && (
                        <AttendanceGridSheet
                          layout="landscape"
                          group={activeGroup}
                          months={data.landscapeMonths}
                          meta={data.gridMeta}
                          seasonYear={data.cover.seasonYear}
                          themeStyle={data.printSettings.themeStyle}
                          legendItems={data.legendItems}
                          showMarks={true}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onUpdateStudentName={(sid, name) =>
                            onUpdateStudentName(activeGroup.id, sid, name)
                          }
                          onCellClick={(sid, key) => onCellClick(activeGroup.id, sid, key)}
                        />
                      )}
                      {activeView === 'portrait' && (
                        <AttendanceGridSheet
                          layout="portrait"
                          group={activeGroup}
                          months={data.portraitMonths}
                          meta={data.gridMeta}
                          seasonYear={data.cover.seasonYear}
                          themeStyle={data.printSettings.themeStyle}
                          legendItems={data.legendItems}
                          showMarks={true}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onUpdateStudentName={(sid, name) =>
                            onUpdateStudentName(activeGroup.id, sid, name)
                          }
                          onCellClick={(sid, key) => onCellClick(activeGroup.id, sid, key)}
                        />
                      )}
                    </>
                  ) : notebookMode === 'assessment' ? (
                    <>
                      {assessmentPage === 'assess-cover' && (
                        <AssessmentCoverSheet
                          variant="main"
                          cover={data.cover}
                          assessment={assessment}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {assessmentPage === 'assess-analytic-cover' && (
                        <AssessmentCoverSheet
                          variant="analytic"
                          cover={data.cover}
                          assessment={assessment}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {assessmentPage === 'assess-continuous-cover' && (
                        <AssessmentCoverSheet
                          variant="continuous"
                          cover={data.cover}
                          assessment={assessment}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {assessmentPage === 'assess-key' && (
                        <AssessmentKeySheet
                          assessment={assessment}
                          seasonYear={data.cover.seasonYear}
                          levelIndex={assessment.keyLevelIndex ?? 0}
                          themeStyle={data.printSettings.themeStyle}
                          onUpdateLevelCriterion={onUpdateLevelCriterion}
                        />
                      )}
                      {isAssessmentGridView && (
                        <AssessmentGridSheet
                          kind={currentAssessKind}
                          group={assessmentActiveGroup}
                          domain={activeDomain}
                          assessment={assessment}
                          record={activeAssessRecord}
                          meta={data.gridMeta}
                          seasonYear={data.cover.seasonYear}
                          themeStyle={data.printSettings.themeStyle}
                          showMarks={true}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onToggleCell={(_sid, slotKey, level) =>
                            onToggleAssessmentCell(
                              assessmentActiveGroup.id,
                              activeDomain.id,
                              currentAssessKind,
                              slotKey,
                              level
                            )
                          }
                          onUpdateNote={(sid, note) =>
                            onUpdateAssessmentNote(
                              assessmentActiveGroup.id,
                              activeDomain.id,
                              currentAssessKind,
                              sid,
                              note
                            )
                          }
                          onUpdateLevelFinalCompetency={onUpdateLevelFinalCompetency}
                          onUpdateLevelCriterion={onUpdateLevelCriterion}
                        />
                      )}
                      {isContinuousView && (
                        <ContinuousEvaluationSheet
                          group={assessmentActiveGroup}
                          cover={data.cover}
                          meta={data.gridMeta}
                          settings={continuous}
                          record={activeContinuousRecord}
                          themeStyle={data.printSettings.themeStyle}
                          showMarks={true}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onUpdateScore={(studentId, section, index, value) =>
                            onUpdateContinuousScore(
                              assessmentActiveGroup.id,
                              continuous.activeFieldId,
                              studentId,
                              section,
                              index,
                              value
                            )
                          }
                          onQuickFillColumn={(section, index, value) =>
                            onQuickFillContinuousColumn(
                              assessmentActiveGroup.id,
                              continuous.activeFieldId,
                              section,
                              index,
                              value
                            )
                          }
                          onUpdateNote={(studentId, note) =>
                            onUpdateContinuousNote(
                              assessmentActiveGroup.id,
                              continuous.activeFieldId,
                              studentId,
                              note
                            )
                          }
                        />
                      )}
                      {assessmentPage === 'assess-acquis-key' && (
                        <AcquisKeySheet
                          acquis={acquis}
                          seasonYear={data.cover.seasonYear}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {assessmentPage === 'assess-acquis-grid' && (
                        <AcquisGridSheet
                          layout={acquisGridLayout}
                          group={assessmentActiveGroup}
                          acquis={acquis}
                          record={activeAcquisRecord}
                          seasonYear={data.cover.seasonYear}
                          themeStyle={data.printSettings.themeStyle}
                          showMarks={true}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onToggleCell={(_sid, slotKey, level) =>
                            onToggleAcquisCell(assessmentActiveGroup.id, slotKey, level)
                          }
                          onCycleFinalGrade={(sid, current) =>
                            onCycleAcquisFinalGrade(assessmentActiveGroup.id, sid, current)
                          }
                        />
                      )}
                    </>
                  ) : (
                    <>
                      {pedagogicalPage === 'ped-cover' && (
                        <PedagogicalCoverSheet
                          variant="main"
                          cover={data.cover}
                          pedagogical={pedagogical}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {pedagogicalPage === 'ped-basmala' && (
                        <PedagogicalCoverSheet
                          variant="basmala"
                          cover={data.cover}
                          pedagogical={pedagogical}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {pedagogicalPage === 'ped-teacher' && (
                        <PedagogicalTeacherSheet
                          teacher={pedagogical.teacherCard}
                          themeStyle={data.printSettings.themeStyle}
                          onUpdate={onUpdateTeacherCard}
                        />
                      )}
                      {pedagogicalPage === 'ped-school' && (
                        <PedagogicalSchoolSheet
                          school={pedagogical.schoolCard}
                          themeStyle={data.printSettings.themeStyle}
                          onUpdate={onUpdateSchoolCard}
                        />
                      )}
                      {pedagogicalPage === 'ped-school-map' && (
                        <PedagogicalSchoolMapSheet
                          schoolMap={pedagogical.schoolMap}
                          themeStyle={data.printSettings.themeStyle}
                          onUpdate={onUpdateSchoolMap}
                        />
                      )}
                      {pedagogicalPage === 'ped-schedule' && (
                        <PedagogicalScheduleSheet
                          scheduleRows={pedagogical.scheduleRows}
                          assignedClasses={pedagogical.assignedClasses}
                          themeStyle={data.printSettings.themeStyle}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onUpdateScheduleCell={onUpdateScheduleCell}
                          onUpdateAssignedCell={onUpdateAssignedCell}
                        />
                      )}
                      {pedagogicalPage === 'ped-inventory' && (
                        <PedagogicalInventorySheet
                          rows={pedagogical.inventoryRows}
                          cover={data.cover}
                          themeStyle={data.printSettings.themeStyle}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onUpdateRow={onUpdateInventoryRow}
                        />
                      )}
                      {pedagogicalPage === 'ped-exempt' && (
                        <PedagogicalExemptSheet
                          rows={pedagogical.exemptRows}
                          articleText={pedagogical.exemptArticleText}
                          cover={data.cover}
                          themeStyle={data.printSettings.themeStyle}
                          boldBorders={data.printSettings.showCellBordersBold}
                          onUpdateRow={onUpdateExemptRow}
                        />
                      )}
                      {pedagogicalPage === 'ped-municipality-cover' && (
                        <PedagogicalCoverSheet
                          variant="municipality"
                          cover={data.cover}
                          pedagogical={pedagogical}
                          themeStyle={data.printSettings.themeStyle}
                        />
                      )}
                      {pedagogicalPage === 'ped-municipality-sheet' && (
                        <PedagogicalMunicipalitySheet
                          municipality={pedagogical.municipality}
                          seasonYear={data.cover.seasonYear}
                          themeStyle={data.printSettings.themeStyle}
                          onUpdate={onUpdateMunicipality}
                          onUpdateSquadStudent={onUpdateMunicipalitySquadStudent}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {isGridView && viewMatchingGroups.length > 0 && (
              <MonthlySummaryPanel
                group={activeGroup}
                months={
                  activeView === 'landscape' ? data.landscapeMonths : data.portraitMonths
                }
                legendItems={data.legendItems}
                seasonYear={data.cover.seasonYear}
                includeInPrint={data.printSettings.includeSummaryInPrint}
                onToggleIncludeInPrint={(val) =>
                  onUpdatePrintSettings({ includeSummaryInPrint: val })
                }
                onFillSampleMarks={() =>
                  onFillSampleMarks(
                    activeGroup.id,
                    activeView === 'landscape' ? 'landscape' : 'portrait'
                  )
                }
              />
            )}
          </div>
        </main>
      </div>

      {/* ==================== PRINT-ONLY FULL-RESOLUTION PAGES ==================== */}
      <div className="print-only-container" dir="rtl">
        {notebookMode === 'assessment' ? (
          effectiveAssessPrintScope === 'assess-current' ? (
            <>
              {assessmentPage === 'assess-cover' && (
                <AssessmentCoverSheet
                  variant="main"
                  cover={data.cover}
                  assessment={assessment}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {assessmentPage === 'assess-analytic-cover' && (
                <AssessmentCoverSheet
                  variant="analytic"
                  cover={data.cover}
                  assessment={assessment}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {assessmentPage === 'assess-continuous-cover' && (
                <AssessmentCoverSheet
                  variant="continuous"
                  cover={data.cover}
                  assessment={assessment}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {assessmentPage === 'assess-key' && (
                <AssessmentKeySheet
                  assessment={assessment}
                  seasonYear={data.cover.seasonYear}
                  levelIndex={assessment.keyLevelIndex ?? 0}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {isAssessmentGridView && (
                <AssessmentGridSheet
                  kind={currentAssessKind}
                  group={assessmentActiveGroup}
                  domain={activeDomain}
                  assessment={assessment}
                  record={activeAssessRecord}
                  meta={data.gridMeta}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  showMarks={assessment.printSettings.includeMarksInPrint}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {isContinuousView && (
                <ContinuousEvaluationSheet
                  group={assessmentActiveGroup}
                  cover={data.cover}
                  meta={data.gridMeta}
                  settings={continuous}
                  record={activeContinuousRecord}
                  themeStyle={data.printSettings.themeStyle}
                  showMarks={assessment.printSettings.includeMarksInPrint}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {assessmentPage === 'assess-acquis-key' && (
                <AcquisKeySheet
                  acquis={acquis}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {assessmentPage === 'assess-acquis-grid' && (
                <AcquisGridSheet
                  layout={acquisGridLayout}
                  group={assessmentActiveGroup}
                  acquis={acquis}
                  record={activeAcquisRecord}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  showMarks={assessment.printSettings.includeMarksInPrint}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
            </>
          ) : (
            <>
              {effectiveAssessPrintScope === 'assess-full' &&
                assessment.printSettings.includeMainCover && (
                  <AssessmentCoverSheet
                    variant="main"
                    cover={data.cover}
                    assessment={assessment}
                    themeStyle={data.printSettings.themeStyle}
                    isPrintClone
                  />
                )}
              {effectiveAssessPrintScope === 'assess-full' &&
                assessment.printSettings.includeAnalyticCover && (
                  <AssessmentCoverSheet
                    variant="analytic"
                    cover={data.cover}
                    assessment={assessment}
                    themeStyle={data.printSettings.themeStyle}
                    isPrintClone
                  />
                )}
              {(effectiveAssessPrintScope === 'assess-key-only' ||
                (effectiveAssessPrintScope === 'assess-full' &&
                  assessment.printSettings.includeKey)) &&
                (assessment.printAllKeyLevels
                  ? ANNUAL_PLANS.map((lvl) => (
                      <AssessmentKeySheet
                        key={`p-key-${lvl.id}`}
                        assessment={assessment}
                        seasonYear={data.cover.seasonYear}
                        levelIndex={lvl.index}
                        themeStyle={data.printSettings.themeStyle}
                        isPrintClone
                      />
                    ))
                  : (
                      <AssessmentKeySheet
                        assessment={assessment}
                        seasonYear={data.cover.seasonYear}
                        levelIndex={assessment.keyLevelIndex ?? 0}
                        themeStyle={data.printSettings.themeStyle}
                        isPrintClone
                      />
                    ))}
              {(effectiveAssessPrintScope === 'assess-diagnostic-only' ||
                (effectiveAssessPrintScope === 'assess-full' &&
                  assessment.printSettings.includeDiagnostic)) &&
                (assessment.printSettings.printAllGroups
                  ? data.groups
                  : [assessmentActiveGroup]
                ).map((grp) => (
                  <AssessmentGridSheet
                    key={`p-diag-${grp.id}`}
                    kind="diagnostic"
                    group={grp}
                    domain={activeDomain}
                    assessment={assessment}
                    record={getAssessmentRecord(grp.id, activeDomain.id, 'diagnostic')}
                    meta={data.gridMeta}
                    seasonYear={data.cover.seasonYear}
                    themeStyle={data.printSettings.themeStyle}
                    showMarks={assessment.printSettings.includeMarksInPrint}
                    boldBorders={data.printSettings.showCellBordersBold}
                    isPrintClone
                  />
                ))}
              {effectiveAssessPrintScope === 'assess-full' &&
                assessment.printSettings.includeContinuousCover && (
                  <AssessmentCoverSheet
                    variant="continuous"
                    cover={data.cover}
                    assessment={assessment}
                    themeStyle={data.printSettings.themeStyle}
                    isPrintClone
                  />
                )}
              {(effectiveAssessPrintScope === 'assess-continuous-only' ||
                (effectiveAssessPrintScope === 'assess-full' &&
                  assessment.printSettings.includeContinuous)) &&
                (assessment.printSettings.printAllGroups
                  ? data.groups
                  : [assessmentActiveGroup]
                ).map((grp) => (
                  <ContinuousEvaluationSheet
                    key={`p-cont-${grp.id}`}
                    group={grp}
                    cover={data.cover}
                    meta={data.gridMeta}
                    settings={continuous}
                    record={getContinuousRecord(grp.id, continuous.activeFieldId)}
                    themeStyle={data.printSettings.themeStyle}
                    showMarks={assessment.printSettings.includeMarksInPrint}
                    boldBorders={data.printSettings.showCellBordersBold}
                    isPrintClone
                  />
                ))}
              {(effectiveAssessPrintScope === 'assess-summative-only' ||
                (effectiveAssessPrintScope === 'assess-full' &&
                  assessment.printSettings.includeSummative)) &&
                (assessment.printSettings.printAllGroups
                  ? data.groups
                  : [assessmentActiveGroup]
                ).map((grp) => (
                  <AssessmentGridSheet
                    key={`p-summ-${grp.id}`}
                    kind="summative"
                    group={grp}
                    domain={activeDomain}
                    assessment={assessment}
                    record={getAssessmentRecord(grp.id, activeDomain.id, 'summative')}
                    meta={data.gridMeta}
                    seasonYear={data.cover.seasonYear}
                    themeStyle={data.printSettings.themeStyle}
                    showMarks={assessment.printSettings.includeMarksInPrint}
                    boldBorders={data.printSettings.showCellBordersBold}
                    isPrintClone
                  />
                ))}
              {(effectiveAssessPrintScope === 'assess-acquis-only' ||
                (effectiveAssessPrintScope === 'assess-full' &&
                  (assessment.printSettings.includeAcquisKey ?? true))) && (
                <AcquisKeySheet
                  acquis={acquis}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {(effectiveAssessPrintScope === 'assess-acquis-only' ||
                (effectiveAssessPrintScope === 'assess-full' &&
                  (assessment.printSettings.includeAcquisGrid ?? true))) &&
                (assessment.printSettings.printAllGroups
                  ? fifthYearGroups.length > 0
                    ? fifthYearGroups
                    : [assessmentActiveGroup]
                  : [assessmentActiveGroup]
                ).map((grp) => (
                  <AcquisGridSheet
                    key={`p-acquis-${grp.id}`}
                    layout={acquisGridLayout}
                    group={grp}
                    acquis={acquis}
                    record={getAcquisRecord(grp.id)}
                    seasonYear={data.cover.seasonYear}
                    themeStyle={data.printSettings.themeStyle}
                    showMarks={assessment.printSettings.includeMarksInPrint}
                    boldBorders={data.printSettings.showCellBordersBold}
                    isPrintClone
                  />
                ))}
            </>
          )
        ) : notebookMode === 'pedagogical' ? (
          effectivePedPrintScope === 'ped-current' ? (
            <>
              {pedagogicalPage === 'ped-cover' && (
                <PedagogicalCoverSheet
                  variant="main"
                  cover={data.cover}
                  pedagogical={pedagogical}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-basmala' && (
                <PedagogicalCoverSheet
                  variant="basmala"
                  cover={data.cover}
                  pedagogical={pedagogical}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-teacher' && (
                <PedagogicalTeacherSheet
                  teacher={pedagogical.teacherCard}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-school' && (
                <PedagogicalSchoolSheet
                  school={pedagogical.schoolCard}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-school-map' && (
                <PedagogicalSchoolMapSheet
                  schoolMap={pedagogical.schoolMap}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-schedule' && (
                <PedagogicalScheduleSheet
                  scheduleRows={pedagogical.scheduleRows}
                  assignedClasses={pedagogical.assignedClasses}
                  themeStyle={data.printSettings.themeStyle}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-inventory' && (
                <PedagogicalInventorySheet
                  rows={pedagogical.inventoryRows}
                  cover={data.cover}
                  themeStyle={data.printSettings.themeStyle}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-exempt' && (
                <PedagogicalExemptSheet
                  rows={pedagogical.exemptRows}
                  articleText={pedagogical.exemptArticleText}
                  cover={data.cover}
                  themeStyle={data.printSettings.themeStyle}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-municipality-cover' && (
                <PedagogicalCoverSheet
                  variant="municipality"
                  cover={data.cover}
                  pedagogical={pedagogical}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {pedagogicalPage === 'ped-municipality-sheet' && (
                <PedagogicalMunicipalitySheet
                  municipality={pedagogical.municipality}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
            </>
          ) : (
            <>
              {effectivePedPrintScope === 'ped-full' &&
                pedagogical.printSettings.includeCover && (
                  <PedagogicalCoverSheet
                    variant="main"
                    cover={data.cover}
                    pedagogical={pedagogical}
                    themeStyle={data.printSettings.themeStyle}
                    isPrintClone
                  />
                )}
              {effectivePedPrintScope === 'ped-full' &&
                pedagogical.printSettings.includeBasmala && (
                  <PedagogicalCoverSheet
                    variant="basmala"
                    cover={data.cover}
                    pedagogical={pedagogical}
                    themeStyle={data.printSettings.themeStyle}
                    isPrintClone
                  />
                )}
              {(effectivePedPrintScope === 'ped-admin-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeTeacher)) && (
                <PedagogicalTeacherSheet
                  teacher={pedagogical.teacherCard}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {(effectivePedPrintScope === 'ped-admin-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeSchool)) && (
                <PedagogicalSchoolSheet
                  school={pedagogical.schoolCard}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {(effectivePedPrintScope === 'ped-admin-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeSchoolMap)) && (
                <PedagogicalSchoolMapSheet
                  schoolMap={pedagogical.schoolMap}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {(effectivePedPrintScope === 'ped-admin-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeSchedule)) && (
                <PedagogicalScheduleSheet
                  scheduleRows={pedagogical.scheduleRows}
                  assignedClasses={pedagogical.assignedClasses}
                  themeStyle={data.printSettings.themeStyle}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {(effectivePedPrintScope === 'ped-admin-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeInventory)) && (
                <PedagogicalInventorySheet
                  rows={pedagogical.inventoryRows}
                  cover={data.cover}
                  themeStyle={data.printSettings.themeStyle}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {(effectivePedPrintScope === 'ped-admin-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeExempt)) && (
                <PedagogicalExemptSheet
                  rows={pedagogical.exemptRows}
                  articleText={pedagogical.exemptArticleText}
                  cover={data.cover}
                  themeStyle={data.printSettings.themeStyle}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
              )}
              {(effectivePedPrintScope === 'ped-municipality-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeMunicipalityCover)) && (
                <PedagogicalCoverSheet
                  variant="municipality"
                  cover={data.cover}
                  pedagogical={pedagogical}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
              {(effectivePedPrintScope === 'ped-municipality-only' ||
                (effectivePedPrintScope === 'ped-full' &&
                  pedagogical.printSettings.includeMunicipalitySheet)) && (
                <PedagogicalMunicipalitySheet
                  municipality={pedagogical.municipality}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  isPrintClone
                />
              )}
            </>
          )
        ) : effectivePrintScope === 'current' ? (
          <>
            {activeView === 'cover' && (
              <CoverSheet
                cover={data.cover}
                themeStyle={data.printSettings.themeStyle}
                isPrintClone
              />
            )}
            {activeView === 'legend' && (
              <LegendSheet
                header={data.legendHeader}
                items={data.legendItems}
                themeStyle={data.printSettings.themeStyle}
                isPrintClone
              />
            )}
            {activeView === 'landscape' && (
              <>
                <AttendanceGridSheet
                  layout="landscape"
                  group={activeGroup}
                  months={data.landscapeMonths}
                  meta={data.gridMeta}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  legendItems={data.legendItems}
                  showMarks={data.printSettings.includeMarksInPrint}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
                {data.printSettings.includeSummaryInPrint && (
                  <MonthlySummaryPanel
                    group={activeGroup}
                    months={data.landscapeMonths}
                    legendItems={data.legendItems}
                    seasonYear={data.cover.seasonYear}
                    isPrintClone
                  />
                )}
              </>
            )}
            {activeView === 'portrait' && (
              <>
                <AttendanceGridSheet
                  layout="portrait"
                  group={activeGroup}
                  months={data.portraitMonths}
                  meta={data.gridMeta}
                  seasonYear={data.cover.seasonYear}
                  themeStyle={data.printSettings.themeStyle}
                  legendItems={data.legendItems}
                  showMarks={data.printSettings.includeMarksInPrint}
                  boldBorders={data.printSettings.showCellBordersBold}
                  isPrintClone
                />
                {data.printSettings.includeSummaryInPrint && (
                  <MonthlySummaryPanel
                    group={activeGroup}
                    months={data.portraitMonths}
                    legendItems={data.legendItems}
                    seasonYear={data.cover.seasonYear}
                    isPrintClone
                  />
                )}
              </>
            )}
          </>
        ) : (
          <>
            {effectivePrintScope === 'full' && data.printSettings.includeCover && (
              <CoverSheet
                cover={data.cover}
                themeStyle={data.printSettings.themeStyle}
                isPrintClone
              />
            )}
            {effectivePrintScope === 'full' && data.printSettings.includeLegend && (
              <LegendSheet
                header={data.legendHeader}
                items={data.legendItems}
                themeStyle={data.printSettings.themeStyle}
                isPrintClone
              />
            )}
            {data.groups
              .filter((grp) => {
                if (effectivePrintScope === 'landscape-only') return grp.layout === 'landscape';
                if (effectivePrintScope === 'portrait-only') return grp.layout === 'portrait';
                return true;
              })
              .map((grp) => {
                const grpMonths =
                  grp.layout === 'landscape' ? data.landscapeMonths : data.portraitMonths;
                return (
                  <React.Fragment key={`print-${grp.id}`}>
                    <AttendanceGridSheet
                      layout={grp.layout}
                      group={grp}
                      months={grpMonths}
                      meta={data.gridMeta}
                      seasonYear={data.cover.seasonYear}
                      themeStyle={data.printSettings.themeStyle}
                      legendItems={data.legendItems}
                      showMarks={data.printSettings.includeMarksInPrint}
                      boldBorders={data.printSettings.showCellBordersBold}
                      isPrintClone
                    />
                    {data.printSettings.includeSummaryInPrint && (
                      <MonthlySummaryPanel
                        group={grp}
                        months={grpMonths}
                        legendItems={data.legendItems}
                        seasonYear={data.cover.seasonYear}
                        isPrintClone
                      />
                    )}
                  </React.Fragment>
                );
              })}
          </>
        )}
      </div>

      <ColorThemeModal
        isOpen={colorThemeModalOpen}
        value={savedColorTheme}
        onDraftChange={(next) => setDraftColorTheme(next)}
        onApply={(theme) => {
          setData((prev) => ({ ...prev, colorTheme: theme }));
          setDraftColorTheme(null);
          setColorThemeModalOpen(false);
          showToast('تم تطبيق ألوان الدفتر بنجاح.');
        }}
        onClose={() => {
          setDraftColorTheme(null);
          setColorThemeModalOpen(false);
        }}
      />

      <TeacherAccountsModal
        isOpen={accountsModalOpen}
        accounts={accountsStore.accounts}
        activeAccountId={accountsStore.activeAccountId}
        initialMode={accountsModalMode}
        initialEditAccountId={accountsStore.activeAccountId}
        onSelectAccount={handleSelectAccount}
        onCreateAccount={handleCreateAccount}
        onUpdateAccountSettings={handleUpdateAccountSettings}
        onDeleteAccount={handleDeleteAccount}
        onClose={() => setAccountsModalOpen(false)}
      />
    </div>
  );
}
