import { CellIssue, DateFormat, DateRuleConfig } from '@/types/cleaner';

interface DateParts {
  year: number;
  month: number;
  day: number;
}

const arabicMonthAliases: [string, number][] = [
  ['كانون الثاني', 1],
  ['كانون الأول', 12],
  ['تشرين الثاني', 11],
  ['تشرين الأول', 10],
  ['يناير', 1],
  ['فبراير', 2],
  ['مارس', 3],
  ['اذار', 3],
  ['ابريل', 4],
  ['نيسان', 4],
  ['مايو', 5],
  ['ايار', 5],
  ['يونيو', 6],
  ['حزيران', 6],
  ['يوليو', 7],
  ['تموز', 7],
  ['اغسطس', 8],
  ['اب', 8],
  ['سبتمبر', 9],
  ['ايلول', 9],
  ['اكتوبر', 10],
  ['نوفمبر', 11],
  ['ديسمبر', 12],
];

function normalizeDateText(value: string): string {
  return value
    .replace(/[٠-٩۰-۹]/g, (digit) => {
      const codePoint = digit.charCodeAt(0);
      const zero = codePoint >= 0x06f0 ? 0x06f0 : 0x0660;
      return String(codePoint - zero);
    })
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[،,؛;]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseArabicMonthDate(value: string): DateParts | null {
  const normalized = normalizeDateText(value);
  const aliases = [...arabicMonthAliases].sort(
    ([left], [right]) => right.length - left.length
  );
  let month: number | undefined;
  let remaining = normalized;

  for (const [alias, monthNumber] of aliases) {
    const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = remaining.match(new RegExp(`(^|\\s)${escapedAlias}(?=\\s|$)`));
    if (match && match.index !== undefined) {
      month = monthNumber;
      remaining = `${remaining.slice(0, match.index)} ${remaining.slice(match.index + match[0].length)}`;
      break;
    }
  }
  if (!month) return null;

  const numbers = remaining
    .split(' ')
    .filter((token) => token !== 'من')
    .map((token) => token.replace(/^[.]+|[.]+$/g, ''))
    .filter((token) => /^\d{1,4}$/.test(token))
    .map(Number);
  if (numbers.length !== 2) return null;

  const yearFirst = numbers[0] >= 1000;
  const yearLast = numbers[1] >= 1000;
  if (yearFirst === yearLast) return null;
  const year = yearFirst ? numbers[0] : numbers[1];
  const day = yearFirst ? numbers[1] : numbers[0];
  return { year, month, day };
}

function extractParts(value: string): number[] | null {
  const match = normalizeDateText(value).match(
    /^(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})$/
  );
  if (!match) return null;
  return match.slice(1).map(Number);
}

function formatIsValid(value: string, format: DateFormat): boolean {
  const normalized = normalizeDateText(value);
  if (format === 'auto') {
    return /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(normalized) ||
      /^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(normalized) ||
      parseArabicMonthDate(normalized) !== null;
  }
  const separator = format === 'YYYY-MM-DD' ? '-' : '/';
  const fields = format.split(separator);
  const pattern = fields.map((field) => {
    if (field === 'YYYY') return '\\d{4}';
    return field === 'DD' || field === 'MM' ? '\\d{2}' : '';
  });
  return new RegExp(`^${pattern.join(`\\${separator}`)}$`).test(normalized);
}

function inferOrder(values: string[]): 'DD/MM/YYYY' | 'MM/DD/YYYY' | null {
  let dayFirst = false;
  let monthFirst = false;
  values.forEach((value) => {
    const parts = extractParts(value);
    if (!parts || parts[2] < 1000) return;
    const [first, second] = parts;
    if (first > 12 && first <= 31 && second >= 1 && second <= 12) dayFirst = true;
    if (second > 12 && second <= 31 && first >= 1 && first <= 12) monthFirst = true;
  });
  if (dayFirst === monthFirst) return null;
  return dayFirst ? 'DD/MM/YYYY' : 'MM/DD/YYYY';
}

function hasConflictingOrders(values: string[]): boolean {
  let dayFirst = false;
  let monthFirst = false;
  values.forEach((value) => {
    const parts = extractParts(value);
    if (!parts || parts[2] < 1000) return;
    if (parts[0] > 12 && parts[0] <= 31 && parts[1] <= 12) dayFirst = true;
    if (parts[1] > 12 && parts[1] <= 31 && parts[0] <= 12) monthFirst = true;
  });
  return dayFirst && monthFirst;
}

