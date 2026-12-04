'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  ColumnRuleConfig,
  DataRow,
  DuplicatePair,
  HistorySnapshot,
  TableFilter,
} from '@/types/cleaner';
import { exportCleanedExcel, parseSpreadsheetFile } from '@/utils/excelHandler';
import {
  cellIssueKey,
  createDefaultColumnRule,
  evaluateTableIssues,
} from '@/utils/regexRules';
import {
  SAMPLE_COLUMNS,
  SAMPLE_FILE_NAME,
  SAMPLE_UNIQUE_ID_COLUMN,
  buildSampleRows,
  buildSampleRules,
} from '@/utils/sampleData';
import { buildRowPairId, detectDuplicatePairs } from '@/utils/similarityEngine';

function cloneRows(rows: DataRow[]): DataRow[] {
  return rows.map((row) => ({ ...row }));
}

export function useDataCleaner() {
  const [fileName, setFileName] = useState<string>('');
  const [columns, setColumns] = useState<string[]>([]);
  const [rows, setRows] = useState<DataRow[]>([]);
  const [uniqueIdColumn, setUniqueIdColumn] = useState<string>('');
  const [rules, setRules] = useState<Record<string, ColumnRuleConfig>>({});
  const [ignoredPairs, setIgnoredPairs] = useState<string[]>([]);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [filter, setFilter] = useState<TableFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pushHistory = useCallback(
    (actionLabel: string) => {
      setHistory((prev) => [
        ...prev.slice(-49),
        {
          rows: cloneRows(rows),
          ignoredPairs: [...ignoredPairs],
          actionLabel,
        },
      ]);
    },
    [rows, ignoredPairs]
  );

  const showNotice = useCallback((msg: string) => {
    setErrorMessage(null);
    setNotice(msg);
  }, []);

  const loadFromFile = useCallback(async (file: File) => {
    try {
      setErrorMessage(null);
      const parsed = await parseSpreadsheetFile(file);
      const initialRules: Record<string, ColumnRuleConfig> = {};
      parsed.columns.forEach((col) => {
        initialRules[col] = createDefaultColumnRule();
      });

      setFileName(parsed.fileName);
      setColumns(parsed.columns);
      setRows(parsed.rows);
      setUniqueIdColumn(parsed.columns[0] ?? '');
      setRules(initialRules);
      setIgnoredPairs([]);
      setHistory([]);
      setFilter('all');
      setSearchQuery('');
      setNotice(
        `تم استيراد الملف "${parsed.fileName}" (${parsed.rows.length} صفوف) بدون أي تعديل تلقائي.`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'تعذر قراءة الملف المرفوع.';
      setErrorMessage(msg);
    }
  }, []);

  const loadSampleDataset = useCallback(() => {
    setErrorMessage(null);
    setFileName(SAMPLE_FILE_NAME);
    setColumns([...SAMPLE_COLUMNS]);
    setRows(buildSampleRows());
    setUniqueIdColumn(SAMPLE_UNIQUE_ID_COLUMN);
    setRules(buildSampleRules());
    setIgnoredPairs([]);
    setHistory([]);
    setFilter('all');
    setSearchQuery('');
    setNotice('تم تحميل البيانات التجريبية مع قواعد فحص مفعّلة للمعاينة.');
  }, []);

  const exportData = useCallback(() => {
    if (columns.length === 0) return;
    exportCleanedExcel(columns, rows, fileName);
    showNotice(`تم تصدير ملف Excel المنظف (${rows.length} صفوف).`);
  }, [columns, rows, fileName, showNotice]);

  const updateColumnRule = useCallback(
    (column: string, nextRule: ColumnRuleConfig) => {
      setRules((prev) => ({ ...prev, [column]: nextRule }));
      showNotice(`تم تحديث قواعد الفحص للعمود "${column}".`);
    },
    [showNotice]
  );

  const saveManualCellEdit = useCallback(
    (rowId: string, column: string, newValue: string) => {
      const targetRow = rows.find((r) => r.__rowId === rowId);
      if (!targetRow || targetRow[column] === newValue) return;

      pushHistory(`تعديل يدوي لخلية في عمود "${column}"`);
      setRows((prev) =>
        prev.map((row) =>
          row.__rowId === rowId ? { ...row, [column]: newValue } : row
        )
      );
      showNotice(`تم حفظ التعديل اليدوي في العمود "${column}".`);
    },
    [rows, pushHistory, showNotice]
  );

  const resolveKeepSingleRow = useCallback(
    (pair: DuplicatePair, keepRowId: string, unifiedUniqueId?: string) => {
      const deleteRowId = keepRowId === pair.rowIdA ? pair.rowIdB : pair.rowIdA;
      pushHistory(`حذف صف مكرر والإبقاء على صف واحد`);

      setRows((prev) =>
        prev
          .filter((row) => row.__rowId !== deleteRowId)
          .map((row) => {
            if (
              row.__rowId === keepRowId &&
              uniqueIdColumn &&
              unifiedUniqueId !== undefined
            ) {
              return { ...row, [uniqueIdColumn]: unifiedUniqueId };
            }
            return row;
          })
      );

      showNotice(
        unifiedUniqueId !== undefined
          ? `تم توحيد المعرّف الفريد إلى "${unifiedUniqueId}" وحذف الصف المكرر.`
          : 'تم الإبقاء على الصف المختار وحذف الصف المكرر.'
      );
    },
    [uniqueIdColumn, pushHistory, showNotice]
  );

  const resolveMergeRows = useCallback(
    (
      pair: DuplicatePair,
      keepRowId: string,
      mergedValues: Record<string, string>
    ) => {
      const deleteRowId = keepRowId === pair.rowIdA ? pair.rowIdB : pair.rowIdA;
      pushHistory('دمج صفين مكررين وحذف التكرار');

      setRows((prev) =>
        prev
          .filter((row) => row.__rowId !== deleteRowId)
          .map((row) => {
            if (row.__rowId !== keepRowId) return row;
            const updated: DataRow = { __rowId: row.__rowId };
            columns.forEach((col) => {
              updated[col] = mergedValues[col] ?? row[col] ?? '';
            });
            return updated;
          })
      );

      showNotice('تم دمج وتوحيد الصف بالكامل وحذف الصف المكرر بنجاح.');
    },
    [columns, pushHistory, showNotice]
  );

  const markPairDifferentPeople = useCallback(
    (pair: DuplicatePair) => {
      const rowPairId = buildRowPairId(pair.rowIdA, pair.rowIdB);
      pushHistory('تأكيد أن الصفين لشخصين مختلفين');
      setIgnoredPairs((prev) =>
        prev.includes(rowPairId) ? prev : [...prev, rowPairId]
      );
      showNotice('تم اعتماد الصفين كشخصين مختلفين وإخفاء التنبيه لهذا الزوج.');
    },
    [pushHistory, showNotice]
  );

  const undoLastAction = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRows(last.rows);
      setIgnoredPairs(last.ignoredPairs);
      setNotice(`تم التراجع عن: ${last.actionLabel}`);
      return prev.slice(0, -1);
    });
  }, []);

  const { cellIssuesMap, columnIssueCounts, totalCellIssues } = useMemo(
    () => evaluateTableIssues(rows, columns, rules),
    [rows, columns, rules]
  );

  const duplicatePairs = useMemo(
    () =>
      detectDuplicatePairs(rows, columns, uniqueIdColumn, rules, ignoredPairs),
    [rows, columns, uniqueIdColumn, rules, ignoredPairs]
  );

  const rowDuplicateMap = useMemo(() => {
    const map = new Map<string, DuplicatePair[]>();
    for (const pair of duplicatePairs) {
      const listA = map.get(pair.rowIdA) ?? [];
      listA.push(pair);
      map.set(pair.rowIdA, listA);

      const listB = map.get(pair.rowIdB) ?? [];
      listB.push(pair);
      map.set(pair.rowIdB, listB);
    }
    return map;
  }, [duplicatePairs]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return rows
      .map((row, index) => ({ row, rowIndex: index + 1 }))
      .filter(({ row }) => {
        if (filter === 'issues') {
          const hasCellIssue = columns.some(
            (col) => (cellIssuesMap.get(cellIssueKey(row.__rowId, col))?.length ?? 0) > 0
          );
          const hasDup = (rowDuplicateMap.get(row.__rowId)?.length ?? 0) > 0;
          if (!hasCellIssue && !hasDup) return false;
        } else if (filter === 'duplicates') {
          if ((rowDuplicateMap.get(row.__rowId)?.length ?? 0) === 0) {
            return false;
          }
        }

        if (query) {
          return columns.some((col) =>
            (row[col] ?? '').toLowerCase().includes(query)
          );
        }
        return true;
      });
  }, [rows, columns, filter, searchQuery, cellIssuesMap, rowDuplicateMap]);

  return {
    fileName,
    columns,
    rows,
    filteredRows,
    uniqueIdColumn,
    setUniqueIdColumn,
    rules,
    historyCount: history.length,
    lastHistoryLabel: history[history.length - 1]?.actionLabel,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    notice,
    errorMessage,
    clearNotice: () => setNotice(null),
    clearError: () => setErrorMessage(null),
    cellIssuesMap,
    columnIssueCounts,
    totalCellIssues,
    duplicatePairs,
    rowDuplicateMap,
    loadFromFile,
    loadSampleDataset,
    exportData,
    updateColumnRule,
    saveManualCellEdit,
    resolveKeepSingleRow,
    resolveMergeRows,
    markPairDifferentPeople,
    undoLastAction,
  };
}
