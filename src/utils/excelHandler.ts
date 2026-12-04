import * as XLSX from 'xlsx';
import { DataRow, ParsedSpreadsheet } from '@/types/cleaner';

let rowCounter = 1;

export function createRowId(): string {
  rowCounter += 1;
  return `row-${Date.now()}-${rowCounter}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Reads an uploaded .xlsx, .xls, or .csv file strictly without auto-editing values.
 * Preserves leading/trailing spaces and exact text as stored in the file.
 */
export async function parseSpreadsheetFile(file: File): Promise<ParsedSpreadsheet> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, {
    type: 'array',
    raw: false,
    cellText: true,
    cellDates: false,
  });

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('الملف لا يحتوي على أي ورقة عمل صالحة.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
    blankrows: false,
  });

  if (matrix.length === 0) {
    throw new Error('ورقة العمل فارغة ولا تحتوي على أعمدة.');
  }

  const rawHeaders = matrix[0] ?? [];
  const usedNames = new Map<string, number>();
  const columns: string[] = rawHeaders.map((cell, idx) => {
    const base = String(cell ?? '').trim() || `عمود_${idx + 1}`;
    const count = usedNames.get(base) ?? 0;
    usedNames.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  const rows: DataRow[] = [];
  for (let r = 1; r < matrix.length; r++) {
    const rawRow = matrix[r] ?? [];
    const rowObj: DataRow = { __rowId: createRowId() };
    columns.forEach((col, cIdx) => {
      const cellVal = rawRow[cIdx];
      rowObj[col] = cellVal === undefined || cellVal === null ? '' : String(cellVal);
    });
    rows.push(rowObj);
  }

  return {
    fileName: file.name,
    columns,
    rows,
  };
}

/**
 * Exports the current manually-reviewed table to an RTL .xlsx Excel file.
 */
export function exportCleanedExcel(
  columns: string[],
  rows: DataRow[],
  originalFileName?: string
): void {
  const exportData = rows.map((row) => {
    const record: Record<string, string> = {};
    for (const col of columns) {
      record[col] = row[col] ?? '';
    }
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData, { header: columns });
  worksheet['!views'] = [{ rightToLeft: true }];

  const workbook = XLSX.utils.book_new();
  workbook.Workbook = { Views: [{ RTL: true }] };
  XLSX.utils.book_append_sheet(workbook, worksheet, 'البيانات_المنظفة');

  const baseName = (originalFileName || 'data')
    .replace(/\.(xlsx|xls|csv)$/i, '')
    .trim();
  const outputName = `cleaned_${baseName || 'data'}.xlsx`;

  XLSX.writeFile(workbook, outputName);
}
