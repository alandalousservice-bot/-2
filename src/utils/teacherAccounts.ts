import { INITIAL_ACQUIS_DATA } from '../data/acquis5ap';
import { ANNUAL_PLANS } from '../data/annualPlans';
import { buildAdded3apGroups, EXPECTED_MEZIANE_LAYOUT } from '../data/mezianeGroups';
import { INITIAL_PEDAGOGICAL_DATA } from '../data/pedagogicalDefaults';
import { buildRebaiGroupDrafts, REBAI_SCHOOL_INFO } from '../data/rebaiGroups';
import {
  DEFAULT_LANDSCAPE_MONTHS,
  DEFAULT_LEGEND_ITEMS,
  DEFAULT_PORTRAIT_MONTHS,
  INITIAL_ASSESSMENT_DATA,
  INITIAL_CONTINUOUS_SETTINGS,
  INITIAL_NOTEBOOK_DATA,
  STORAGE_KEY,
  ensureStudentRows,
  inferLevelIndexFromGroupName,
} from '../defaults';
import {
  GridLayout,
  GroupData,
  NotebookColorTheme,
  NotebookData,
  PedagogicalAssignedClassRow,
  StudentRow,
  TeacherAccountProfile,
  TeacherAccountsStore,
} from '../types';
import { resolveColorTheme } from './colorTheme';
import { ParsedStudentEntry } from './rosterImporter';

export const ACCOUNTS_STORAGE_KEY = 'eps_teacher_accounts_v1';

export interface NewTeacherGroupDraft {
  id: string;
  name: string;
  layout: GridLayout;
  rowCount: number;
  students: ParsedStudentEntry[];
}

export interface TeacherProfileSettingsInput {
  // Cover & Administrative Header
  republic: string;
  ministry: string;
  directorate: string;
  seasonYear: string;
  customLogoUrl: string | null;
  colorTheme: NotebookColorTheme;

  // Teacher Personal & Career Info
  teacherName: string;
  birthDate: string;
  birthPlace: string;
  address: string;
  phone: string;
  email: string;
  maritalStatus: string;
  childrenCount: string;
  rank: string;
  degree: string;
  specialty: string;
  firstAppointmentDate: string;
  schoolAppointmentDate: string;
  assignedGroupsCount: string;
  assignedClassesCount: string;

  // School & Inspection Info
  schoolName: string;
  municipality: string;
  district: string;
  wilaya: string;
  directorName: string;
  directorPhone: string;
  inspectorName: string;
  schoolAddress: string;
  schoolPhone: string;
  schoolEmail: string;
  foundedDate: string;
  classesCount: string;
  groupsCount: string;
  studentsCount: string;
  teachersCount: string;
  adminsCount: string;
  workersCount: string;
  educationalFacilities: string;
  sportsFacilities: string;

  // Sync option
  syncAssignedFromGroups?: boolean;
}

export interface NewTeacherNotebookInput extends Partial<TeacherProfileSettingsInput> {
  teacherName: string;
  schoolName: string;
  directorate: string;
  municipality: string;
  district: string;
  wilaya: string;
  seasonYear: string;
  directorName: string;
  inspectorName: string;
  phone: string;
  email: string;
  rank: string;
  customLogoUrl?: string | null;
  colorTheme?: NotebookColorTheme;
  groups: NewTeacherGroupDraft[];
}

