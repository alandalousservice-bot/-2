import {
  PedagogicalAssignedClassRow,
  PedagogicalData,
  PedagogicalExemptRow,
  PedagogicalInventoryRow,
  PedagogicalScheduleRow,
} from '../types';
import { MEZIANE_SCHOOL_INFO } from './mezianeGroups';

export const PEDAGOGICAL_IMAGE_ASSETS = {
  mainCoverBg: '/assets/aistudio/ChatGPT_Image_Oct_4__2026__03_52_15_AM-2_df1ea0d6.png',
  basmalaBg: '/assets/aistudio/Islamic_Education_and_Sports_Poster_b36cc1c2.png',
  municipalityCoverBg: '/assets/aistudio/ChatGPT_Image_Oct_9__2026__02_51_32_AM-5_cf68432e.png',
} as const;

export const DEFAULT_SCHEDULE_ROWS: PedagogicalScheduleRow[] = [
  { period: '08:00 - 09:00', sun: '', mon: '', tue: '', wed: '', thu: '' },
  { period: '09:00 - 10:00', sun: '', mon: '', tue: '', wed: '', thu: '' },
  { period: '10:15 - 11:15', sun: '', mon: '', tue: '', wed: '', thu: '' },
  { period: '11:15 - 12:15', sun: '', mon: '', tue: '', wed: '', thu: '' },
  { period: '13:00 - 14:00', sun: '', mon: '', tue: '', wed: '', thu: '' },
  { period: '14:00 - 15:00', sun: '', mon: '', tue: '', wed: '', thu: '' },
  { period: '15:00 - 16:00', sun: '', mon: '', tue: '', wed: '', thu: '' },
];

export const DEFAULT_ASSIGNED_CLASS_ROWS: PedagogicalAssignedClassRow[] = Array.from(
  { length: 8 },
  (_, idx) => ({
    num: String(idx + 1).padStart(2, '0'),
    level: '',
    section: '',
    group: '',
    studentsCount: '',
    notes: '',
  })
);

export const DEFAULT_INVENTORY_ROWS: PedagogicalInventoryRow[] = [
  { num: '01', iconId: 'soccer', name: 'كرات القدم', quantity: '', condition: '', notes: '' },
  { num: '02', iconId: 'basketball', name: 'كرات السلة', quantity: '', condition: '', notes: '' },
  { num: '03', iconId: 'volleyball', name: 'كرات الطائرة', quantity: '', condition: '', notes: '' },
  { num: '04', iconId: 'tennis', name: 'كرات المضرب', quantity: '', condition: '', notes: '' },
  { num: '05', iconId: 'pingpong', name: 'مضارب تنس الطاولة', quantity: '', condition: '', notes: '' },
  { num: '06', iconId: 'cone', name: 'أقماع كبيرة', quantity: '', condition: '', notes: '' },
  { num: '07', iconId: 'hoops', name: 'حلقات', quantity: '', condition: '', notes: '' },
  { num: '08', iconId: 'whistle', name: 'صافرات', quantity: '', condition: '', notes: '' },
  { num: '09', iconId: 'stopwatch', name: 'ميقاتي', quantity: '', condition: '', notes: '' },
  { num: '10', iconId: 'hurdle', name: 'حواجز قفز', quantity: '', condition: '', notes: '' },
  { num: '11', iconId: 'ladder', name: 'سلم الرشاقة', quantity: '', condition: '', notes: '' },
  { num: '12', iconId: 'discs', name: 'أقماع مسطحة (صحون)', quantity: '', condition: '', notes: '' },
  { num: '13', iconId: 'jumprope', name: 'حبال القفز', quantity: '', condition: '', notes: '' },
  { num: '14', iconId: 'dumbbell', name: 'أثقال خفيفة', quantity: '', condition: '', notes: '' },
  { num: '15', iconId: 'net', name: 'شبكة رياضية', quantity: '', condition: '', notes: '' },
  { num: '16', iconId: 'mat', name: 'بساط جمباز', quantity: '', condition: '', notes: '' },
  { num: '17', iconId: 'none', name: '', quantity: '', condition: '', notes: '' },
  { num: '18', iconId: 'none', name: '', quantity: '', condition: '', notes: '' },
  { num: '19', iconId: 'none', name: '', quantity: '', condition: '', notes: '' },
  { num: '20', iconId: 'none', name: '', quantity: '', condition: '', notes: '' },
];

export const DEFAULT_EXEMPT_ROWS: PedagogicalExemptRow[] = Array.from(
  { length: 18 },
  () => ({
    studentName: '',
    section: '',
    notes: '',
  })
);

export const INITIAL_PEDAGOGICAL_DATA: PedagogicalData = {
  coverTitleLine1: 'الدفتر',
  coverTitleLine2: 'البيداغوجي',
  basmalaLine: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ',
  basmalaVerse: '﴿ وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ وَرَسُولُهُ وَالْمُؤْمِنُونَ ﴾',
  basmalaSurah: '[ التوبة : 105 ]',
  municipalityCoverTitle1: 'البلديات',
  municipalityCoverTitle2: 'التربوية',
  municipalityCoverSubtitle: 'لأستاذ التربية البدنية والرياضية',
  teacherCard: {
    fullName: MEZIANE_SCHOOL_INFO.teacherName,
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
    schoolName: MEZIANE_SCHOOL_INFO.schoolName,
    municipality: '',
    district: '',
    wilaya: '',
    assignedGroupsCount: '7',
    assignedClassesCount: '7',
    notes: ['', '', '', ''],
  },
  schoolCard: {
    schoolName: MEZIANE_SCHOOL_INFO.schoolName,
    municipality: '',
    district: '',
    wilayaCode: '',
    address: '',
    phone: '',
    email: '',
    foundedDate: '',
    directorName: '',
    directorPhone: '',
    classesCount: '',
    groupsCount: '7',
    studentsCount: '197',
    teachersCount: '',
    adminsCount: '',
    workersCount: '',
    educationalFacilities: '',
    sportsFacilities: '',
    notes1: '',
    notes2: '',
  },
  schoolMap: {
    schoolName: MEZIANE_SCHOOL_INFO.schoolName,
    district: '',
    municipality: '',
    directorName: '',
    customMapUrl: null,
    legend: Array.from({ length: 10 }, () => ''),
  },
  scheduleRows: DEFAULT_SCHEDULE_ROWS,
  assignedClasses: DEFAULT_ASSIGNED_CLASS_ROWS,
  inventoryRows: DEFAULT_INVENTORY_ROWS,
  exemptArticleText:
    'لا يكون الإعفاء من حصة التربية البدنية والرياضية إلا لأسباب صحية وبناءً على شهادة طبية يمنحها طبيب الصحة المدرسية أو طبيب من القطاع العام العمومي أو طبيب مختص ومعتمد.',
  exemptRows: DEFAULT_EXEMPT_ROWS,
  municipality: {
    groupLabel: '',
    squads: [
      Array.from({ length: 10 }, () => ''),
      Array.from({ length: 10 }, () => ''),
      Array.from({ length: 10 }, () => ''),
      Array.from({ length: 10 }, () => ''),
    ],
    femalesCount: '',
    exemptCount: '',
    sectionName: '',
    malesCount: '',
    equipmentManager: '',
  },
  printSettings: {
    includeCover: true,
    includeBasmala: true,
    includeTeacher: true,
    includeSchool: true,
    includeSchoolMap: true,
    includeSchedule: true,
    includeInventory: true,
    includeExempt: true,
    includeMunicipalityCover: true,
    includeMunicipalitySheet: true,
  },
};
