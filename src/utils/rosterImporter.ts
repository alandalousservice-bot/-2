import * as XLSX from 'xlsx';
import { inferLevelIndexFromGroupName } from '../defaults';
import { GridLayout } from '../types';

export interface ParsedStudentEntry {
  name: string;
  birthDate?: string;
  groupName?: string;
}

export interface ParsedImportedGroup {
  name: string;
  layout: GridLayout;
  students: ParsedStudentEntry[];
}

export function inferRecommendedGroupLayout(groupName: string): GridLayout {
  const lvl = inferLevelIndexFromGroupName(groupName);
  // Levels 4AP (3) & 5AP (4) default to portrait, 1AP-3AP (0, 1, 2) default to landscape
  return lvl >= 3 ? 'portrait' : 'landscape';
}

const HEADER_KEYWORDS = [
  'الاسم واللقب',
  'الإسم واللقب',
  'اللقب والاسم',
  'الاسم',
  'الإسم',
  'اللقب',
  'تاريخ الميلاد',
  'تاريخ الإزدياد',
  'تاريخ الازدياد',
  'الرقم',
  'القسم',
  'الفوج',
  'الجنس',
  'nom',
  'prenom',
  'prénom',
  'date',
  'matricule',
];

function isLikelyHeaderText(text: string): boolean {
  const normalized = text.trim().toLowerCase();
  if (!normalized) return true;
  return HEADER_KEYWORDS.some((kw) => normalized === kw || normalized === `${kw}:`);
}

function isRowHeader(cells: string[]): boolean {
  if (cells.length === 0) return true;
  let hits = 0;
  for (const c of cells) {
    if (isLikelyHeaderText(c)) hits++;
  }
  return hits >= 2 || (cells.length === 1 && isLikelyHeaderText(cells[0]));
}

function stripLeadingIndexPrefix(line: string): string {
  return line
    .trim()
    .replace(/^\d+\s*[-–—.):/\\]\s*/, '')
    .replace(/^\d+\s+(?=[\u0600-\u06FFa-zA-Z])/, '')
    .trim();
}

function formatBirthDateCell(val: unknown): string | undefined {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const s = String(val ?? '').trim();
  if (!s) return undefined;
  const iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;
  }
  const dmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return undefined;
}

function isPureDigitsOrIndex(s: string): boolean {
  return /^\d{1,6}$/.test(s.trim());
}

function isGenderToken(s: string): boolean {
  const n = s.trim().toLowerCase();
  return ['ذكر', 'أنثى', 'انثى', 'm', 'f', 'masculin', 'féminin', 'feminin'].includes(n);
}

/**
 * Parses tabular rows (from Excel/CSV or pasted text) into clean student entries.
 * Automatically detects Last Name + First Name columns, Full Name column, Birth Date, and Group/Section column.
 */
export function parseTabularRowsToStudents(
  rawRows: unknown[][]
): { students: ParsedStudentEntry[]; grouped: Record<string, ParsedStudentEntry[]> } {
  const rows: string[][] = rawRows
    .map((r) => (Array.isArray(r) ? r.map((c) => String(c ?? '').trim()) : []))
    .filter((r) => r.some((c) => c.length > 0));

  if (rows.length === 0) {
    return { students: [], grouped: {} };
  }

  // Detect explicit header row (within first 5 rows)
  let headerIdx = -1;
  let lastCol = -1;
  let firstCol = -1;
  let fullCol = -1;
  let birthCol = -1;
  let groupCol = -1;

  for (let i = 0; i < Math.min(5, rows.length); i++) {
    const row = rows[i];
    if (isRowHeader(row)) {
      headerIdx = i;
      row.forEach((cell, cIdx) => {
        const c = cell.trim().toLowerCase();
        if (!c) return;
        if (c.includes('اللقب') && (c.includes('الاسم') || c.includes('الإسم'))) {
          fullCol = cIdx;
        } else if (c === 'اللقب' || c === 'nom' || c.includes('اللقب')) {
          lastCol = cIdx;
        } else if (c === 'الاسم' || c === 'الإسم' || c.includes('prenom') || c.includes('prénom') || c.includes('الاسم')) {
          firstCol = cIdx;
        } else if (c.includes('ميلاد') || c.includes('ازدياد') || c.includes('إزدياد') || c.includes('date')) {
          birthCol = cIdx;
        } else if (c.includes('فوج') || c.includes('قسم') || c.includes('classe') || c.includes('groupe')) {
          groupCol = cIdx;
        }
      });
      break;
    }
  }

  const startIdx = headerIdx >= 0 ? headerIdx + 1 : 0;
  const students: ParsedStudentEntry[] = [];
  const grouped: Record<string, ParsedStudentEntry[]> = {};

  for (let r = startIdx; r < rows.length; r++) {
    const rawRow = rawRows[r] || [];
    const cells = rows[r];
    if (isRowHeader(cells)) continue;

    let name = '';
    let birthDate: string | undefined;
    let groupName: string | undefined;

    if (fullCol >= 0 && cells[fullCol]) {
      name = stripLeadingIndexPrefix(cells[fullCol]);
    } else if (lastCol >= 0 && firstCol >= 0) {
      const ln = cells[lastCol] || '';
      const fn = cells[firstCol] || '';
      name = `${ln} ${fn}`.trim();
    } else if (lastCol >= 0 && cells[lastCol]) {
      name = stripLeadingIndexPrefix(cells[lastCol]);
    } else if (firstCol >= 0 && cells[firstCol]) {
      name = stripLeadingIndexPrefix(cells[firstCol]);
    }

    if (birthCol >= 0 && rawRow[birthCol] !== undefined) {
      birthDate = formatBirthDateCell(rawRow[birthCol]);
    }
    if (groupCol >= 0 && cells[groupCol]) {
      groupName = cells[groupCol].trim();
    }

    // Heuristic fallback when there was no explicit header row
    if (!name) {
      const nameParts: string[] = [];
      for (let c = 0; c < cells.length; c++) {
        const val = cells[c];
        if (!val) continue;
        if (isPureDigitsOrIndex(val)) continue;
        if (isGenderToken(val)) continue;
        const bd = formatBirthDateCell(rawRow[c] ?? val);
        if (bd) {
          if (!birthDate) birthDate = bd;
          continue;
        }
        // Keep up to 2 text tokens (e.g. اللقب + الاسم) as full name
        if (nameParts.length < 2) {
          const cleaned = stripLeadingIndexPrefix(val);
          if (cleaned && !isLikelyHeaderText(cleaned)) {
            nameParts.push(cleaned);
          }
        }
      }
      name = nameParts.join(' ').trim();
    }

    if (!name) continue;
    const entry: ParsedStudentEntry = { name, birthDate, groupName };
    students.push(entry);
    if (groupName) {
      if (!grouped[groupName]) grouped[groupName] = [];
      grouped[groupName].push(entry);
    }
  }

  return { students, grouped };
}