export function normalizeLoadedNotebookData(
  parsed: Partial<NotebookData> | null | undefined,
  options?: { migrateMezianeGroups?: boolean }
): NotebookData {
  if (!parsed || !parsed.cover || !Array.isArray(parsed.groups) || parsed.groups.length === 0) {
    return INITIAL_NOTEBOOK_DATA;
  }

  const migratedGroups = parsed.groups.map((grp) => {
    const expectedLayout = EXPECTED_MEZIANE_LAYOUT[grp.id];
    const nextLayout = expectedLayout || grp.layout;
    const nextStudents = ensureStudentRows(grp.students || [], grp.rowCount);
    return {
      ...grp,
      layout: nextLayout,
      rowCount: grp.rowCount,
      students: nextStudents,
    };
  });

  if (options?.migrateMezianeGroups) {
    const existingIds = new Set(migratedGroups.map((g) => g.id));
    const newGroups = buildAdded3apGroups().filter((g) => !existingIds.has(g.id));
    if (newGroups.length > 0) {
      const after3ap1Idx = migratedGroups.findIndex((g) => g.id === 'meziane-3ap-1');
      if (after3ap1Idx !== -1) {
        migratedGroups.splice(after3ap1Idx + 1, 0, ...newGroups);
      } else {
        migratedGroups.push(...newGroups);
      }
    }
  }

  return {
    ...INITIAL_NOTEBOOK_DATA,
    ...parsed,
    groups: migratedGroups,
    cover: { ...INITIAL_NOTEBOOK_DATA.cover, ...parsed.cover },
    legendHeader: { ...INITIAL_NOTEBOOK_DATA.legendHeader, ...parsed.legendHeader },
    gridMeta: { ...INITIAL_NOTEBOOK_DATA.gridMeta, ...parsed.gridMeta },
    printSettings: { ...INITIAL_NOTEBOOK_DATA.printSettings, ...parsed.printSettings },
    colorTheme: resolveColorTheme(parsed.colorTheme),
    legendItems:
      Array.isArray(parsed.legendItems) && parsed.legendItems.length > 0
        ? parsed.legendItems
        : DEFAULT_LEGEND_ITEMS,
    landscapeMonths:
      Array.isArray(parsed.landscapeMonths) && parsed.landscapeMonths.length > 0
        ? parsed.landscapeMonths
        : DEFAULT_LANDSCAPE_MONTHS,
    portraitMonths:
      Array.isArray(parsed.portraitMonths) && parsed.portraitMonths.length > 0
        ? parsed.portraitMonths
        : DEFAULT_PORTRAIT_MONTHS,
    assessment: parsed.assessment
      ? {
          ...INITIAL_ASSESSMENT_DATA,
          ...parsed.assessment,
          domains:
            Array.isArray(parsed.assessment.domains) && parsed.assessment.domains.length > 0
              ? parsed.assessment.domains
              : INITIAL_ASSESSMENT_DATA.domains,
          records: parsed.assessment.records || {},
          printSettings: {
            ...INITIAL_ASSESSMENT_DATA.printSettings,
            ...parsed.assessment.printSettings,
            includeContinuous: parsed.assessment.printSettings?.includeContinuous ?? true,
            includeAcquisKey: parsed.assessment.printSettings?.includeAcquisKey ?? true,
            includeAcquisGrid: parsed.assessment.printSettings?.includeAcquisGrid ?? true,
          },
          continuous: {
            ...INITIAL_CONTINUOUS_SETTINGS,
            ...parsed.assessment.continuous,
            records: parsed.assessment.continuous?.records || {},
          },
          acquis: {
            ...INITIAL_ACQUIS_DATA,
            ...parsed.assessment.acquis,
            criteria:
              Array.isArray(parsed.assessment.acquis?.criteria) &&
              parsed.assessment.acquis.criteria.length > 0
                ? parsed.assessment.acquis.criteria
                : INITIAL_ACQUIS_DATA.criteria,
            records: parsed.assessment.acquis?.records || {},
          },
        }
      : INITIAL_ASSESSMENT_DATA,
    pedagogical: parsed.pedagogical
      ? {
          ...INITIAL_PEDAGOGICAL_DATA,
          ...parsed.pedagogical,
          teacherCard: {
            ...INITIAL_PEDAGOGICAL_DATA.teacherCard,
            ...parsed.pedagogical.teacherCard,
          },
          schoolCard: {
            ...INITIAL_PEDAGOGICAL_DATA.schoolCard,
            ...parsed.pedagogical.schoolCard,
          },
          schoolMap: {
            ...INITIAL_PEDAGOGICAL_DATA.schoolMap,
            ...parsed.pedagogical.schoolMap,
            legend:
              Array.isArray(parsed.pedagogical.schoolMap?.legend) &&
              parsed.pedagogical.schoolMap.legend.length === 10
                ? parsed.pedagogical.schoolMap.legend
                : INITIAL_PEDAGOGICAL_DATA.schoolMap.legend,
          },
          scheduleRows:
            Array.isArray(parsed.pedagogical.scheduleRows) &&
            parsed.pedagogical.scheduleRows.length > 0
              ? parsed.pedagogical.scheduleRows
              : INITIAL_PEDAGOGICAL_DATA.scheduleRows,
          assignedClasses:
            Array.isArray(parsed.pedagogical.assignedClasses) &&
            parsed.pedagogical.assignedClasses.length > 0
              ? parsed.pedagogical.assignedClasses
              : INITIAL_PEDAGOGICAL_DATA.assignedClasses,
          inventoryRows:
            Array.isArray(parsed.pedagogical.inventoryRows) &&
            parsed.pedagogical.inventoryRows.length > 0
              ? parsed.pedagogical.inventoryRows
              : INITIAL_PEDAGOGICAL_DATA.inventoryRows,
          exemptRows:
            Array.isArray(parsed.pedagogical.exemptRows) &&
            parsed.pedagogical.exemptRows.length > 0
              ? parsed.pedagogical.exemptRows
              : INITIAL_PEDAGOGICAL_DATA.exemptRows,
          municipality: {
            ...INITIAL_PEDAGOGICAL_DATA.municipality,
            ...parsed.pedagogical.municipality,
            squads:
              Array.isArray(parsed.pedagogical.municipality?.squads) &&
              parsed.pedagogical.municipality.squads.length === 4
                ? parsed.pedagogical.municipality.squads
                : INITIAL_PEDAGOGICAL_DATA.municipality.squads,
          },
          printSettings: {
            ...INITIAL_PEDAGOGICAL_DATA.printSettings,
            ...parsed.pedagogical.printSettings,
          },
        }
      : INITIAL_PEDAGOGICAL_DATA,
  };
}

