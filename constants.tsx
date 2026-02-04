
import { Language, CalendarType } from './types';

export const TRANSLATIONS = {
  ar: {
    dashboard: 'لوحة التحكم',
    activeCases: 'القضايا النشطة',
    clients: 'الموكلين',
    hearings: 'الجلسات',
    finance: 'الأتعاب والمالية',
    archive: 'الأرشيف',
    assistant: 'المساعد الذكي',
    settings: 'الإعدادات',
    lawyerPro: 'محامي برو',
    firmSystem: 'نظام إدارة مكتب المحاماة',
    welcome: 'مرحباً بك، الأستاذ المحامي',
    totalRevenue: 'إجمالي الإيرادات',
    totalExpenses: 'إجمالي المصروفات',
    netProfit: 'صافي الأرباح',
    successRate: 'نسبة النجاح',
    upcomingHearings: 'الجلسات القادمة',
    latestUpdates: 'آخر التحديثات',
    caseNumber: 'رقم القضية',
    clientName: 'اسم الموكل',
    status: 'الحالة',
    actions: 'إجراءات',
    addCase: 'قضية جديدة',
    save: 'حفظ',
    cancel: 'إلغاء',
    lang: 'العربية',
    gregorian: 'ميلادي',
    hijri: 'هجري',
    objectionDeadline: 'انتهاء مهلة الاعتراض',
    staff: 'طاقم العمل',
    officeExpenses: 'مصروفات المكتب',
    currency: 'ريال',
    search: 'بحث باسم الموكل أو الرقم...',
    addExpense: 'تسجيل مصروف',
    expenseCategory: 'تصنيف المصروف',
    expenseAmount: 'المبلغ',
    expenseDescription: 'وصف المصروف',
    commonDescriptions: 'أوصاف شائعة'
  },
  en: {
    dashboard: 'Dashboard',
    activeCases: 'Active Cases',
    clients: 'Clients',
    hearings: 'Hearings',
    finance: 'Finance & Fees',
    archive: 'Archive',
    assistant: 'Smart Assistant',
    settings: 'Settings',
    lawyerPro: 'Lawyer Pro',
    firmSystem: 'Law Firm Management System',
    welcome: 'Welcome, Counselor',
    totalRevenue: 'Total Revenue',
    totalExpenses: 'Total Expenses',
    netProfit: 'Net Profit',
    successRate: 'Success Rate',
    upcomingHearings: 'Upcoming Hearings',
    latestUpdates: 'Latest Updates',
    caseNumber: 'Case No.',
    clientName: 'Client Name',
    status: 'Status',
    actions: 'Actions',
    addCase: 'New Case',
    save: 'Save',
    cancel: 'Cancel',
    lang: 'English',
    gregorian: 'Gregorian',
    hijri: 'Hijri',
    objectionDeadline: 'Objection Deadline',
    staff: 'Team Members',
    officeExpenses: 'Office Expenses',
    currency: 'SAR',
    search: 'Search by client or number...',
    addExpense: 'Register Expense',
    expenseCategory: 'Expense Category',
    expenseAmount: 'Amount',
    expenseDescription: 'Description',
    commonDescriptions: 'Common Descriptions'
  }
};

export const formatDate = (dateInput: string | Date, lang: Language, type: CalendarType): string => {
  if (!dateInput) return '';
  let date: Date;
  
  if (typeof dateInput === 'string') {
    if (dateInput.includes('/')) {
      const [d, m, y] = dateInput.split('/');
      date = new Date(`${y}-${m}-${d}`);
    } else {
      date = new Date(dateInput);
    }
  } else {
    date = dateInput;
  }

  if (isNaN(date.getTime())) return typeof dateInput === 'string' ? dateInput : '';

  const locale = lang === 'ar' ? 'ar-SA' : 'en-US';
  const calendarExtension = type === 'hijri' ? '-u-ca-islamic-umalqura' : '';
  
  return new Intl.DateTimeFormat(`${locale}${calendarExtension}`, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
};

export const CASE_CATEGORIES = [
  'حقوقية',
  'أحوال شخصية',
  'عمالية',
  'تجارية',
  'جزائية',
  'إدارية',
  'تنفيذ',
  'أخرى'
];

export const EXPENSE_CATEGORIES = [
  'إيجار المكتب',
  'فواتير (كهرباء/مياه)',
  'اتصالات وإنترنت',
  'أدوات مكتبية وقرطاسية',
  'تسويق وإعلان',
  'صيانة وإصلاحات',
  'اشتراكات برامج (ناجز/قضاء)',
  'ضيافة ونثريات',
  'رسوم تراخيص حكومية',
  'أخرى'
];

export const COMMON_EXPENSE_DESCRIPTIONS = [
  'فاتورة الشهر الحالي',
  'دفعة إيجار ربع سنوي',
  'شراء أحبار وأوراق',
  'تجديد اشتراك منصة محاماة',
  'إصلاح أجهزة تقنية',
  'رسوم بريد وتوصيل',
  'ضيافة موكلين',
  'إعلان ممول'
];

export const CASE_CLASSIFICATIONS: Record<string, string[]> = {
  'حقوقية': ['عقد بيع', 'أجرة عقار', 'مطالبة مالية', 'إخلاء عقار', 'إثبات ملكية'],
  'أحوال شخصية': ['فسخ نكاح', 'خلع', 'حضانة', 'نفقة', 'زيارة'],
  'عمالية': ['مطالبة بأجور', 'تعويض عن فصل تعسفي', 'مكافأة نهاية خدمة'],
  'تجارية': ['منازعات عقود تجارية', 'إفلاس', 'علامات تجارية'],
  'جزائية': ['شيك بدون رصيد', 'خيانة أمانة', 'احتيال مالي'],
  'إدارية': ['إلغاء قرار إداري', 'تعويض ضد جهة حكومية'],
  'تنفيذ': ['تنفيذ حكم قطعي', 'تنفيذ سند لأمر'],
  'أخرى': ['عام', 'تصنيف غير مدرج']
};