function parseParts(
  value: string,
  format: DateFormat,
  order: DateFormat | null
): DateParts | null {
  const parts = extractParts(value);
  if (!parts) {
    return format === 'auto' ? parseArabicMonthDate(value) : null;
  }
  let year: number;
  let month: number;
  let day: number;
  if (format === 'YYYY-MM-DD' || (format === 'auto' && parts[0] >= 1000)) {
    [year, month, day] = parts;
  } else {
    const resolvedOrder =
      format === 'auto' && order === null
        ? parts[0] > 12
          ? 'DD/MM/YYYY'
          : parts[1] > 12
            ? 'MM/DD/YYYY'
            : null
        : format === 'auto'
          ? order
          : format;
    if (resolvedOrder !== 'DD/MM/YYYY' && resolvedOrder !== 'MM/DD/YYYY') return null;
    year = parts[2];
    [day, month] =
      resolvedOrder === 'DD/MM/YYYY' ? [parts[0], parts[1]] : [parts[1], parts[0]];
  }
  return { year, month, day };
}

function isCalendarDate({ year, month, day }: DateParts): boolean {
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= daysInMonth;
}

function toIsoDate({ year, month, day }: DateParts): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getLocalDate(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function issue(
  type: CellIssue['type'],
  label: string,
  message: string,
  suggestion?: string
): CellIssue {
  return {
    type,
    label,
    message,
    suggestion,
    suggestionLabel: suggestion ? 'تاريخ موحّد مقترح (للتعديل اليدوي فقط)' : undefined,
  };
}

export function evaluateDateIssues(
  rawValue: string,
  config: DateRuleConfig,
  placeholders: string[],
  contextValues: string[] = []
): CellIssue[] {
  if (!config.enabled) return [];
  const value = rawValue.trim();
  const isEmptyOrPlaceholder = !value || placeholders.some(
    (placeholder) => placeholder.trim() !== '' && placeholder.trim() === value
  );
  if (isEmptyOrPlaceholder) {
    return config.checkEmpty
      ? [issue('date_empty', 'تاريخ فارغ', 'القيمة فارغة أو تطابق قيمة نائبة للفراغ.')]
      : [];
  }

  const order = config.format === 'auto'
    ? inferOrder(contextValues.length ? contextValues : [rawValue])
    : config.format;
  const parts = parseParts(value, config.format, order);
  const issues: CellIssue[] = [];

  if (config.checkFormat && !formatIsValid(value, config.format)) {
    const suggestion = parts && isCalendarDate(parts) ? toIsoDate(parts) : undefined;
    issues.push(issue(
      'date_format',
      'صيغة تاريخ غير مطابقة',
      `التاريخ لا يطابق الصيغة المحددة (${config.format === 'auto' ? 'تلقائي' : config.format}).`,
      suggestion !== value ? suggestion : undefined
    ));
  }

  if (config.checkAmbiguousOrder && config.format === 'auto') {
    const tokens = extractParts(value);
    const isAmbiguous = tokens && tokens[2] >= 1000 && tokens[0] <= 12 && tokens[1] <= 12;
    if (tokens && tokens[2] >= 1000 && (isAmbiguous || hasConflictingOrders(contextValues))) {
      issues.push(issue(
        'date_ambiguous',
        'ترتيب تاريخ ملتبس',
        'ترتيب اليوم والشهر غير واضح أو غير متسق بين صفوف هذا العمود.'
      ));
    }
  }

  if (parts && config.checkCalendar && !isCalendarDate(parts)) {
    issues.push(issue(
      'date_calendar',
      'تاريخ غير موجود',
      'اليوم أو الشهر أو السنة لا يمثل تاريخاً صالحاً في التقويم.'
    ));
  }

  if (parts && isCalendarDate(parts) && config.checkBounds) {
    const isoDate = toIsoDate(parts);
    const today = getLocalDate();
    const outsideBounds =
      (config.minDate && isoDate < config.minDate) ||
      (config.maxDate && isoDate > config.maxDate) ||
      (config.disallowFuture && isoDate > today);
    if (outsideBounds) {
      issues.push(issue(
        'date_bounds',
        'تاريخ خارج النطاق',
        'التاريخ أقدم من الحد الأدنى أو أحدث من الحد الأقصى/تاريخ اليوم المسموح.'
      ));
    }
  }
  return issues;
}
