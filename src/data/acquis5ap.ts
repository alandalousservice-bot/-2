import { AcquisCriterion, AcquisEvaluationData, AssessmentLevel } from '../types';

export const ACQUIS_5AP_DEFAULT_CRITERIA: AcquisCriterion[] = [
  {
    id: 'acq-1',
    num: 1,
    name: 'ملاءمة وضعيات الجسم مع مختلف المواقف.',
    indicators: [
      'يتموضع، ينتقل،',
      'يوازن جسمه،',
      'ينسق بين الحركة والإيقاع،',
      'يتواصل إيجابياً مع زملائه.',
    ],
    colorScheme: 'green',
  },
  {
    id: 'acq-2',
    num: 2,
    name: 'التقيد بالتقنيات الملائمة للوضعية و الموقف.',
    indicators: ['يجري، يلعب،', 'يرمي، يدور،', 'يراعي التدرج.'],
    colorScheme: 'orange',
  },
  {
    id: 'acq-3',
    num: 3,
    name: 'توظيف المفاهيم الأساسية للألعاب ومبادئها الأولية.',
    indicators: ['يدافع، يهاجم،', 'يوزع جهده،', 'يحترم قواعد اللعب.'],
    colorScheme: 'blue',
  },
  {
    id: 'acq-4',
    num: 4,
    name: 'استخدام مختلف الوسائل بالكيفية المناسبة.',
    indicators: [
      'يتحكم بالأداة،',
      'يدفع، يمرر،',
      'يراوغ، ينتقل،',
      'يقذف.',
    ],
    colorScheme: 'cyan',
  },
  {
    id: 'acq-5',
    num: 5,
    name: 'الالتزام بأخلاقيات الممارسة.',
    indicators: ['يحترم الغير،', 'يتسامح،', 'يتضامن،', 'يتحمل المسؤولية.'],
    colorScheme: 'rose',
  },
];

export const ACQUIS_LEVELS: {
  code: AssessmentLevel;
  label: string;
  color: string;
  borderColor: string;
  bg: string;
}[] = [
  {
    code: 'أ',
    label: 'تملك أقصى',
    color: '#15803d',
    borderColor: '#16a34a',
    bg: 'rgba(34, 197, 94, 0.14)',
  },
  {
    code: 'ب',
    label: 'تملك مقبول',
    color: '#0369a1',
    borderColor: '#0284c7',
    bg: 'rgba(14, 165, 233, 0.14)',
  },
  {
    code: 'ج',
    label: 'تملك جزئي',
    color: '#c2410c',
    borderColor: '#ea580c',
    bg: 'rgba(249, 115, 22, 0.14)',
  },
  {
    code: 'د',
    label: 'تملك محدود',
    color: '#be123c',
    borderColor: '#e11d48',
    bg: 'rgba(244, 63, 94, 0.14)',
  },
];

export const INITIAL_ACQUIS_DATA: AcquisEvaluationData = {
  keyTitle: 'مفتاح شبكة تقويم المكتسبات للكفاءة الشاملة',
  gridTitle: 'شبكة تقويم الكفاءة الشاملة',
  levelLabel: 'السنة الخامسة ابتدائي',
  globalCompetency: 'التحكم في التعليمات و إنجاز التنقلات الأساسية',
  gridLayout: 'landscape',
  criteria: ACQUIS_5AP_DEFAULT_CRITERIA,
  records: {},
};

export function isFifthYearGroup(groupName: string): boolean {
  const n = groupName.trim();
  return (
    n.includes('خامسة') ||
    n.includes('الخامسة') ||
    n.includes('س5') ||
    n.includes('05 ابتدائي') ||
    n.includes('5 ابتدائي')
  );
}

const GRADE_SCORE: Record<AssessmentLevel, number> = {
  أ: 4,
  ب: 3,
  ج: 2,
  د: 1,
};

/**
 * Computes overall Global Competency grade from the 5 criterion grades (rounded mean)
 * unless the teacher manually sets an explicit override grade.
 */
export function resolveStudentAcquisFinalGrade(
  marks: Record<string, AssessmentLevel>,
  studentId: string
): AssessmentLevel | null {
  const manual = marks[`${studentId}__final`];
  if (manual) return manual;

  const scores: number[] = [];
  for (let i = 1; i <= 5; i++) {
    const lv = marks[`${studentId}__c${i}`];
    if (lv && GRADE_SCORE[lv]) {
      scores.push(GRADE_SCORE[lv]);
    }
  }
  if (scores.length === 0) return null;

  const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
  if (avg >= 3.5) return 'أ';
  if (avg >= 2.5) return 'ب';
  if (avg >= 1.5) return 'ج';
  return 'د';
}
