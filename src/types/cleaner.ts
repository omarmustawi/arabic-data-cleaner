export interface DataRow {
  __rowId: string;
  [column: string]: string;
}

export interface PhoneRuleConfig {
  enabled: boolean;
  exactDigits: number;
  suggestCountryStrip: boolean;
  countryCode: string;
  stripLeadingZero: boolean;
}

export interface SimilarityRuleConfig {
  enabled: boolean;
  threshold: number; // Percentage 50 - 100
}

export type DateFormat = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'auto';

export interface DateRuleConfig {
  enabled: boolean;
  format: DateFormat;
  checkFormat: boolean;
  checkCalendar: boolean;
  checkAmbiguousOrder: boolean;
  checkEmpty: boolean;
  checkBounds: boolean;
  minDate: string;
  maxDate: string;
  disallowFuture: boolean;
}

export interface NumericRuleConfig {
  enabled: boolean;
  numberType: 'int' | 'decimal';
  decimalSeparator: 'dot' | 'comma';
  allowNegative: boolean;
  allowZero: boolean;
  min?: number;
  max?: number;
  checkEmpty: boolean;
}

export interface ColumnRuleConfig {
  checkEmpty: boolean;
  emptyPlaceholders: string[];
  checkSpaces: boolean;
  disallowDigits: boolean;
  digitsOnly: boolean;
  numeric: NumericRuleConfig;
  checkEmail: boolean;
  phone: PhoneRuleConfig;
  similarity: SimilarityRuleConfig;
  date: DateRuleConfig;
}

export type CellIssueType =
  | 'empty'
  | 'spaces'
  | 'text_digits'
  | 'non_numeric'
  | 'numeric_format'
  | 'numeric_negative'
  | 'numeric_zero'
  | 'numeric_min'
  | 'numeric_max'
  | 'email'
  | 'phone'
  | 'date_empty'
  | 'date_format'
  | 'date_calendar'
  | 'date_ambiguous'
  | 'date_bounds';

export interface CellIssue {
  type: CellIssueType;
  label: string;
  message: string;
  suggestion?: string;
  suggestionLabel?: string;
  regexUsed?: string;
}

export type DuplicateMatchKind = 'same_id' | 'different_id';

export interface DuplicatePair {
  pairKey: string;
  rowIdA: string;
  rowIdB: string;
  rowIndexA: number; // 1-based display index
  rowIndexB: number; // 1-based display index
  column: string;
  valueA: string;
  valueB: string;
  uniqueIdA: string;
  uniqueIdB: string;
  similarityScore: number; // 0 - 100
  kind: DuplicateMatchKind;
  reason: string;
}

export interface HistorySnapshot {
  rows: DataRow[];
  ignoredPairs: string[];
  actionLabel: string;
}

export type TableFilter = 'all' | 'issues' | 'duplicates';

export interface ActiveCellTarget {
  rowId: string;
  column: string;
}

export interface ParsedSpreadsheet {
  fileName: string;
  columns: string[];
  rows: DataRow[];
}
