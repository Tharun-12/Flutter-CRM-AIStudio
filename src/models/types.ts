export enum UserRole {
  SuperAdmin = 'Super Admin',
  CompanyAdmin = 'Company Admin',
  Manager = 'Manager',
  SalesExecutive = 'Sales Executive',
  SupportExecutive = 'Support Executive',
}

export enum LeadStage {
  New = 'New',
  Contacted = 'Contacted',
  Qualified = 'Qualified',
  Proposal = 'Proposal',
  Negotiation = 'Negotiation',
  Won = 'Won',
  Lost = 'Lost',
}

export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum InvoiceStatus {
  Draft = 'Draft',
  Sent = 'Sent',
  PartiallyPaid = 'Partially Paid',
  Paid = 'Paid',
  Overdue = 'Overdue',
  Cancelled = 'Cancelled',
}

export enum DocumentKind {
  Invoice = 'Invoice',
  Quotation = 'Quotation',
}

export enum FollowUpStatus {
  Pending = 'Pending',
  Completed = 'Completed',
}

export enum TaskStatus {
  Todo = 'To Do',
  InProgress = 'In Progress',
  Done = 'Done',
}

export enum ConversationStatus {
  Open = 'Open',
  Resolved = 'Resolved',
}

export enum PaymentMethod {
  UPI = 'UPI',
  NEFT = 'NEFT / RTGS',
  BankTransfer = 'Bank Transfer',
  Cheque = 'Cheque',
  Cash = 'Cash',
}

export type AppTab = 'dashboard' | 'leads' | 'customers' | 'inbox' | 'more';

export type MoreSection =
  | 'hub'
  | 'followups'
  | 'payments'
  | 'invoices'
  | 'tasks'
  | 'employees'
  | 'reports'
  | 'settings';

export interface CompanyProfile {
  name: string;
  gstNumber: string;
  industry: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  invoicePrefix: string;
  whatsappDisplayNumber: string;
  whatsappBusinessName: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  role: UserRole;
  avatarUrl?: string;
  active: boolean;
  joinedDate: string;
  dealsClosed: number;
  revenueGenerated: number;
  followUpsCompleted: number;
}

export interface LeadActivity {
  id: string;
  note: string;
  author: string;
  timestamp: string;
}

export interface Lead {
  id: string;
  contactName: string;
  companyName: string;
  phone: string;
  email: string;
  source: string;
  productInterest: string;
  expectedValue: number;
  stage: LeadStage;
  priority: Priority;
  assignedEmployeeId: string;
  nextFollowUpDate: string;
  notes: string;
  createdAt: string;
  archived?: boolean;
  activities: LeadActivity[];
}

export interface CustomerNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  gstNumber?: string;
  address: string;
  city: string;
  assignedEmployeeId: string;
  lastInteraction: string;
  segment: string;
  notes: CustomerNote[];
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
  taxPercent: number;
}

export interface Invoice {
  id: string;
  number: string;
  kind: DocumentKind;
  customerId: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceLineItem[];
  status: InvoiceStatus;
  notes?: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  customerId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  reference: string;
  notes?: string;
}

export interface PaymentReminder {
  id: string;
  customerId: string;
  invoiceId: string;
  sentAt: string;
  channel: 'WhatsApp' | 'Email' | 'SMS';
  message: string;
}

export interface FollowUp {
  id: string;
  title: string;
  description: string;
  entityType: 'customer' | 'lead';
  entityId: string;
  dueDate: string;
  dueTime: string;
  priority: Priority;
  assignedEmployeeId: string;
  reminder: string;
  status: FollowUpStatus;
  completedAt?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  assignedEmployeeId: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  relatedCustomerId?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'agent' | 'internal';
  text: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
  authorName?: string;
}

export interface Conversation {
  id: string;
  customerId: string;
  unreadCount: number;
  assignedEmployeeId: string | null;
  status: ConversationStatus;
  lastMessageTime: string;
  messages: ChatMessage[];
}

export interface ActivityEvent {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  category: 'lead' | 'customer' | 'payment' | 'invoice' | 'followup' | 'whatsapp' | 'task';
}

export interface NotificationPrefs {
  newLeads: boolean;
  whatsappMessages: boolean;
  overduePayments: boolean;
  followUpReminders: boolean;
  dailyDigest: boolean;
}
