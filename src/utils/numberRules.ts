import { CellIssue, NumericRuleConfig } from '@/types/cleaner';

interface ParsedNumber {
  value: number;
  normalized: string;
}

const NUMERIC_TOKEN_REGEX =
  /-?[0-9\u0660-\u0669\u06f0-\u06f9]+(?:[.,][0-9\u0660-\u0669\u06f0-\u06f9]+)*/g;

function toAsciiDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseNumericString(
  rawValue: string,
  config: NumericRuleConfig
): ParsedNumber | null {
  const value = toAsciiDigits(rawValue).trim();
  const sign = value.startsWith('-') ? '-' : '';
  const unsignedValue = sign ? value.slice(1) : value;
  if (!unsignedValue || !/^[0-9.,]+$/.test(unsignedValue)) return null;

  const decimalSeparator = config.decimalSeparator === 'comma' ? ',' : '.';
  let groupingSeparator: string;
  let integerPart = unsignedValue;
  let fraction = '';

  if (config.numberType === 'decimal' && unsignedValue.includes(decimalSeparator)) {
    const parts = unsignedValue.split(decimalSeparator);
    if (parts.length !== 2 || !parts[1] || !/^\d+$/.test(parts[1])) return null;
    [integerPart, fraction] = parts;
    groupingSeparator = decimalSeparator === ',' ? '.' : ',';
  } else {
    if (config.numberType === 'int' && unsignedValue.includes(decimalSeparator)) return null;
    groupingSeparator = decimalSeparator === ',' ? '.' : ',';
  }

  if (!integerPart) return null;

  let normalizedInteger = integerPart;
  if (integerPart.includes(groupingSeparator)) {
    const groupedInteger = new RegExp(
      `^\\d{1,3}(?:${escapeRegex(groupingSeparator)}\\d{3})+$`
    );
    if (!groupedInteger.test(integerPart)) return null;
    normalizedInteger = integerPart.split(groupingSeparator).join('');
  } else if (!/^\d+$/.test(integerPart)) {
    return null;
  }

  const normalized = `${sign}${normalizedInteger}${fraction ? `.${fraction}` : ''}`;
  const number = Number(normalized);
  if (!Number.isFinite(number)) return null;

  return { value: number, normalized };
}

function extractNumericToken(rawValue: string): string | null {
  const value = toAsciiDigits(rawValue);
  const matches = [...value.matchAll(NUMERIC_TOKEN_REGEX)];
  return matches.length === 1 ? matches[0][0] : null;
}

export function buildNumericSuggestion(
  rawValue: string,
  config: NumericRuleConfig
): string | undefined {
  const token = extractNumericToken(rawValue);
  if (!token) return undefined;

  let parsed = parseNumericString(token, config);
  if (!parsed && config.numberType === 'decimal') {
    const alternateConfig: NumericRuleConfig = {
      ...config,
      decimalSeparator: config.decimalSeparator === 'comma' ? 'dot' : 'comma',
    };
    parsed = parseNumericString(token, alternateConfig);
  }

  if (!parsed || parsed.normalized === rawValue.trim()) return undefined;
  return parsed.normalized;
}

export function evaluateNumericIssues(
  rawValue: string,
  config: NumericRuleConfig,
  emptyPlaceholders: string[]
): CellIssue[] {
  if (!config.enabled || rawValue.trim() === '') return [];

  const isPlaceholder = emptyPlaceholders.some(
    (placeholder) =>
      placeholder.trim() !== '' && placeholder.trim() === rawValue.trim()
  );
  if (config.checkEmpty && isPlaceholder) return [];

  const parsed = parseNumericString(rawValue, config);
  if (!parsed) {
    const suggestion = buildNumericSuggestion(rawValue, config);
    return [
      {
        type: 'numeric_format',
        label: 'صيغة رقم غير صالحة',
        message:
          config.numberType === 'int'
            ? 'أدخل عدداً صحيحاً فقط، مع فواصل آلاف صحيحة إن لزم.'
            : `أدخل عدداً عشرياً باستخدام الفاصل ${config.decimalSeparator === 'comma' ? ',' : '.'}، مع فواصل آلاف صحيحة إن لزم.`,
        suggestion,
        suggestionLabel: suggestion
          ? 'مقترح استخراج الرقم وتوحيد صيغته (للنسخ اليدوي فقط)'
          : undefined,
      },
    ];
  }

  const issues: CellIssue[] = [];
  if (parsed.value < 0 && !config.allowNegative) {
    issues.push({
      type: 'numeric_negative',
      label: 'القيمة السالبة غير مسموحة',
      message: 'يجب أن تكون القيمة صفراً أو أكبر.',
    });
  }
  if (parsed.value === 0 && !config.allowZero) {
    issues.push({
      type: 'numeric_zero',
      label: 'الصفر غير مسموح',
      message: 'أدخل قيمة أكبر من الصفر.',
    });
  }
  if (config.min !== undefined && parsed.value < config.min) {
    issues.push({
      type: 'numeric_min',
      label: 'القيمة أقل من الحد الأدنى',
      message: `القيمة يجب ألا تقل عن ${config.min}.`,
    });
  }
  if (config.max !== undefined && parsed.value > config.max) {
    issues.push({
      type: 'numeric_max',
      label: 'القيمة أعلى من الحد الأقصى',
      message: `القيمة يجب ألا تزيد عن ${config.max}.`,
    });
  }

  return issues;
}
