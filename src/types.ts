export type PageView = 'cover' | 'legend' | 'landscape' | 'portrait';

export type GridLayout = 'landscape' | 'portrait';

export type ThemeStyle = 'photo-hybrid' | 'vector-clean';

export type PrintScope =
  | 'full'
  | 'current'
  | 'grids-only'
  | 'landscape-only'
  | 'portrait-only';

export type AttendanceKeyId = 'present' | 'absent' | 'no-kit' | 'exempt' | 'bonus';

export interface LegendItem {
  id: AttendanceKeyId | string;
  symbol: string;
  label: string;
  description: string;
  colorScheme: 'green' | 'red' | 'orange' | 'purple' | 'blue' | 'teal';
  iconType: 'check' | 'cross' | 'shirt' | 'doc' | 'star' | 'clock';
}

export interface MonthConfig {
  id: string;
  name: string;
  sessions: number;
  headerColor: 'orange' | 'blue';
}

export interface StudentRow {
  id: string;
  name: string;
  birthDate?: string;
  marks: Record<string, string>;
}

export interface GroupData {
  id: string;
  name: string;
  layout: GridLayout;
  rowCount: number;
  students: StudentRow[];
}

export interface CoverInfo {
  republic: string;
  ministry: string;
  directorate: string;
  titleLine1: string;
  titleLine2: string;
  subject: string;
  stage: string;
  schoolLabel: string;
  schoolName: string;
  teacherLabel: string;
  teacherName: string;
  seasonLabel: string;
  seasonYear: string;
  leaveInfoBlank: boolean;
  customLogoUrl: string | null;
}

export interface LegendHeader {
  title: string;
  subtitle: string;
}

export interface GridHeaderFooter {
  title: string;
  subtitle: string;
  groupLabel: string;
  seasonLabel: string;
  directorLabel: string;
  directorName: string;
  inspectorLabel: string;
  inspectorName: string;
  showSignatures: boolean;
  showLocationPin: boolean;
}

export interface PrintSettings {
  themeStyle: ThemeStyle;
  includeCover: boolean;
  includeLegend: boolean;
  includeMarksInPrint: boolean;
  includeSummaryInPrint: boolean;
  printScope: PrintScope;
  showCellBordersBold: boolean;
}

export interface GradientPair {
  start: string;
  end: string;
}

export interface NotebookColorTheme {
  presetId: string;
  primary: GradientPair;
  secondary: GradientPair;
}

export interface NotebookData {
  cover: CoverInfo;
  legendHeader: LegendHeader;
  legendItems: LegendItem[];
  gridMeta: GridHeaderFooter;
  landscapeMonths: MonthConfig[];
  portraitMonths: MonthConfig[];
  groups: GroupData[];
  printSettings: PrintSettings;
  colorTheme?: NotebookColorTheme;
  assessment?: AssessmentData;
  pedagogical?: PedagogicalData;
}

/* ==================== ASSESSMENT & CONTINUOUS EVALUATION TYPES ==================== */

export type NotebookMode = 'attendance' | 'assessment' | 'pedagogical';

export type PedagogicalPageView =
  | 'ped-cover'
  | 'ped-basmala'
  | 'ped-teacher'
  | 'ped-school'
  | 'ped-school-map'
  | 'ped-schedule'
  | 'ped-inventory'
  | 'ped-exempt'
  | 'ped-municipality-cover'
  | 'ped-municipality-sheet';

export type PedagogicalPrintScope =
  | 'ped-full'
  | 'ped-current'
  | 'ped-admin-only'
  | 'ped-municipality-only';

export type AssessmentPageView =
  | 'assess-cover'
  | 'assess-analytic-cover'
  | 'assess-continuous-cover'
  | 'assess-key'
  | 'assess-diagnostic'
  | 'assess-continuous'
  | 'assess-summative'
  | 'assess-acquis-key'
  | 'assess-acquis-grid';

export type AssessmentGridKind = 'diagnostic' | 'summative';

export type AssessmentLevel = 'أ' | 'ب' | 'ج' | 'د';

export type AssessmentPrintScope =
  | 'assess-full'
  | 'assess-current'
  | 'assess-key-only'
  | 'assess-diagnostic-only'
  | 'assess-continuous-only'
  | 'assess-summative-only'
  | 'assess-acquis-only';