export function buildAssignedClassesFromGroups(
  groups: GroupData[]
): PedagogicalAssignedClassRow[] {
  return Array.from({ length: Math.max(8, groups.length) }, (_, idx) => {
    const grp = groups[idx];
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
    const plan = ANNUAL_PLANS[inferLevelIndexFromGroupName(grp.name)] || ANNUAL_PLANS[0];
    const count = grp.students.filter((s) => s.name.trim()).length;
    return {
      num: String(idx + 1).padStart(2, '0'),
      level: plan.shortName,
      section: grp.name,
      group: grp.name,
      studentsCount: count > 0 ? String(count) : String(grp.rowCount),
      notes: '',
    };
  });
}

export function extractTeacherProfileSettings(
  data: NotebookData
): TeacherProfileSettingsInput {
  const ped = data.pedagogical || INITIAL_PEDAGOGICAL_DATA;
  const tc = ped.teacherCard || INITIAL_PEDAGOGICAL_DATA.teacherCard;
  const sc = ped.schoolCard || INITIAL_PEDAGOGICAL_DATA.schoolCard;
  const totalStudents = data.groups.reduce(
    (sum, g) => sum + g.students.filter((s) => s.name.trim()).length,
    0
  );

  return {
    republic: data.cover.republic,
    ministry: data.cover.ministry,
    directorate: data.cover.directorate,
    seasonYear: data.cover.seasonYear,
    customLogoUrl: data.cover.customLogoUrl ?? null,
    colorTheme: resolveColorTheme(data.colorTheme),

    teacherName: data.cover.teacherName || tc.fullName || '',
    birthDate: tc.birthDate || '',
    birthPlace: tc.birthPlace || '',
    address: tc.address || '',
    phone: tc.phone || '',
    email: tc.email || '',
    maritalStatus: tc.maritalStatus || '',
    childrenCount: tc.childrenCount || '',
    rank: tc.rank || 'أستاذ التعليم الابتدائي للتربية البدنية والرياضية',
    degree: tc.degree || '',
    specialty: tc.specialty || 'تربية بدنية ورياضية',
    firstAppointmentDate: tc.firstAppointmentDate || '',
    schoolAppointmentDate: tc.schoolAppointmentDate || '',
    assignedGroupsCount: tc.assignedGroupsCount || String(data.groups.length),
    assignedClassesCount: tc.assignedClassesCount || String(data.groups.length),

    schoolName: data.cover.schoolName || sc.schoolName || tc.schoolName || '',
    municipality: sc.municipality || tc.municipality || '',
    district: sc.district || tc.district || '',
    wilaya: tc.wilaya || sc.wilayaCode || '',
    directorName: data.gridMeta.directorName || sc.directorName || '',
    directorPhone: sc.directorPhone || '',
    inspectorName: data.gridMeta.inspectorName || '',
    schoolAddress: sc.address || '',
    schoolPhone: sc.phone || '',
    schoolEmail: sc.email || '',
    foundedDate: sc.foundedDate || '',
    classesCount: sc.classesCount || String(data.groups.length),
    groupsCount: sc.groupsCount || String(data.groups.length),
    studentsCount: sc.studentsCount || (totalStudents > 0 ? String(totalStudents) : ''),
    teachersCount: sc.teachersCount || '',
    adminsCount: sc.adminsCount || '',
    workersCount: sc.workersCount || '',
    educationalFacilities: sc.educationalFacilities || '',
    sportsFacilities: sc.sportsFacilities || '',
    syncAssignedFromGroups: false,
  };
}

