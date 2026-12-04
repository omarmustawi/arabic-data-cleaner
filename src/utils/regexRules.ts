import {
  CellIssue,
  ColumnRuleConfig,
  DataRow,
  NumericRuleConfig,
  PhoneRuleConfig,
} from '@/types/cleaner';
import { evaluateDateIssues } from '@/utils/dateRules';
import { evaluateNumericIssues } from '@/utils/numberRules';

export const DEFAULT_EMPTY_PLACEHOLDERS: string[] = [
  '-',
  '--',
  'N/A',
  'n/a',
  'null',
  'NULL',
  'غير محدد',
  'لا يوجد',
  'فارغ',
];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const EMAIL_REGEX_SOURCE = '^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$';
const DIGIT_REGEX = /[0-9\u0660-\u0669\u06f0-\u06f9]/;
const DIGITS_ONLY_REGEX = /^[0-9\u0660-\u0669\u06f0-\u06f9]+$/;

export function createDefaultColumnRule(): ColumnRuleConfig {
  return {
    checkEmpty: false,
    emptyPlaceholders: [...DEFAULT_EMPTY_PLACEHOLDERS],
    checkSpaces: false,
    disallowDigits: false,
    digitsOnly: false,
    numeric: createDefaultNumericRule(),
    checkEmail: false,
    phone: {
      enabled: false,
      exactDigits: 9,
      suggestCountryStrip: true,
      countryCode: '963',
      stripLeadingZero: true,
    },
    similarity: {
      enabled: false,
      threshold: 80,
    },
    date: {
      enabled: false,
      format: 'YYYY-MM-DD',
      checkFormat: true,
      checkCalendar: true,
      checkAmbiguousOrder: true,
      checkEmpty: true,
      checkBounds: false,
      minDate: '',
      maxDate: '',
      disallowFuture: false,
    },
  };
}

export function createDefaultNumericRule(): NumericRuleConfig {
  return {
    enabled: false,
    numberType: 'int',
    decimalSeparator: 'dot',
    allowNegative: true,
    allowZero: true,
    checkEmpty: false,
  };
}

export function buildPhoneRegex(exactDigits: number): {
  regex: RegExp;
  pattern: string;
} {
  const safeDigits = Math.max(1, Math.min(20, Math.floor(exactDigits || 9)));
  const pattern = `^\\d{${safeDigits}}$`;
  return {
    regex: new RegExp(pattern),
    pattern,
  };
}

/**
 * Computes a manual-only helper suggestion for whitespace cleanup.
 * Never mutates the table cell automatically.
 */
export function buildSpacesSuggestion(rawValue: string): string {
  return rawValue.trim().replace(/\s{2,}/g, ' ');
}

/**
 * Computes a manual-only helper suggestion for phone digits & optional country-code stripping.
 * Supports prefixes like +963, 00963, 963, and optional leading 0.
 * Never mutates the table cell automatically.
 */
export function buildPhoneStripSuggestion(
  rawValue: string,
  config: PhoneRuleConfig
): { suggestion: string; label: string } | null {
  const cleanedRaw = rawValue.replace(/[\s\-().]/g, '');
  if (!cleanedRaw) return null;

  let candidate = cleanedRaw;
  const steps: string[] = [];

  if (cleanedRaw !== rawValue) {
    steps.push('إزالة المسافات والرموز الفاصلة');
  }

  const code = config.countryCode.replace(/\D/g, '');
  if (config.suggestCountryStrip && code) {
    if (candidate.startsWith(`+${code}`)) {
      candidate = candidate.slice(code.length + 1);
      steps.push(`حذف رمز الدولة (+${code})`);
    } else if (candidate.startsWith(`00${code}`)) {
      candidate = candidate.slice(code.length + 2);
      steps.push(`حذف رمز الدولة (00${code})`);
    } else if (
      candidate.startsWith(code) &&
      candidate.length > config.exactDigits
    ) {
      candidate = candidate.slice(code.length);
      steps.push(`حذف رمز الدولة (${code})`);
    }

    if (
      config.stripLeadingZero &&
      candidate.startsWith('0') &&
      candidate.length > config.exactDigits
    ) {
      candidate = candidate.slice(1);
      steps.push('حذف الصفر البادئ');
    }
  }

  const digitsOnly = candidate.replace(/\D/g, '');
  if (!digitsOnly || digitsOnly === rawValue) {
    return null;
  }

  const { regex, pattern } = buildPhoneRegex(config.exactDigits);
  const matchesTarget = regex.test(digitsOnly);
  const statusNote = matchesTarget
    ? `يطابق النمط ${pattern}`
    : `عدد الأرقام الناتج (${digitsOnly.length}) يختلف عن المطلوب (${config.exactDigits})`;

  return {
    suggestion: digitsOnly,
    label:
      steps.length > 0
        ? `${steps.join(' + ')} — ${statusNote}`
        : `استخراج الأرقام فقط — ${statusNote}`,
  };
}

export function isValueEmptyOrPlaceholder(
  rawValue: string,
  placeholders: string[]
): boolean {
  const trimmed = rawValue.trim();
  if (trimmed === '') return true;
  return placeholders.some((p) => p.trim() !== '' && p.trim() === trimmed);
}