/**
 * Parses pasted text from Excel, CSV, Word, or plain lists (supports tabs, commas, semicolons, or single-line names).
 * Also supports `# اسم الفوج` section headers when pasting multiple groups together.
 */
export function parsePastedStudentList(rawText: string): {
  students: ParsedStudentEntry[];
  groups: ParsedImportedGroup[];
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return { students: [], groups: [] };

  // Check if user used explicit section headers like "# أولى ابتدائي 1"
  const hasSectionHeaders = lines.some((l) => l.startsWith('#'));
  if (hasSectionHeaders) {
    const groups: ParsedImportedGroup[] = [];
    let currentName = 'فوج 1';
    let currentLines: string[] = [];

    const flush = () => {
      if (currentLines.length === 0) return;
      const parsed = parsePastedStudentList(currentLines.join('\n'));
      if (parsed.students.length > 0) {
        groups.push({
          name: currentName,
          layout: inferRecommendedGroupLayout(currentName),
          students: parsed.students,
        });
      }
      currentLines = [];
    };

    for (const line of lines) {
      if (line.startsWith('#')) {
        flush();
        currentName = line.replace(/^#+\s*/, '').trim() || `فوج ${groups.length + 1}`;
      } else {
        currentLines.push(line);
      }
    }
    flush();

    return {
      students: groups.flatMap((g) => g.students),
      groups,
    };
  }

  // Split each line by tab, semicolon, pipe, or comma
  const splitRows = lines.map((line) => {
    if (line.includes('\t')) return line.split('\t');
    if (line.includes(';')) return line.split(';');
    if (line.includes('|')) return line.split('|');
    if (line.includes(',')) return line.split(',');
    return [line];
  });

  const { students, grouped } = parseTabularRowsToStudents(splitRows);
  const groupEntries = Object.entries(grouped);
  const groups: ParsedImportedGroup[] =
    groupEntries.length > 0
      ? groupEntries.map(([gName, list]) => ({
          name: gName,
          layout: inferRecommendedGroupLayout(gName),
          students: list,
        }))
      : [];

  return { students, groups };
}

/**
 * Reads an uploaded Excel (.xlsx/.xls/.ods) or CSV/TSV/TXT file completely client-side.
 * Handles multi-sheet workbooks (each sheet = one group) as well as single-sheet rosters.
 */
export async function parseSpreadsheetFile(file: File): Promise<{
  students: ParsedStudentEntry[];
  groups: ParsedImportedGroup[];
}> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.txt') || lower.endsWith('.csv') || lower.endsWith('.tsv')) {
    const buffer = await file.arrayBuffer();
    let text = new TextDecoder('utf-8', { fatal: false }).decode(buffer);
    // Fallback to Windows-1256 (Arabic) if UTF-8 replacement chars appear
    if (text.includes('\uFFFD')) {
      try {
        text = new TextDecoder('windows-1256').decode(buffer);
      } catch {
        // Keep UTF-8 output
      }
    }
    return parsePastedStudentList(text);
  }

  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array', cellDates: true });
  const sheetNames = workbook.SheetNames || [];

  const allGroups: ParsedImportedGroup[] = [];
  const allStudents: ParsedStudentEntry[] = [];

  for (const sheetName of sheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });
    const { students, grouped } = parseTabularRowsToStudents(rawRows);
    if (students.length === 0) continue;

    allStudents.push(...students);

    const groupedEntries = Object.entries(grouped);
    if (groupedEntries.length > 1) {
      groupedEntries.forEach(([gName, list]) => {
        allGroups.push({
          name: gName,
          layout: inferRecommendedGroupLayout(gName),
          students: list,
        });
      });
    } else {
      const cleanName =
        groupedEntries.length === 1
          ? groupedEntries[0][0]
          : /^sheet\d+$/i.test(sheetName.trim()) || /^ورقة\s*\d+$/i.test(sheetName.trim())
            ? file.name.replace(/\.[^.]+$/, '')
            : sheetName.trim();
      allGroups.push({
        name: cleanName,
        layout: inferRecommendedGroupLayout(cleanName),
        students,
      });
    }
  }

  return { students: allStudents, groups: allGroups };
}
