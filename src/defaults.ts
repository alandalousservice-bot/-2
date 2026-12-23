import { INITIAL_ACQUIS_DATA } from './data/acquis5ap';
import { buildMezianeGroups, MEZIANE_SCHOOL_INFO } from './data/mezianeGroups';
import { GroupData, LegendItem, MonthConfig, NotebookData, StudentRow } from './types';
import { DEFAULT_COLOR_THEME } from './utils/colorTheme';

export const STORAGE_KEY = 'eps_attendance_notebook_v4';

export const IMAGE_ASSETS = {
  cover: '/assets/aistudio/ChatGPT_Image_Oct_4__2026__03_52_14_AM-1_c7621272.png',
  legend: '/assets/aistudio/____________________________52d83910.png',
  landscape: '/assets/aistudio/________4__864f2606.png',
  portrait: '/assets/aistudio/________5__4db505e2.png',
  ministryEmblem: '/assets/aistudio/_____________________.svg_eaa4d765.webp',
} as const;

export const DEFAULT_LEGEND_ITEMS: LegendItem[] = [
  {
    id: 'present',
    symbol: 'ح',
    label: 'حاضر',
    description: 'يدل على حضور التلميذ في حصة التربية البدنية والرياضية.',
    colorScheme: 'green',
    iconType: 'check',
  },
  {
    id: 'absent',
    symbol: 'غ',
    label: 'غائب',
    description: 'يدل على غياب التلميذ عن حصة التربية البدنية والرياضية.',
    colorScheme: 'red',
    iconType: 'cross',
  },
  {
    id: 'no-kit',
    symbol: 'ل',
    label: 'عدم إحضار اللباس الرياضي',
    description: 'يدل على عدم إحضار التلميذ للباس الرياضي الخاص بحصة التربية البدنية والرياضية.',
    colorScheme: 'orange',
    iconType: 'shirt',
  },
  {
    id: 'exempt',
    symbol: 'م',
    label: 'معفى',
    description: 'يدل على التلميذ المعفي من ممارسة النشاط البدني بمبرر طبي أو إداري.',
    colorScheme: 'purple',
    iconType: 'doc',
  },
  {
    id: 'bonus',
    symbol: '+',
    label: 'علامة إضافية للرصيد',
    description: 'تمنح هذه العلامة كتقدير إضافي يضاف إلى رصيد التلميذ حسب معايير الأستاذ (المشاركة الفعالة، السلوك الإيجابي، الجهود المبذولة ...).',
    colorScheme: 'blue',
    iconType: 'star',
  },
];

export const DEFAULT_LANDSCAPE_MONTHS: MonthConfig[] = [
  { id: 'sep', name: 'سبتمبر', sessions: 2, headerColor: 'orange' },
  { id: 'oct', name: 'أكتوبر', sessions: 8, headerColor: 'blue' },
  { id: 'nov', name: 'نوفمبر', sessions: 8, headerColor: 'orange' },
  { id: 'dec', name: 'ديسمبر', sessions: 8, headerColor: 'blue' },
  { id: 'jan', name: 'جانفي', sessions: 8, headerColor: 'orange' },
  { id: 'feb', name: 'فيفري', sessions: 8, headerColor: 'blue' },
  { id: 'mar', name: 'مارس', sessions: 8, headerColor: 'orange' },
  { id: 'apr', name: 'أفريل', sessions: 8, headerColor: 'blue' },
  { id: 'may', name: 'ماي', sessions: 4, headerColor: 'orange' },
];

export const DEFAULT_PORTRAIT_MONTHS: MonthConfig[] = [
  { id: 'sep', name: 'سبتمبر', sessions: 2, headerColor: 'orange' },
  { id: 'oct', name: 'أكتوبر', sessions: 4, headerColor: 'blue' },
  { id: 'nov', name: 'نوفمبر', sessions: 4, headerColor: 'orange' },
  { id: 'dec', name: 'ديسمبر', sessions: 4, headerColor: 'blue' },
  { id: 'jan', name: 'جانفي', sessions: 4, headerColor: 'orange' },
  { id: 'feb', name: 'فيفري', sessions: 4, headerColor: 'blue' },
  { id: 'mar', name: 'مارس', sessions: 4, headerColor: 'orange' },
  { id: 'apr', name: 'أفريل', sessions: 4, headerColor: 'blue' },
  { id: 'may', name: 'ماي', sessions: 2, headerColor: 'orange' },
];

