'use client';

import React, { useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  GitCompareArrows,
  Pencil,
  Upload,
} from 'lucide-react';
import {
  CellIssue,
  ColumnRuleConfig,
  DataRow,
  DuplicatePair,
} from '@/types/cleaner';
import { cellIssueKey } from '@/utils/regexRules';
import { TableHeaderCell } from './TableHeaderCell';

interface FilteredRowItem {
  row: DataRow;
  rowIndex: number;
}

interface DataTableProps {
  columns: string[];
  filteredRows: FilteredRowItem[];
  totalRows: number;
  uniqueIdColumn: string;
  rules: Record<string, ColumnRuleConfig>;
  cellIssuesMap: Map<string, CellIssue[]>;
  columnIssueCounts: Record<string, number>;
  rowDuplicateMap: Map<string, DuplicatePair[]>;
  onOpenColumnRules: (column: string) => void;
  onSelectCell: (rowId: string, column: string) => void;
  onOpenDuplicatePair: (pair: DuplicatePair) => void;
  onUploadFile: (file: File) => void;
  onLoadSample: () => void;
}

function renderCellDisplay(value: string, hasSpaceIssue: boolean) {
  if (value === '') {
    return <span className="italic text-slate-400">فارغ</span>;
  }
  if (!hasSpaceIssue) {
    return <span className="break-words">{value}</span>;
  }
  // Visually reveal leading/trailing/repeated spaces without mutating underlying text
  const parts = value.split(/( {2,}|^ +| +$)/g).filter((p) => p !== '');
  return (
    <span className="break-words whitespace-pre-wrap">
      {parts.map((part, idx) =>
        /^ +$/.test(part) ? (
          <span
            key={idx}
            title="مسافة زائدة"
            className="rounded bg-amber-200/90 px-0.5 font-mono text-[11px] text-amber-900"
          >
            {'·'.repeat(part.length)}
          </span>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </span>
  );
}

export function DataTable({
  columns,
  filteredRows,
  totalRows,
  uniqueIdColumn,
  rules,
  cellIssuesMap,
  columnIssueCounts,
  rowDuplicateMap,
  onOpenColumnRules,
  onSelectCell,
  onOpenDuplicatePair,
  onUploadFile,
  onLoadSample,
}: DataTableProps) {
  const emptyUploadRef = useRef<HTMLInputElement>(null);

  if (columns.length === 0) {
    return (
      <div className="mx-auto mt-10 max-w-2xl rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <FileSpreadsheet className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          ابدأ بفحص وتنظيف ملفات Excel أو CSV يدوياً
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
          لا يتم إجراء أي تعديل تلقائي على البيانات. تعرض الأداة تنبيهات دقيقة لكل
          خلية ولكل حالة تكرار أو تشابه، ويبقى القرار والتعديل بيد الموظف بالكامل.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <input
            ref={emptyUploadRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFile(file);
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => emptyUploadRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Upload className="h-4 w-4" />
            رفع ملف Excel / CSV
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Database className="h-4 w-4 text-indigo-600" />
            تحميل بيانات تجريبية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-right text-sm">
          <thead>
            <tr>
              <th className="w-12 whitespace-nowrap border-b border-l border-slate-200 bg-slate-100/90 px-3 py-2.5 text-center text-xs font-bold text-slate-600">
                #
              </th>
              <th className="w-36 whitespace-nowrap border-b border-l border-slate-200 bg-slate-100/90 px-3 py-2.5 text-center text-xs font-bold text-slate-600">
                حالة الصف
              </th>
              {columns.map((col) => (
                <TableHeaderCell
                  key={col}
                  column={col}
                  isUniqueId={col === uniqueIdColumn}
                  rule={rules[col]}
                  issueCount={columnIssueCounts[col] ?? 0}
                  onOpenRules={onOpenColumnRules}
                />
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="px-6 py-12 text-center text-sm text-slate-500"
                >
                  لا توجد صفوف مطابقة لخيارات التصفية أو البحث الحالية (إجمالي الصفوف:{' '}
                  {totalRows}).
                </td>
              </tr>
            ) : (
              filteredRows.map(({ row, rowIndex }) => {
                const rowDuplicates = rowDuplicateMap.get(row.__rowId) ?? [];
                const hasSameIdDup = rowDuplicates.some((p) => p.kind === 'same_id');
                const hasDiffIdDup = rowDuplicates.some(
                  (p) => p.kind === 'different_id'
                );

                return (
                  <tr
                    key={row.__rowId}
                    className={`transition hover:bg-slate-50/80 ${
                      hasSameIdDup
                        ? 'bg-rose-50/35'
                        : hasDiffIdDup
                        ? 'bg-amber-50/35'
                        : 'bg-white'
                    }`}
                  >
                    <td className="border-l border-slate-200 px-3 py-2.5 text-center font-mono text-xs text-slate-500">
                      {rowIndex}
                    </td>

                    <td className="border-l border-slate-200 px-2.5 py-2 text-center">
                      {rowDuplicates.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => onOpenDuplicatePair(rowDuplicates[0])}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            hasSameIdDup
                              ? 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                              : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                          }`}
                        >
                          <GitCompareArrows className="h-3.5 w-3.5" />
                          {hasSameIdDup ? 'تكرار نفس ID' : 'تشابه ID مختلف'}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          سليم
                        </span>
                      )}
                    </td>

                    {columns.map((col) => {
                      const rawValue = row[col] ?? '';
                      const issues =
                        cellIssuesMap.get(cellIssueKey(row.__rowId, col)) ?? [];
                      const hasIssues = issues.length > 0;
                      const hasSpaceIssue = issues.some((i) => i.type === 'spaces');

                      return (
                        <td
                          key={col}
                          onClick={() => onSelectCell(row.__rowId, col)}
                          title="انقر للفحص والتعديل اليدوي"
                          className={`group cursor-pointer border-l border-slate-200 px-3 py-2 align-top transition ${
                            hasIssues
                              ? 'bg-rose-50/70 hover:bg-rose-100/70'
                              : 'hover:bg-indigo-50/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1 text-slate-800">
                              {renderCellDisplay(rawValue, hasSpaceIssue)}
                            </div>
                            <Pencil className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition group-hover:text-indigo-600 group-hover:opacity-100" />
                          </div>

                          {hasIssues && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {issues.map((issue, idx) => (
                                <span
                                  key={`${issue.type}-${idx}`}
                                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                    issue.type === 'spaces'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  <AlertCircle className="h-3 w-3" />
                                  {issue.label}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
