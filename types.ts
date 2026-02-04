
export enum CaseStatus {
  ACTIVE = 'نشطة',
  ARCHIVED = 'مؤرشفة',
  CLOSED = 'مغلقة',
  PENDING = 'قيد الانتظار',
  FINAL = 'مكتسب القطعية',
  NOT_FINAL = 'غير مكتسب القطعية'
}

export enum CaseOutcome {
  WON = 'ناجحة (حكم لصالحنا)',
  LOST = 'غير ناجحة (حكم ضدنا)',
  SETTLED = 'صلح / تسوية',
  PENDING = 'لم يبت فيها'
}

export type Language = 'ar' | 'en';
export type CalendarType = 'gregorian' | 'hijri';

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
  url: string; // رابط للمعاينة
  data?: string; // البيانات الفعلية للملف (Base64)
  ocrText?: string;
}

export interface Hearing {
  id: string;
  date: string;
  time: string;
  court: string;
  circuit?: string;
  notes: string;
  reminderOffset?: number;
  linkedDocumentIds?: string[];
}

export interface Payment {
  id: string;
  amount: number;
  date: string;
  description: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  salary: number;
  joinDate: string;
}

export interface OfficeExpense {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
}

export interface SidebarMenuItem {
  id: ViewType;
  label: { ar: string, en: string };
  icon: string;
  visible: boolean;
}

export interface AppConfig {
  officeName: string;
  officeLogo: string;
  menuItems: SidebarMenuItem[];
}

export interface LegalCase {
  id: string;
  caseNumber: string;
  title: string;
  clientId: string; // رقم الهوية أو الإقامة
  clientName: string;
  mainCategory: string;
  subClassification: string;
  status: CaseStatus;
  outcome: CaseOutcome;
  objectionDeadline?: string;
  totalFees: number;
  paidFees: number;
  description: string;
  hearings: Hearing[];
  documents: Document[];
  payments: Payment[];
  tasks: Task[];
  createdAt: string;
}

export type ViewType = 'dashboard' | 'cases' | 'clients' | 'hearings' | 'finance' | 'archive' | 'assistant' | 'settings';