export function createEmptyStudents(count: number): StudentRow[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `s-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    marks: {},
  }));
}

export function createDefaultGroup(id: string, name: string, layout: 'landscape' | 'portrait', rowCount = 40): GroupData {
  return {
    id,
    name,
    layout,
    rowCount,
    students: createEmptyStudents(rowCount),
  };
}

export function ensureStudentRows(students: StudentRow[], count: number): StudentRow[] {
  if (students.length >= count) {
    return students.slice(0, count);
  }
  const extra = Array.from({ length: count - students.length }, (_, idx) => ({
    id: `s-extra-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    marks: {},
  }));
  return [...students, ...extra];
}

export const INITIAL_NOTEBOOK_DATA: NotebookData = {
  cover: {
    republic: 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry: 'وزارة التربية الوطنية',
    directorate: MEZIANE_SCHOOL_INFO.directorate,
    titleLine1: 'دفتر',
    titleLine2: 'متابعة الغياب',
    subject: 'للتربية البدنية والرياضية',
    stage: 'للطور الابتدائي',
    schoolLabel: 'المؤسسة:',
    schoolName: MEZIANE_SCHOOL_INFO.schoolName,
    teacherLabel: 'الأستاذ:',
    teacherName: MEZIANE_SCHOOL_INFO.teacherName,
    seasonLabel: 'الموسم الدراسي',
    seasonYear: MEZIANE_SCHOOL_INFO.seasonYear,
    leaveInfoBlank: false,
    customLogoUrl: null,
  },
  legendHeader: {
    title: 'مفتاح متابعة الغياب',
    subtitle: 'لأستاذ التربية البدنية والرياضية',
  },
  legendItems: DEFAULT_LEGEND_ITEMS,
  gridMeta: {
    title: 'دفتر متابعة الغياب',
    subtitle: 'لأستاذ التربية البدنية والرياضية',
    groupLabel: 'الفوج :',
    seasonLabel: 'السنة الدراسية :',
    directorLabel: 'المدير',
    directorName: '',
    inspectorLabel: 'المفتش',
    inspectorName: '',
    showSignatures: true,
    showLocationPin: true,
  },
  landscapeMonths: DEFAULT_LANDSCAPE_MONTHS,
  portraitMonths: DEFAULT_PORTRAIT_MONTHS,
  groups: buildMezianeGroups(),
  printSettings: {
    themeStyle: 'photo-hybrid',
    includeCover: true,
    includeLegend: true,
    includeMarksInPrint: true,
    includeSummaryInPrint: false,
    printScope: 'full',
    showCellBordersBold: false,
  },
  colorTheme: DEFAULT_COLOR_THEME,
  assessment: undefined,
};

export const ASSESSMENT_LEVELS: {
  code: 'أ' | 'ب' | 'ج' | 'د';
  label: string;
  color: string;
  bg: string;
}[] = [
  { code: 'أ', label: 'تحكم تام', color: '#15803d', bg: 'rgba(34, 197, 94, 0.16)' },
  { code: 'ب', label: 'تحكم مقبول', color: '#0369a1', bg: 'rgba(14, 165, 233, 0.16)' },
  { code: 'ج', label: 'تحكم جزئي', color: '#c2410c', bg: 'rgba(249, 115, 22, 0.16)' },
  { code: 'د', label: 'تحكم محدود', color: '#b91c1c', bg: 'rgba(239, 68, 68, 0.16)' },
];

export function inferLevelFromGroupName(groupName: string): string {
  const n = groupName.trim();
  if (n.includes('أولى') || n.includes('الأولى') || n.includes('س1')) return 'السنة الأولى ابتدائي';
  if (n.includes('ثانية') || n.includes('الثانية') || n.includes('س2')) return 'السنة الثانية ابتدائي';
  if (n.includes('ثالثة') || n.includes('الثالثة') || n.includes('س3')) return 'السنة الثالثة ابتدائي';
  if (n.includes('رابعة') || n.includes('الرابعة') || n.includes('س4')) return 'السنة الرابعة ابتدائي';
  if (n.includes('خامسة') || n.includes('الخامسة') || n.includes('س5')) return 'السنة الخامسة ابتدائي';
  return n;
}

export function inferLevelIndexFromGroupName(groupName: string): number {
  const n = groupName.trim();
  if (
    n.includes('أولى') ||
    n.includes('الأولى') ||
    n.includes('اولى') ||
    n.includes('الاولى') ||
    n.includes('س1') ||
    n.includes('01 ابتدائي') ||
    n.includes('1 ابتدائي')
  ) {
    return 0;
  }
  if (n.includes('ثانية') || n.includes('الثانية') || n.includes('س2')) return 1;
  if (n.includes('ثالثة') || n.includes('الثالثة') || n.includes('س3')) return 2;
  if (n.includes('رابعة') || n.includes('الرابعة') || n.includes('س4')) return 3;
  if (n.includes('خامسة') || n.includes('الخامسة') || n.includes('س5')) return 4;
  return 0;
}