/**
 * Synchronously propagates a teacher's Settings Card across all 3 notebooks
 * (Attendance Cover/Grids, Assessment Cover/Sheets, Pedagogical Cards/Maps).
 */
export function applyTeacherProfileSettings(
  data: NotebookData,
  settings: TeacherProfileSettingsInput
): NotebookData {
  const curPed = data.pedagogical || INITIAL_PEDAGOGICAL_DATA;
  const teacherName = settings.teacherName.trim() || data.cover.teacherName;
  const schoolName = settings.schoolName.trim();
  const directorate = settings.directorate.trim() || INITIAL_NOTEBOOK_DATA.cover.directorate;
  const seasonYear = settings.seasonYear.trim() || INITIAL_NOTEBOOK_DATA.cover.seasonYear;
  const resolvedWilaya =
    settings.wilaya.trim() || directorate.replace(/^مديرية التربية لولاية\s*/i, '').trim();
  const totalStudents = data.groups.reduce(
    (sum, g) => sum + g.students.filter((s) => s.name.trim()).length,
    0
  );

  return {
    ...data,
    cover: {
      ...data.cover,
      republic: settings.republic.trim() || data.cover.republic,
      ministry: settings.ministry.trim() || data.cover.ministry,
      directorate,
      schoolName,
      teacherName,
      seasonYear,
      leaveInfoBlank: false,
      customLogoUrl: settings.customLogoUrl,
    },
    gridMeta: {
      ...data.gridMeta,
      directorName: settings.directorName.trim(),
      inspectorName: settings.inspectorName.trim(),
      showSignatures: true,
    },
    colorTheme: resolveColorTheme(settings.colorTheme),
    pedagogical: {
      ...curPed,
      teacherCard: {
        ...curPed.teacherCard,
        fullName: teacherName,
        birthDate: settings.birthDate.trim(),
        birthPlace: settings.birthPlace.trim(),
        address: settings.address.trim(),
        phone: settings.phone.trim(),
        email: settings.email.trim(),
        maritalStatus: settings.maritalStatus.trim(),
        childrenCount: settings.childrenCount.trim(),
        rank: settings.rank.trim() || curPed.teacherCard.rank,
        degree: settings.degree.trim(),
        specialty: settings.specialty.trim() || curPed.teacherCard.specialty,
        firstAppointmentDate: settings.firstAppointmentDate.trim(),
        schoolAppointmentDate: settings.schoolAppointmentDate.trim(),
        schoolName,
        municipality: settings.municipality.trim(),
        district: settings.district.trim(),
        wilaya: resolvedWilaya,
        assignedGroupsCount: settings.syncAssignedFromGroups
          ? String(data.groups.length)
          : settings.assignedGroupsCount.trim() || String(data.groups.length),
        assignedClassesCount: settings.syncAssignedFromGroups
          ? String(data.groups.length)
          : settings.assignedClassesCount.trim() || String(data.groups.length),
      },
      schoolCard: {
        ...curPed.schoolCard,
        schoolName,
        municipality: settings.municipality.trim(),
        district: settings.district.trim(),
        wilayaCode: resolvedWilaya,
        address: settings.schoolAddress.trim(),
        phone: settings.schoolPhone.trim(),
        email: settings.schoolEmail.trim(),
        foundedDate: settings.foundedDate.trim(),
        directorName: settings.directorName.trim(),
        directorPhone: settings.directorPhone.trim(),
        classesCount: settings.syncAssignedFromGroups
          ? String(data.groups.length)
          : settings.classesCount.trim(),
        groupsCount: settings.syncAssignedFromGroups
          ? String(data.groups.length)
          : settings.groupsCount.trim() || String(data.groups.length),
        studentsCount: settings.syncAssignedFromGroups
          ? totalStudents > 0
            ? String(totalStudents)
            : curPed.schoolCard.studentsCount
          : settings.studentsCount.trim(),
        teachersCount: settings.teachersCount.trim(),
        adminsCount: settings.adminsCount.trim(),
        workersCount: settings.workersCount.trim(),
        educationalFacilities: settings.educationalFacilities.trim(),
        sportsFacilities: settings.sportsFacilities.trim(),
      },
      schoolMap: {
        ...curPed.schoolMap,
        schoolName,
        district: settings.district.trim(),
        municipality: settings.municipality.trim(),
        directorName: settings.directorName.trim(),
      },
      assignedClasses: settings.syncAssignedFromGroups
        ? buildAssignedClassesFromGroups(data.groups)
        : curPed.assignedClasses,
    },
  };
}

