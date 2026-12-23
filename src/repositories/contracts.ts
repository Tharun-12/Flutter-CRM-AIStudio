import {
  ChatMessage,
  Conversation,
  Customer,
  Employee,
  FollowUp,
  Invoice,
  Lead,
  Payment,
  TaskItem,
  UserRole,
} from '../models/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  role: UserRole;
}

export interface AuthSession {
  token: string;
  user: Employee;
}

export interface AuthRepository {
  login(payload: LoginPayload): Promise<AuthSession>;
  register(payload: RegisterPayload): Promise<AuthSession>;
  me(): Promise<Employee>;
}

export interface CustomerRepository {
  getAll(): Promise<Customer[]>;
  getById(id: string): Promise<Customer | undefined>;
  create(customer: Omit<Customer, 'id' | 'createdAt' | 'notes'>): Promise<Customer>;
  update(id: string, patch: Partial<Customer>): Promise<Customer>;
  delete(id: string): Promise<void>;
}

export interface LeadRepository {
  getAll(): Promise<Lead[]>;
  create(lead: Omit<Lead, 'id' | 'createdAt' | 'activities'>): Promise<Lead>;
  update(id: string, patch: Partial<Lead>): Promise<Lead>;
  delete(id: string): Promise<void>;
}

export interface ConversationRepository {
  getAll(): Promise<Conversation[]>;
  getMessages(conversationId: string): Promise<ChatMessage[]>;
  sendMessage(conversationId: string, message: Omit<ChatMessage, 'id'>): Promise<ChatMessage>;
}

export interface PaymentRepository {
  getAll(): Promise<Payment[]>;
  recordPayment(payment: Omit<Payment, 'id'>): Promise<Payment>;
  getOutstandingSummary(): Promise<{ totalOutstanding: number; invoiceCount: number }>;
}

export interface InvoiceRepository {
  getAll(): Promise<Invoice[]>;
  getById(id: string): Promise<Invoice | undefined>;
  create(invoice: Omit<Invoice, 'id'>): Promise<Invoice>;
}

export interface FollowUpRepository {
  getAll(): Promise<FollowUp[]>;
  create(followUp: Omit<FollowUp, 'id'>): Promise<FollowUp>;
  update(id: string, patch: Partial<FollowUp>): Promise<FollowUp>;
}

export interface TaskRepository {
  getAll(): Promise<TaskItem[]>;
  create(task: Omit<TaskItem, 'id'>): Promise<TaskItem>;
  update(id: string, patch: Partial<TaskItem>): Promise<TaskItem>;
}
