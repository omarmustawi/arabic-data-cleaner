import {
  ColumnRuleConfig,
  DataRow,
  DuplicateMatchKind,
  DuplicatePair,
} from '@/types/cleaner';

/**
 * Pure Levenshtein edit distance on raw characters.
 * Strictly zero automatic hamza normalization, synonyms, dialects, or translations.
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const prev = new Array<number>(lenB + 1);
  const curr = new Array<number>(lenB + 1);

  for (let j = 0; j <= lenB; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    const charA = a.charCodeAt(i - 1);
    for (let j = 1; j <= lenB; j++) {
      const cost = charA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= lenB; j++) {
      prev[j] = curr[j];
    }
  }

  return prev[lenB];
}

/**
 * Returns similarity percentage (0..100) based strictly on exact raw strings.
 */
export function computeStringSimilarity(a: string, b: string): number {
  if (a === '' && b === '') return 0;
  if (a === b) return 100;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  const dist = levenshteinDistance(a, b);
  return Math.round(((maxLen - dist) / maxLen) * 100);
}

export function buildPairKey(rowIdA: string, rowIdB: string, column: string): string {
  const [first, second] = rowIdA < rowIdB ? [rowIdA, rowIdB] : [rowIdB, rowIdA];
  return `${first}::${second}::${column}`;
}

export function buildRowPairId(rowIdA: string, rowIdB: string): string {
  return rowIdA < rowIdB ? `${rowIdA}::${rowIdB}` : `${rowIdB}::${rowIdA}`;
}

/**
 * Detects duplicate/similar pairs using per-column text similarity and Unique ID logic:
 * - Matching/similar text + SAME Unique ID => 'same_id' (same-person duplicate)
 * - Similar text + DIFFERENT Unique ID => 'different_id' (ID mismatch requiring staff decision)
 * - Exact duplicate non-empty Unique ID (even without text similarity) => 'same_id'
 */
export function detectDuplicatePairs(
  rows: DataRow[],
  columns: string[],
  uniqueIdColumn: string,
  rules: Record<string, ColumnRuleConfig>,
  ignoredPairs: string[]
): DuplicatePair[] {
  const ignoredSet = new Set(ignoredPairs);
  const pairs: DuplicatePair[] = [];
  const seenRowPairs = new Set<string>();

  const similarityColumns = columns.filter(
    (col) => rules[col]?.similarity.enabled
  );

  // 1. Check all columns with text/name similarity enabled
  for (const col of similarityColumns) {
    const threshold = rules[col].similarity.threshold;
    for (let i = 0; i < rows.length; i++) {
      const rowA = rows[i];
      const valA = rowA[col] ?? '';
      if (valA.trim() === '') continue;

      for (let j = i + 1; j < rows.length; j++) {
        const rowB = rows[j];
        const valB = rowB[col] ?? '';
        if (valB.trim() === '') continue;

        const score = computeStringSimilarity(valA, valB);
        if (score < threshold) continue;

        const pairKey = buildPairKey(rowA.__rowId, rowB.__rowId, col);
        const rowPairId = buildRowPairId(rowA.__rowId, rowB.__rowId);
        if (ignoredSet.has(pairKey) || ignoredSet.has(rowPairId)) continue;

        const uniqueIdA = uniqueIdColumn ? (rowA[uniqueIdColumn] ?? '').trim() : '';
        const uniqueIdB = uniqueIdColumn ? (rowB[uniqueIdColumn] ?? '').trim() : '';
        const hasSameId =
          Boolean(uniqueIdColumn) &&
          uniqueIdA !== '' &&
          uniqueIdB !== '' &&
          uniqueIdA === uniqueIdB;

        const kind: DuplicateMatchKind = hasSameId ? 'same_id' : 'different_id';
        const reason = hasSameId
          ? `تطابق/تشابه (${score}%) في "${col}" مع نفس المعرّف الفريد (${uniqueIdA}) — تكرار لنفس الشخص.`
          : uniqueIdColumn
          ? `تشابه نصي (${score}%) في "${col}" مع اختلاف المعرّف الفريد (${uniqueIdA || 'فارغ'} ≠ ${uniqueIdB || 'فارغ'}).`
          : `تشابه نصي (${score}%) في "${col}" بدون عمود معرّف فريد محدد.`;

        pairs.push({
          pairKey,
          rowIdA: rowA.__rowId,
          rowIdB: rowB.__rowId,
          rowIndexA: i + 1,
          rowIndexB: j + 1,
          column: col,
          valueA: valA,
          valueB: valB,
          uniqueIdA,
          uniqueIdB,
          similarityScore: score,
          kind,
          reason,
        });
        seenRowPairs.add(rowPairId);
      }
    }
  }

  // 2. Also detect exact duplicate Unique IDs even if not already paired by similarity
  if (uniqueIdColumn) {
    for (let i = 0; i < rows.length; i++) {
      const rowA = rows[i];
      const idA = (rowA[uniqueIdColumn] ?? '').trim();
      if (idA === '') continue;

      for (let j = i + 1; j < rows.length; j++) {
        const rowB = rows[j];
        const idB = (rowB[uniqueIdColumn] ?? '').trim();
        if (idB === '' || idA !== idB) continue;

        const rowPairId = buildRowPairId(rowA.__rowId, rowB.__rowId);
        if (seenRowPairs.has(rowPairId)) continue;

        const pairKey = buildPairKey(rowA.__rowId, rowB.__rowId, uniqueIdColumn);
        if (ignoredSet.has(pairKey) || ignoredSet.has(rowPairId)) continue;

        pairs.push({
          pairKey,
          rowIdA: rowA.__rowId,
          rowIdB: rowB.__rowId,
          rowIndexA: i + 1,
          rowIndexB: j + 1,
          column: uniqueIdColumn,
          valueA: rowA[uniqueIdColumn] ?? '',
          valueB: rowB[uniqueIdColumn] ?? '',
          uniqueIdA: idA,
          uniqueIdB: idB,
          similarityScore: 100,
          kind: 'same_id',
          reason: `تكرار مطابق في المعرّف الفريد "${uniqueIdColumn}" (${idA}) — تكرار لنفس الشخص.`,
        });
        seenRowPairs.add(rowPairId);
      }
    }
  }

  return pairs.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'same_id' ? -1 : 1;
    return b.similarityScore - a.similarityScore;
  });
}