export function evaluateCellIssues(
  rawValue: string,
  rule?: ColumnRuleConfig,
  dateContextValues: string[] = []
): CellIssue[] {
  if (!rule) return [];
  const issues: CellIssue[] = [];
  const value = rawValue ?? '';
  const trimmed = value.trim();

  const checkEmpty = rule.checkEmpty || (rule.numeric.enabled && rule.numeric.checkEmpty);
  if (
    checkEmpty &&
    !(rule.date.enabled && rule.date.checkEmpty) &&
    isValueEmptyOrPlaceholder(value, rule.emptyPlaceholders)
  ) {
    issues.push({
      type: 'empty',
      label: 'قيمة فارغة',
      message:
        trimmed === ''
          ? 'الخلية فارغة وتحتاج إدخالاً يدوياً أو مراجعة.'
          : `القيمة "${trimmed}" تطابق إحدى القيم النائبة للفراغ.`,
    });
  }

  const hasEdgeSpaces = /^\s+|\s+$/.test(value);
  const hasRepeatedSpaces = /\s{2,}/.test(value);
  if (rule.checkSpaces && value.length > 0 && (hasEdgeSpaces || hasRepeatedSpaces)) {
    const reasons: string[] = [];
    if (hasEdgeSpaces) reasons.push('مسافات في البداية أو النهاية');
    if (hasRepeatedSpaces) reasons.push('مسافات مكررة داخل النص');
    const suggested = buildSpacesSuggestion(value);
    issues.push({
      type: 'spaces',
      label: 'مسافات زائدة',
      message: `تم رصد ${reasons.join(' و ')}.`,
      suggestion: suggested,
      suggestionLabel: 'مقترح نص بدون مسافات زائدة (للنسخ اليدوي فقط)',
      regexUsed: '^\\s+|\\s+$|\\s{2,}',
    });
  }

  if (rule.disallowDigits && DIGIT_REGEX.test(value)) {
    issues.push({
      type: 'text_digits',
      label: 'أرقام غير مسموحة',
      message: 'تحتوي القيمة على أرقام رغم تفعيل منع الأرقام لهذا العمود.',
    });
  }

  if (rule.digitsOnly && trimmed !== '' && !DIGITS_ONLY_REGEX.test(value)) {
    issues.push({
      type: 'non_numeric',
      label: 'القيمة يجب أن تكون أرقاماً فقط',
      message: 'تحتوي القيمة على أحرف أو رموز؛ يُسمح بالأرقام فقط في هذا العمود.',
      regexUsed: '^[0-9\\u0660-\\u0669\\u06f0-\\u06f9]+$',
    });
  }

  issues.push(
    ...evaluateNumericIssues(
      value,
      {
        ...rule.numeric,
        checkEmpty: rule.numeric.checkEmpty || rule.checkEmpty,
      },
      rule.emptyPlaceholders
    )
  );

  if (rule.checkEmail && trimmed !== '' && !EMAIL_REGEX.test(value)) {
    const noSpaces = value.replace(/\s+/g, '');
    const emailSuggestion =
      noSpaces !== value && EMAIL_REGEX.test(noSpaces) ? noSpaces : undefined;
    issues.push({
      type: 'email',
      label: 'بريد غير صالح',
      message: 'صيغة البريد الإلكتروني لا تطابق تعبير Regex القياسي.',
      suggestion: emailSuggestion,
      suggestionLabel: emailSuggestion
        ? 'مقترح بعد إزالة المسافات (للنسخ اليدوي فقط)'
        : undefined,
      regexUsed: EMAIL_REGEX_SOURCE,
    });
  }

  if (rule.phone.enabled && trimmed !== '') {
    const { regex, pattern } = buildPhoneRegex(rule.phone.exactDigits);
    if (!regex.test(value)) {
      const stripResult = buildPhoneStripSuggestion(value, rule.phone);
      issues.push({
        type: 'phone',
        label: `رقم ≠ ${rule.phone.exactDigits} خانات`,
        message: `القيمة لا تطابق طول الأرقام المحدد (${rule.phone.exactDigits} أرقام بالضبط).`,
        suggestion: stripResult?.suggestion,
        suggestionLabel: stripResult?.label,
        regexUsed: pattern,
      });
    }
  }

  issues.push(
    ...evaluateDateIssues(value, rule.date, rule.emptyPlaceholders, dateContextValues)
  );
  return issues;
}

export function countActiveRules(rule?: ColumnRuleConfig): number {
  if (!rule) return 0;
  let count = 0;
  if (rule.checkEmpty) count += 1;
  if (rule.checkSpaces) count += 1;
  if (rule.disallowDigits) count += 1;
  if (rule.digitsOnly) count += 1;
  if (rule.numeric.enabled) count += 1;
  if (rule.checkEmail) count += 1;
  if (rule.phone.enabled) count += 1;
  if (rule.similarity.enabled) count += 1;
  if (rule.date.enabled) count += 1;
  return count;
}

export function cellIssueKey(rowId: string, column: string): string {
  return `${rowId}::${column}`;
}

export function evaluateTableIssues(
  rows: DataRow[],
  columns: string[],
  rules: Record<string, ColumnRuleConfig>
): {
  cellIssuesMap: Map<string, CellIssue[]>;
  columnIssueCounts: Record<string, number>;
  totalCellIssues: number;
} {
  const cellIssuesMap = new Map<string, CellIssue[]>();
  const columnIssueCounts: Record<string, number> = {};
  let totalCellIssues = 0;

  for (const col of columns) {
    columnIssueCounts[col] = 0;
  }

  const dateValues = new Map(
    columns.map((col) => [col, rows.map((row) => row[col] ?? '')])
  );
  for (const row of rows) {
    for (const col of columns) {
      const rule = rules[col];
      if (!rule) continue;
      const issues = evaluateCellIssues(row[col] ?? '', rule, dateValues.get(col));
      if (issues.length > 0) {
        cellIssuesMap.set(cellIssueKey(row.__rowId, col), issues);
        columnIssueCounts[col] += issues.length;
        totalCellIssues += issues.length;
      }
    }
  }

  return { cellIssuesMap, columnIssueCounts, totalCellIssues };
}