/**
 * Generates a complete, isolated NotebookData instance (Attendance + Assessment + Pedagogical)
 * from a teacher's profile details and imported groups/rosters.
 */
export function generateTeacherNotebookData(input: NewTeacherNotebookInput): NotebookData {
  const uid = Date.now().toString(36);
  const effectiveGroupsInput: NewTeacherGroupDraft[] =
    input.groups.length > 0
      ? input.groups
      : [
          {
            id: `grp-${uid}-1`,
            name: 'أولى ابتدائي 1',
            layout: 'landscape',
            rowCount: 25,
            students: [],
          },
        ];

  const groups: GroupData[] = effectiveGroupsInput.map((draft, gIdx) => {
    const gid = draft.id || `grp-${uid}-${gIdx + 1}`;
    const targetRows = Math.min(40, Math.max(20, draft.rowCount, draft.students.length));
    const seededStudents: StudentRow[] = draft.students.slice(0, 45).map((st, sIdx) => ({
      id: `${gid}-s-${sIdx + 1}`,
      name: st.name,
      birthDate: st.birthDate,
      marks: {},
    }));
    return {
      id: gid,
      name: draft.name.trim() || `فوج ${gIdx + 1}`,
      layout: draft.layout,
      rowCount: targetRows,
      students: ensureStudentRows(seededStudents, targetRows),
    };
  });

  const totalStudents = groups.reduce(
    (sum, g) => sum + g.students.filter((s) => s.name.trim()).length,
    0
  );

  const assignedClasses = buildAssignedClassesFromGroups(groups);

  // Pre-seed municipality squads from the first group that has students (or first group)
  const sampleGroupForMunicipality =
    groups.find((g) => g.students.some((s) => s.name.trim())) || groups[0];
  const squadNames = sampleGroupForMunicipality
    ? sampleGroupForMunicipality.students
        .map((s) => s.name.trim())
        .filter(Boolean)
        .slice(0, 40)
    : [];
  const squads: [string[], string[], string[], string[]] = [
    Array.from({ length: 10 }, () => ''),
    Array.from({ length: 10 }, () => ''),
    Array.from({ length: 10 }, () => ''),
    Array.from({ length: 10 }, () => ''),
  ];
  squadNames.forEach((name, i) => {
    const sIdx = i % 4;
    const slot = Math.floor(i / 4);
    if (slot < 10) squads[sIdx][slot] = name;
  });

  const teacherName = input.teacherName.trim() || 'أستاذ التربية البدنية';
  const schoolName = input.schoolName.trim();
  const directorate = input.directorate.trim() || INITIAL_NOTEBOOK_DATA.cover.directorate;
  const seasonYear = input.seasonYear.trim() || INITIAL_NOTEBOOK_DATA.cover.seasonYear;
  const resolvedWilaya =
    input.wilaya.trim() || directorate.replace(/^مديرية التربية لولاية\s*/i, '').trim();

  return {
    ...INITIAL_NOTEBOOK_DATA,
    cover: {
      ...INITIAL_NOTEBOOK_DATA.cover,
      republic: input.republic?.trim() || INITIAL_NOTEBOOK_DATA.cover.republic,
      ministry: input.ministry?.trim() || INITIAL_NOTEBOOK_DATA.cover.ministry,
      directorate,
      schoolName,
      teacherName,
      seasonYear,
      leaveInfoBlank: false,
      customLogoUrl: input.customLogoUrl ?? null,
    },
    gridMeta: {
      ...INITIAL_NOTEBOOK_DATA.gridMeta,
      directorName: input.directorName.trim(),
      inspectorName: input.inspectorName.trim(),
      showSignatures: true,
    },
    landscapeMonths: DEFAULT_LANDSCAPE_MONTHS.map((m) => ({ ...m })),
    portraitMonths: DEFAULT_PORTRAIT_MONTHS.map((m) => ({ ...m })),
    legendItems: DEFAULT_LEGEND_ITEMS.map((item) => ({ ...item })),
    groups,
    colorTheme: resolveColorTheme(input.colorTheme),
    assessment: {
      ...INITIAL_ASSESSMENT_DATA,
      records: {},
      continuous: {
        ...INITIAL_CONTINUOUS_SETTINGS,
        records: {},
      },
      acquis: {
        ...INITIAL_ACQUIS_DATA,
        records: {},
      },
    },
    pedagogical: {
      ...INITIAL_PEDAGOGICAL_DATA,
      teacherCard: {
        ...INITIAL_PEDAGOGICAL_DATA.teacherCard,
        fullName: teacherName,
        birthDate: input.birthDate?.trim() || '',
        birthPlace: input.birthPlace?.trim() || '',
        address: input.address?.trim() || '',
        phone: input.phone.trim(),
        email: input.email.trim(),
        maritalStatus: input.maritalStatus?.trim() || '',
        childrenCount: input.childrenCount?.trim() || '',
        rank: input.rank.trim() || INITIAL_PEDAGOGICAL_DATA.teacherCard.rank,
        degree: input.degree?.trim() || '',
        specialty: input.specialty?.trim() || INITIAL_PEDAGOGICAL_DATA.teacherCard.specialty,
        firstAppointmentDate: input.firstAppointmentDate?.trim() || '',
        schoolAppointmentDate: input.schoolAppointmentDate?.trim() || '',
        schoolName,
        municipality: input.municipality.trim(),
        district: input.district.trim(),
        wilaya: resolvedWilaya,
        assignedGroupsCount: input.assignedGroupsCount?.trim() || String(groups.length),
        assignedClassesCount: input.assignedClassesCount?.trim() || String(groups.length),
      },
      schoolCard: {
        ...INITIAL_PEDAGOGICAL_DATA.schoolCard,
        schoolName,
        municipality: input.municipality.trim(),
        district: input.district.trim(),
        wilayaCode: resolvedWilaya,
        address: input.schoolAddress?.trim() || '',
        phone: input.schoolPhone?.trim() || '',
        email: input.schoolEmail?.trim() || '',
        foundedDate: input.foundedDate?.trim() || '',
        directorName: input.directorName.trim(),
        directorPhone: input.directorPhone?.trim() || '',
        classesCount: input.classesCount?.trim() || String(groups.length),
        groupsCount: input.groupsCount?.trim() || String(groups.length),
        studentsCount:
          input.studentsCount?.trim() || (totalStudents > 0 ? String(totalStudents) : ''),
        teachersCount: input.teachersCount?.trim() || '',
        adminsCount: input.adminsCount?.trim() || '',
        workersCount: input.workersCount?.trim() || '',
        educationalFacilities: input.educationalFacilities?.trim() || '',
        sportsFacilities: input.sportsFacilities?.trim() || '',
      },
      schoolMap: {
        ...INITIAL_PEDAGOGICAL_DATA.schoolMap,
        schoolName,
        district: input.district.trim(),
        municipality: input.municipality.trim(),
        directorName: input.directorName.trim(),
      },
      assignedClasses,
      municipality: {
        ...INITIAL_PEDAGOGICAL_DATA.municipality,
        groupLabel: sampleGroupForMunicipality?.name || '',
        sectionName: sampleGroupForMunicipality?.name || '',
        squads,
      },
    },
  };
}

