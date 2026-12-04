'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { ColumnRulesDrawer } from '@/components/ColumnRulesDrawer';
import { DataTable } from '@/components/DataTable';
import { DuplicateBanner } from '@/components/DuplicateBanner';
import { DuplicateResolverModal } from '@/components/DuplicateResolverModal';
import { ManualEditModal } from '@/components/ManualEditModal';
import { TopToolbar } from '@/components/TopToolbar';
import { useDataCleaner } from '@/hooks/useDataCleaner';
import { ActiveCellTarget, DuplicatePair } from '@/types/cleaner';
import { cellIssueKey } from '@/utils/regexRules';

export default function HomePage() {
  const cleaner = useDataCleaner();

  const [rulesDrawerColumn, setRulesDrawerColumn] = useState<string | null>(
    null
  );
  const [activeCell, setActiveCell] = useState<ActiveCellTarget | null>(null);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [activePairIndex, setActivePairIndex] = useState(0);

  const activeCellRowInfo = useMemo(() => {
    if (!activeCell) return null;
    const idx = cleaner.rows.findIndex((r) => r.__rowId === activeCell.rowId);
    if (idx === -1) return null;
    return { row: cleaner.rows[idx], rowIndex: idx + 1 };
  }, [activeCell, cleaner.rows]);

  const activeCellIssues = useMemo(() => {
    if (!activeCell) return [];
    return (
      cleaner.cellIssuesMap.get(
        cellIssueKey(activeCell.rowId, activeCell.column)
      ) ?? []
    );
  }, [activeCell, cleaner.cellIssuesMap]);

  const activeDateContextValues = useMemo(
    () =>
      activeCell
        ? cleaner.rows.map((row) => row[activeCell.column] ?? '')
        : [],
    [activeCell, cleaner.rows]
  );

  const handleOpenDuplicateByPair = (pair: DuplicatePair) => {
    const idx = cleaner.duplicatePairs.findIndex(
      (p) => p.pairKey === pair.pairKey
    );
    setActivePairIndex(idx >= 0 ? idx : 0);
    setDuplicateModalOpen(true);
  };

  const handleOpenDuplicateByIndex = (idx: number) => {
    setActivePairIndex(idx);
    setDuplicateModalOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <TopToolbar
        fileName={cleaner.fileName}
        rowCount={cleaner.rows.length}
        columns={cleaner.columns}
        uniqueIdColumn={cleaner.uniqueIdColumn}
        onUniqueIdChange={cleaner.setUniqueIdColumn}
        totalCellIssues={cleaner.totalCellIssues}
        duplicateCount={cleaner.duplicatePairs.length}
        historyCount={cleaner.historyCount}
        lastHistoryLabel={cleaner.lastHistoryLabel}
        filter={cleaner.filter}
        onFilterChange={cleaner.setFilter}
        searchQuery={cleaner.searchQuery}
        onSearchChange={cleaner.setSearchQuery}
        onUploadFile={cleaner.loadFromFile}
        onLoadSample={cleaner.loadSampleDataset}
        onExportExcel={cleaner.exportData}
        onUndo={cleaner.undoLastAction}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6">
        {/* Feedback Notices */}
        {cleaner.errorMessage && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{cleaner.errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={cleaner.clearError}
              className="rounded p-1 hover:bg-rose-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {cleaner.notice && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{cleaner.notice}</span>
            </div>
            <button
              type="button"
              onClick={cleaner.clearNotice}
              className="rounded p-1 hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Duplicate Summary Banner */}
        <DuplicateBanner
          pairs={cleaner.duplicatePairs}
          onOpenResolver={handleOpenDuplicateByIndex}
        />

        {/* Interactive Inspection Table */}
        <DataTable
          columns={cleaner.columns}
          filteredRows={cleaner.filteredRows}
          totalRows={cleaner.rows.length}
          uniqueIdColumn={cleaner.uniqueIdColumn}
          rules={cleaner.rules}
          cellIssuesMap={cleaner.cellIssuesMap}
          columnIssueCounts={cleaner.columnIssueCounts}
          rowDuplicateMap={cleaner.rowDuplicateMap}
          onOpenColumnRules={(col) => setRulesDrawerColumn(col)}
          onSelectCell={(rowId, column) => setActiveCell({ rowId, column })}
          onOpenDuplicatePair={handleOpenDuplicateByPair}
          onUploadFile={cleaner.loadFromFile}
          onLoadSample={cleaner.loadSampleDataset}
        />
      </main>

      {/* Per-Column Rules Configuration Drawer */}
      <ColumnRulesDrawer
        column={rulesDrawerColumn}
        rule={rulesDrawerColumn ? cleaner.rules[rulesDrawerColumn] : undefined}
        isUniqueId={
          Boolean(rulesDrawerColumn) &&
          rulesDrawerColumn === cleaner.uniqueIdColumn
        }
        onToggleUniqueId={(col, enable) =>
          cleaner.setUniqueIdColumn(enable ? col : '')
        }
        onSaveRule={cleaner.updateColumnRule}
        onClose={() => setRulesDrawerColumn(null)}
      />

      {/* Manual Cell Edit Modal */}
      <ManualEditModal
        isOpen={Boolean(activeCell && activeCellRowInfo)}
        row={activeCellRowInfo?.row ?? null}
        rowIndex={activeCellRowInfo?.rowIndex ?? 0}
        column={activeCell?.column ?? ''}
        rule={activeCell ? cleaner.rules[activeCell.column] : undefined}
        currentIssues={activeCellIssues}
        dateContextValues={activeDateContextValues}
        onSave={cleaner.saveManualCellEdit}
        onClose={() => setActiveCell(null)}
      />

      {/* Duplicate & Similarity Resolution Modal */}
      <DuplicateResolverModal
        isOpen={duplicateModalOpen && cleaner.duplicatePairs.length > 0}
        pairs={cleaner.duplicatePairs}
        activePairIndex={activePairIndex}
        onSelectPairIndex={setActivePairIndex}
        rows={cleaner.rows}
        columns={cleaner.columns}
        uniqueIdColumn={cleaner.uniqueIdColumn}
        onResolveKeepRow={cleaner.resolveKeepSingleRow}
        onResolveMergeRows={cleaner.resolveMergeRows}
        onMarkDifferentPeople={cleaner.markPairDifferentPeople}
        onClose={() => setDuplicateModalOpen(false)}
      />
    </div>
  );
}