/** True only for 1st-year primary groups (where continuous evaluation uses qualitative observation rather than numeric marks). */
export function isFirstYearGroup(groupName: string): boolean {
  const n = groupName.trim();
  return (
    n.includes('أولى') ||
    n.includes('الأولى') ||
    n.includes('اولى') ||
    n.includes('الاولى') ||
    n.includes('س1') ||
    n.includes('01 ابتدائي') ||
    n.includes('1 ابتدائي')
  );
}

export function parseContinuousScore(val: string): number {
  if (!val || !val.trim()) return 0;
  const num = parseFloat(val.replace(',', '.'));
  return Number.isFinite(num) ? num : 0;
}

export function formatContinuousScore(num: number): string {
  const rounded = Math.round(num * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

export const INITIAL_CONTINUOUS_SETTINGS: import('./types').ContinuousEvaluationSettings = {
  title: 'شبكة التقويم المستمر',
  activeFieldId: 0,
  behaviorSectionTitle: 'سلوكيات المشاركة والالتزام في النشاط الحركي (04 نقاط)',
  skillsSectionTitle: 'التحكم في مختلف وضعيات الجسم (06 نقاط)',
  behaviorSumLabel: 'المجموع / 04 نقاط',
  skillsSumLabel: 'المجموع / 06 نقاط',
  finalAvgLabel: 'معدل التقويم المستمر',
  records: {},
};

export const INITIAL_ASSESSMENT_DATA: import('./types').AssessmentData = {
  coverTitleLine1: 'دفتر',
  coverTitleLine2: 'التقويم والتقييم',
  coverTitleLine3: 'المستمر',
  analyticCoverTitle: 'الشبكة التحليلية',
  analyticCoverSub1: 'للتقويم',
  analyticCoverSub2: 'التشخيصي / التحصيلي',
  continuousCoverTitle: 'دفتر المراقبة المستمرة',
  continuousCoverSubtitle: 'للتربية البدنية والرياضية — الطور الابتدائي',
  keyTitle: 'مفتاح الشبكة التحليلية',
  keySubtitle: 'للتقويم التشخيصي والتحصيلي',
  keyLevelLabel: '',
  diagnosticTitle: 'شبكة التقويم التشخيصي',
  summativeTitle: 'شبكة التقويم التحصيلي',
  continuousTitle: 'شبكة التقويم المستمر',
  useContinuousLabel: false,
  showMasteryInDiagnostic: true,
  activeDomainId: 'domain-1',
  domains: [
    {
      id: 'domain-1',
      title: 'الميدان الأول: الوضعيات والتنقلات',
      colorScheme: 'navy',
      iconType: 'run',
      finalCompetency: '',
      criteria: [
        { id: 'd1-c1', num: 1, name: '', indicators: '' },
        { id: 'd1-c2', num: 2, name: '', indicators: '' },
        { id: 'd1-c3', num: 3, name: '', indicators: '' },
        { id: 'd1-c4', num: 4, name: '', indicators: '' },
      ],
    },
    {
      id: 'domain-2',
      title: 'الميدان الثاني: الحركات القاعدية',
      colorScheme: 'orange',
      iconType: 'ball',
      finalCompetency: '',
      criteria: [
        { id: 'd2-c1', num: 1, name: '', indicators: '' },
        { id: 'd2-c2', num: 2, name: '', indicators: '' },
        { id: 'd2-c3', num: 3, name: '', indicators: '' },
        { id: 'd2-c4', num: 4, name: '', indicators: '' },
      ],
    },
    {
      id: 'domain-3',
      title: 'الميدان الثالث: الهيكلة والبناء',
      colorScheme: 'teal',
      iconType: 'cone',
      finalCompetency: '',
      criteria: [
        { id: 'd3-c1', num: 1, name: '', indicators: '' },
        { id: 'd3-c2', num: 2, name: '', indicators: '' },
        { id: 'd3-c3', num: 3, name: '', indicators: '' },
        { id: 'd3-c4', num: 4, name: '', indicators: '' },
      ],
    },
  ],
  records: {},
  continuous: INITIAL_CONTINUOUS_SETTINGS,
  acquis: INITIAL_ACQUIS_DATA,
  printSettings: {
    includeMainCover: true,
    includeAnalyticCover: true,
    includeContinuousCover: true,
    includeKey: true,
    includeDiagnostic: true,
    includeContinuous: true,
    includeSummative: true,
    includeAcquisKey: true,
    includeAcquisGrid: true,
    includeMarksInPrint: true,
    printAllGroups: true,
  },
};

export const SAMPLE_STUDENT_NAMES: string[] = [
  'أحمد بن علي',
  'أمين بودراع',
  'إسلام خالدي',
  'بلال سعيدي',
  'تقي الدين منصوري',
  'حمزة عيساوي',
  'رياض مرابط',
  'زكرياء بوزيد',
  'سارة بلقاسم',
  'سمية حمداني',
  'شيماء بن يحيى',
  'عبد الرحمن قاسي',
  'عماد الدين تواتي',
  'فاطمة الزهراء شريف',
  'كريمة حداد',
  'لينة بوجمعة',
  'محمد أمين زروالي',
  'مريم عباسي',
  'نور الهدى عمراني',
  'هشام بن عمار',
  'وسيم دربال',
  'ياسمين بلحاج',
  'يونس مقدم',
  'زينب بن صالح',
];

export const LEGEND_COLOR_STYLES: Record<
  LegendItem['colorScheme'],
  {
    tileGradient: string;
    tileShadow: string;
    rowBg: string;
    borderColor: string;
    labelColor: string;
    circleGradient: string;
  }
> = {
  green: {
    tileGradient: 'linear-gradient(145deg, #27ae60 0%, #167c40 60%, #0e5a2d 100%)',
    tileShadow: '0 4px 10px rgba(22, 124, 64, 0.35), inset 0 2px 2px rgba(255,255,255,0.45)',
    rowBg: '#eef8f0',
    borderColor: '#48a868',
    labelColor: '#136b36',
    circleGradient: 'linear-gradient(145deg, #28a745 0%, #156d37 100%)',
  },
  red: {
    tileGradient: 'linear-gradient(145deg, #f0483e 0%, #c61c1c 60%, #8f1111 100%)',
    tileShadow: '0 4px 10px rgba(198, 28, 28, 0.35), inset 0 2px 2px rgba(255,255,255,0.42)',
    rowBg: '#fdeeee',
    borderColor: '#e05a55',
    labelColor: '#a61414',
    circleGradient: 'linear-gradient(145deg, #e53935 0%, #9f1414 100%)',
  },
  orange: {
    tileGradient: 'linear-gradient(145deg, #ffbe2e 0%, #f57c00 60%, #c85200 100%)',
    tileShadow: '0 4px 10px rgba(245, 124, 0, 0.35), inset 0 2px 2px rgba(255,255,255,0.5)',
    rowBg: '#fff8e8',
    borderColor: '#f5a623',
    labelColor: '#9e4700',
    circleGradient: 'linear-gradient(145deg, #ffb300 0%, #e66a00 100%)',
  },
  purple: {
    tileGradient: 'linear-gradient(145deg, #9b6fd6 0%, #6a2da6 60%, #481878 100%)',
    tileShadow: '0 4px 10px rgba(106, 45, 166, 0.35), inset 0 2px 2px rgba(255,255,255,0.42)',
    rowBg: '#f3eefb',
    borderColor: '#8d64c7',
    labelColor: '#4c1d7e',
    circleGradient: 'linear-gradient(145deg, #8354c4 0%, #4d228a 100%)',
  },
  blue: {
    tileGradient: 'linear-gradient(145deg, #2b8be6 0%, #0f56a8 60%, #073873 100%)',
    tileShadow: '0 4px 10px rgba(15, 86, 168, 0.35), inset 0 2px 2px rgba(255,255,255,0.45)',
    rowBg: '#eaf3fc',
    borderColor: '#3b82d6',
    labelColor: '#0b4588',
    circleGradient: 'linear-gradient(145deg, #2f80ed 0%, #0b4a96 100%)',
  },
  teal: {
    tileGradient: 'linear-gradient(145deg, #26b8b0 0%, #0d7e7a 60%, #085452 100%)',
    tileShadow: '0 4px 10px rgba(13, 126, 122, 0.35), inset 0 2px 2px rgba(255,255,255,0.45)',
    rowBg: '#ebf8f7',
    borderColor: '#2ba6a0',
    labelColor: '#0a5e5a',
    circleGradient: 'linear-gradient(145deg, #22b2aa 0%, #0a6b67 100%)',
  },
};
