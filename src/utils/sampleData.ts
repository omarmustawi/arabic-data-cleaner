import { ColumnRuleConfig, DataRow } from '@/types/cleaner';
import { createDefaultColumnRule } from '@/utils/regexRules';

export const SAMPLE_FILE_NAME = 'سجل_المستفيدين_تجريبي.xlsx';

export const SAMPLE_COLUMNS: string[] = [
  'الرقم_الوطني',
  'الاسم_الكامل',
  'رقم_الهاتف',
  'البريد_الإلكتروني',
  'المدينة',
  'ملاحظات',
];

export const SAMPLE_UNIQUE_ID_COLUMN = 'الرقم_الوطني';

export function buildSampleRules(): Record<string, ColumnRuleConfig> {
  const idRule = createDefaultColumnRule();
  idRule.checkEmpty = true;
  idRule.checkSpaces = true;
  idRule.phone = {
    enabled: true,
    exactDigits: 11,
    suggestCountryStrip: false,
    countryCode: '',
    stripLeadingZero: false,
  };

  const nameRule = createDefaultColumnRule();
  nameRule.checkEmpty = true;
  nameRule.checkSpaces = true;
  nameRule.disallowDigits = true;
  nameRule.similarity = { enabled: true, threshold: 80 };

  const phoneRule = createDefaultColumnRule();
  phoneRule.checkEmpty = true;
  phoneRule.checkSpaces = true;
  phoneRule.phone = {
    enabled: true,
    exactDigits: 9,
    suggestCountryStrip: true,
    countryCode: '963',
    stripLeadingZero: true,
  };

  const emailRule = createDefaultColumnRule();
  emailRule.checkEmpty = true;
  emailRule.checkSpaces = true;
  emailRule.checkEmail = true;

  const cityRule = createDefaultColumnRule();
  cityRule.checkEmpty = true;
  cityRule.checkSpaces = true;

  const notesRule = createDefaultColumnRule();

  return {
    الرقم_الوطني: idRule,
    الاسم_الكامل: nameRule,
    رقم_الهاتف: phoneRule,
    البريد_الإلكتروني: emailRule,
    المدينة: cityRule,
    ملاحظات: notesRule,
  };
}

export function buildSampleRows(): DataRow[] {
  return [
    {
      __rowId: 'sample-1',
      الرقم_الوطني: '01020304051',
      الاسم_الكامل: 'أحمد محمد العلي',
      رقم_الهاتف: '+963 944 123 456',
      البريد_الإلكتروني: 'ahmad.ali@example.com',
      المدينة: 'دمشق',
      ملاحظات: 'سجل قديم - 2024',
    },
    {
      __rowId: 'sample-2',
      الرقم_الوطني: '01020304051',
      الاسم_الكامل: 'أحمد محمد العلي',
      رقم_الهاتف: '944123456',
      البريد_الإلكتروني: 'ahmad.ali@example.com',
      المدينة: 'دمشق',
      ملاحظات: 'تحديث بيانات - 2026',
    },
    {
      __rowId: 'sample-3',
      الرقم_الوطني: '01020304088',
      الاسم_الكامل: 'فاطمة حسن الشامي',
      رقم_الهاتف: '00963933551200',
      البريد_الإلكتروني: 'fatima.shami@mail.sy',
      المدينة: 'حلب',
      ملاحظات: 'ملف الفرع الأول',
    },
    {
      __rowId: 'sample-4',
      الرقم_الوطني: '01020304099',
      الاسم_الكامل: 'فاطمه حسن الشامي',
      رقم_الهاتف: '0933551200',
      البريد_الإلكتروني: 'fatima.shami@mail',
      المدينة: 'حلب',
      ملاحظات: 'ملف الفرع الثاني (رقم هاتف محدث)',
    },
    {
      __rowId: 'sample-5',
      الرقم_الوطني: '01020304102',
      الاسم_الكامل: '  خالد   سعيد الحسن ',
      رقم_الهاتف: '963988776655',
      البريد_الإلكتروني: 'khaled @org.sy',
      المدينة: 'غير محدد',
      ملاحظات: 'يحتاج مراجعة المسافات والمدينة',
    },
    {
      __rowId: 'sample-6',
      الرقم_الوطني: '01020304112',
      الاسم_الكامل: 'محمود عبد الله كريم',
      رقم_الهاتف: '955221100',
      البريد_الإلكتروني: 'mahmoud.k@domain.org',
      المدينة: 'حمص',
      ملاحظات: '',
    },
    {
      __rowId: 'sample-7',
      الرقم_الوطني: '01020304115',
      الاسم_الكامل: 'محمود عبدالله كريم',
      رقم_الهاتف: '9552211',
      البريد_الإلكتروني: 'N/A',
      المدينة: 'حمص ',
      ملاحظات: 'نقص في أرقام الهاتف',
    },
    {
      __rowId: 'sample-8',
      الرقم_الوطني: '01020304140',
      الاسم_الكامل: 'سارة يوسف الناصر',
      رقم_الهاتف: '966443322',
      البريد_الإلكتروني: 'sara.nasser@work.sy',
      المدينة: 'اللاذقية',
      ملاحظات: 'بيانات سليمة',
    },
    {
      __rowId: 'sample-9',
      الرقم_الوطني: '01020304155',
      الاسم_الكامل: '-',
      رقم_الهاتف: '',
      البريد_الإلكتروني: 'user.missing@site.com',
      المدينة: 'طرطوس',
      ملاحظات: 'اسم وهاتف مفقودان',
    },
  ];
}