export interface AssessmentCriterion {
  id: string;
  num: number;
  name: string;
  indicators: string;
}

export interface AssessmentDomain {
  id: string;
  title: string;
  colorScheme: 'navy' | 'orange' | 'teal';
  iconType: 'run' | 'ball' | 'cone';
  finalCompetency: string;
  criteria: AssessmentCriterion[];
}

export interface AssessmentGridRecord {
  /** Key: `${studentId}__c${1..4}` or `${studentId}__final` */
  marks: Record<string, AssessmentLevel>;
  /** Key: studentId */
  notes: Record<string, string>;
  pageCounter: string;
}

export interface AssessmentPrintSettings {
  includeMainCover: boolean;
  includeAnalyticCover: boolean;
  includeContinuousCover: boolean;
  includeKey: boolean;
  includeDiagnostic: boolean;
  includeContinuous: boolean;
  includeSummative: boolean;
  includeAcquisKey?: boolean;
  includeAcquisGrid?: boolean;
  includeMarksInPrint: boolean;
  printAllGroups: boolean;
}

export interface CriterionGroup {
  title: string;
  indicators: [string, string, string];
}

export interface LevelDef {
  id: number;
  name: string;
  shortName: string;
  defaultLabel: string;
  defaultRows: number;
  secondBehavior: string;
  groups: [CriterionGroup, CriterionGroup, CriterionGroup, CriterionGroup];
}

export interface FieldDef {
  id: number;
  name: string;
  shortName: string;
  levels: LevelDef[];
}

export interface ThemeColors {
  title: string;
  head: string;
  sub: string;
  zebra: string;
  sum: string;
  line: string;
}

export interface ThemePreset {
  id: string;
  label: string;
  colors: ThemeColors;
}

export interface ContinuousStudentScores {
  behaviors: [string, string, string, string];
  skills: [string, string, string, string];
}

export interface ContinuousSheetRecord {
  /** Key: studentId */
  scores: Record<string, ContinuousStudentScores>;
  /** Key: studentId — qualitative pedagogical remarks (used on 1AP observation grid) */
  notes?: Record<string, string>;
  behaviorMaxPoints?: [number, number, number, number];
  groupMaxPoints?: [number, number, number, number];
}

export interface ContinuousEvaluationSettings {
  title: string;
  activeFieldId: number; // 0 = الوضعيات والتنقلات, 1 = الحركات القاعدية, 2 = الهيكلة والبناء
  behaviorSectionTitle: string;
  skillsSectionTitle: string;
  behaviorSumLabel: string;
  skillsSumLabel: string;
  finalAvgLabel: string;
  /** Key: `${groupId}__f${fieldId}` */
  records: Record<string, ContinuousSheetRecord>;
}

export interface AcquisCriterion {
  id: string;
  num: number;
  name: string;
  indicators: string[];
  colorScheme: 'green' | 'orange' | 'blue' | 'cyan' | 'rose';
}

export interface AcquisRecord {
  /** Key: `${studentId}__c${1..5}` or `${studentId}__final` */
  marks: Record<string, AssessmentLevel>;
}

export interface AcquisEvaluationData {
  keyTitle: string;
  gridTitle: string;
  levelLabel: string;
  globalCompetency: string;
  gridLayout?: 'landscape' | 'portrait';
  criteria: AcquisCriterion[];
  /** Key: groupId */
  records: Record<string, AcquisRecord>;
}

export interface AssessmentData {
  coverTitleLine1: string;
  coverTitleLine2: string;
  coverTitleLine3: string;
  analyticCoverTitle: string;
  analyticCoverSub1: string;
  analyticCoverSub2: string;
  continuousCoverTitle: string;
  continuousCoverSubtitle: string;
  keyTitle: string;
  keySubtitle: string;
  keyLevelLabel: string;
  keyLevelIndex?: number; // 0=1AP .. 4=5AP
  printAllKeyLevels?: boolean;
  /** Optional user edits per `${levelIndex}__${domainId}` overriding official annual plan defaults */
  levelDomainOverrides?: Record<
    string,
    {
      finalCompetency?: string;
      criteria?: Record<number, { name?: string; indicators?: string }>;
    }
  >;
  diagnosticTitle: string;
  summativeTitle: string;
  continuousTitle: string;
  useContinuousLabel: boolean;
  showMasteryInDiagnostic: boolean;
  activeDomainId: string;
  domains: AssessmentDomain[];
  /** Key: `${groupId}__${domainId}__${kind}` */
  records: Record<string, AssessmentGridRecord>;
  continuous?: ContinuousEvaluationSettings;
  acquis?: AcquisEvaluationData;
  printSettings: AssessmentPrintSettings;
}