export function buildRebaiInitialNotebookData(): NotebookData {
  return generateTeacherNotebookData({
    teacherName: REBAI_SCHOOL_INFO.teacherName,
    schoolName: REBAI_SCHOOL_INFO.schoolName,
    directorate: REBAI_SCHOOL_INFO.directorate,
    municipality: REBAI_SCHOOL_INFO.municipality,
    district: '',
    wilaya: REBAI_SCHOOL_INFO.wilaya,
    seasonYear: REBAI_SCHOOL_INFO.seasonYear,
    directorName: '',
    inspectorName: '',
    phone: '',
    email: '',
    rank: 'أستاذ التعليم الابتدائي للتربية البدنية والرياضية',
    groups: buildRebaiGroupDrafts(),
  });
}

function buildSeededDefaultAccounts(now: string): TeacherAccountProfile[] {
  return [
    {
      id: 'teacher-nabti',
      createdAt: now,
      updatedAt: now,
      data: INITIAL_NOTEBOOK_DATA,
    },
    {
      id: 'teacher-rebai',
      createdAt: now,
      updatedAt: now,
      data: buildRebaiInitialNotebookData(),
    },
  ];
}

export function loadTeacherAccountsStore(): TeacherAccountsStore {
  const now = new Date().toISOString();
  try {
    const rawStore = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (rawStore) {
      const parsed = JSON.parse(rawStore) as Partial<TeacherAccountsStore>;
      if (parsed && Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
        const deletedSeededIds = Array.isArray(parsed.deletedSeededIds)
          ? parsed.deletedSeededIds
          : [];
        const accounts: TeacherAccountProfile[] = parsed.accounts.map((acc, idx) => ({
          id: acc.id || `teacher-${idx + 1}`,
          createdAt: acc.createdAt || now,
          updatedAt: acc.updatedAt || now,
          data: normalizeLoadedNotebookData(acc.data),
        }));

        // Ensure الأستاذ ربعي عبد الرزاق (built-in second account) is seeded unless explicitly deleted
        if (
          !accounts.some((a) => a.id === 'teacher-rebai') &&
          !deletedSeededIds.includes('teacher-rebai')
        ) {
          accounts.push({
            id: 'teacher-rebai',
            createdAt: now,
            updatedAt: now,
            data: buildRebaiInitialNotebookData(),
          });
        }

        const activeAccountId = accounts.some((a) => a.id === parsed.activeAccountId)
          ? (parsed.activeAccountId as string)
          : accounts[0].id;
        return {
          version: 1,
          activeAccountId,
          accounts,
          deletedSeededIds,
        };
      }
    }

    // Seamless migration from single-account v4/v3/v2 storage (نابتي عبد المالك)
    const v4Raw = localStorage.getItem(STORAGE_KEY);
    const v3Raw = localStorage.getItem('eps_attendance_notebook_v3');
    const v2Raw = localStorage.getItem('eps_attendance_notebook_v2');
    const legacyRaw = v4Raw || v3Raw || v2Raw;
    let initialData = INITIAL_NOTEBOOK_DATA;
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw) as Partial<NotebookData>;
      initialData = normalizeLoadedNotebookData(legacyParsed, {
        migrateMezianeGroups: !v4Raw,
      });
    }

    return {
      version: 1,
      activeAccountId: 'teacher-nabti',
      accounts: [
        {
          id: 'teacher-nabti',
          createdAt: now,
          updatedAt: now,
          data: initialData,
        },
        {
          id: 'teacher-rebai',
          createdAt: now,
          updatedAt: now,
          data: buildRebaiInitialNotebookData(),
        },
      ],
      deletedSeededIds: [],
    };
  } catch {
    return {
      version: 1,
      activeAccountId: 'teacher-nabti',
      accounts: buildSeededDefaultAccounts(now),
      deletedSeededIds: [],
    };
  }
}

export function saveTeacherAccountsStore(store: TeacherAccountsStore): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(store));
    const active = store.accounts.find((a) => a.id === store.activeAccountId) || store.accounts[0];
    if (active) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(active.data));
    }
  } catch {
    // Ignore storage quota errors
  }
}