/* ==================== PEDAGOGICAL NOTEBOOK TYPES (الدفتر البيداغوجي) ==================== */

export interface PedagogicalTeacherCard {
  fullName: string;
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
  schoolName: string;
  municipality: string;
  district: string;
  wilaya: string;
  assignedGroupsCount: string;
  assignedClassesCount: string;
  notes: [string, string, string, string];
}

export interface PedagogicalSchoolCard {
  schoolName: string;
  municipality: string;
  district: string;
  wilayaCode: string;
  address: string;
  phone: string;
  email: string;
  foundedDate: string;
  directorName: string;
  directorPhone: string;
  classesCount: string;
  groupsCount: string;
  studentsCount: string;
  teachersCount: string;
  adminsCount: string;
  workersCount: string;
  educationalFacilities: string;
  sportsFacilities: string;
  notes1: string;
  notes2: string;
}

export interface PedagogicalSchoolMapData {
  schoolName: string;
  district: string;
  municipality: string;
  directorName: string;
  customMapUrl: string | null;
  legend: string[];
}

export interface PedagogicalScheduleRow {
  period: string;
  sun: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
}

export interface PedagogicalAssignedClassRow {
  num: string;
  level: string;
  section: string;
  group: string;
  studentsCount: string;
  notes: string;
}

export type PedagogicalEquipmentIconId =
  | 'soccer'
  | 'basketball'
  | 'volleyball'
  | 'tennis'
  | 'pingpong'
  | 'cone'
  | 'hoops'
  | 'whistle'
  | 'stopwatch'
  | 'hurdle'
  | 'ladder'
  | 'discs'
  | 'jumprope'
  | 'dumbbell'
  | 'net'
  | 'mat'
  | 'none';

export interface PedagogicalInventoryRow {
  num: string;
  iconId: PedagogicalEquipmentIconId;
  name: string;
  quantity: string;
  condition: string;
  notes: string;
}

export interface PedagogicalExemptRow {
  studentName: string;
  section: string;
  notes: string;
}

export interface PedagogicalMunicipalityData {
  groupLabel: string;
  squads: [string[], string[], string[], string[]];
  femalesCount: string;
  exemptCount: string;
  sectionName: string;
  malesCount: string;
  equipmentManager: string;
}

export interface PedagogicalPrintSettings {
  includeCover: boolean;
  includeBasmala: boolean;
  includeTeacher: boolean;
  includeSchool: boolean;
  includeSchoolMap: boolean;
  includeSchedule: boolean;
  includeInventory: boolean;
  includeExempt: boolean;
  includeMunicipalityCover: boolean;
  includeMunicipalitySheet: boolean;
}

export interface PedagogicalData {
  coverTitleLine1: string;
  coverTitleLine2: string;
  basmalaLine: string;
  basmalaVerse: string;
  basmalaSurah: string;
  municipalityCoverTitle1: string;
  municipalityCoverTitle2: string;
  municipalityCoverSubtitle: string;
  teacherCard: PedagogicalTeacherCard;
  schoolCard: PedagogicalSchoolCard;
  schoolMap: PedagogicalSchoolMapData;
  scheduleRows: PedagogicalScheduleRow[];
  assignedClasses: PedagogicalAssignedClassRow[];
  inventoryRows: PedagogicalInventoryRow[];
  exemptArticleText: string;
  exemptRows: PedagogicalExemptRow[];
  municipality: PedagogicalMunicipalityData;
  printSettings: PedagogicalPrintSettings;
}

export interface TeacherAccountProfile {
  id: string;
  createdAt: string;
  updatedAt: string;
  data: NotebookData;
}

export interface TeacherAccountsStore {
  version: number;
  activeAccountId: string;
  accounts: TeacherAccountProfile[];
  deletedSeededIds?: string[];
}

