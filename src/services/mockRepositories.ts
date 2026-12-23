import { generateId, todayISO } from '../core/utils/formatters';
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
} from '../models/types';
import {
  AuthRepository,
  AuthSession,
  ConversationRepository,
  CustomerRepository,
  FollowUpRepository,
  InvoiceRepository,
  LeadRepository,
  LoginPayload,
  PaymentRepository,
  RegisterPayload,
  TaskRepository,
} from '../repositories/contracts';
import {
  INITIAL_CONVERSATIONS,
  INITIAL_CUSTOMERS,
  INITIAL_EMPLOYEES,
  INITIAL_FOLLOWUPS,
  INITIAL_INVOICES,
  INITIAL_LEADS,
  INITIAL_PAYMENTS,
  INITIAL_TASKS,
} from '../repositories/mockData';

/**
 * In-memory mock repository implementations matching the exact async signatures
 * planned for REST API integration (Dio / Fetch / Axios).
 */
export function calculateInvoiceTotal(invoice: Invoice): number {
  return invoice.items.reduce((sum, item) => {
    const line = item.qty * item.unitPrice;
    const tax = line * (item.taxPercent / 100);
    return sum + line + tax;
  }, 0);
}

export class MockAuthRepository implements AuthRepository {
  async login(payload: LoginPayload): Promise<AuthSession> {
    const matched =
      INITIAL_EMPLOYEES.find((e) => e.email.toLowerCase() === payload.email.toLowerCase()) ||
      INITIAL_EMPLOYEES[0];
    return { token: `mock_jwt_${Date.now()}`, user: matched };
  }

  async register(payload: RegisterPayload): Promise<AuthSession> {
    const user: Employee = {
      id: generateId('emp'),
      name: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      department: 'Executive',
      designation: 'Owner',
      role: payload.role,
      active: true,
      joinedDate: todayISO(),
      dealsClosed: 0,
      revenueGenerated: 0,
      followUpsCompleted: 0,
    };
    return { token: `mock_jwt_${Date.now()}`, user };
  }

  async me(): Promise<Employee> {
    return INITIAL_EMPLOYEES[0];
  }
}

export class MockCustomerRepository implements CustomerRepository {
  private items: Customer[] = [...INITIAL_CUSTOMERS];
  async getAll() { return [...this.items]; }
  async getById(id: string) { return this.items.find((c) => c.id === id); }
  async create(customer: Omit<Customer, 'id' | 'createdAt' | 'notes'>) {
    const created: Customer = { ...customer, id: generateId('cust'), createdAt: todayISO(), notes: [] };
    this.items = [created, ...this.items];
    return created;
  }
  async update(id: string, patch: Partial<Customer>) {
    let updated!: Customer;
    this.items = this.items.map((c) => (c.id === id ? (updated = { ...c, ...patch }) : c));
    return updated;
  }
  async delete(id: string) {
    this.items = this.items.filter((c) => c.id !== id);
  }
}

export class MockLeadRepository implements LeadRepository {
  private items: Lead[] = [...INITIAL_LEADS];
  async getAll() { return [...this.items]; }
  async create(lead: Omit<Lead, 'id' | 'createdAt' | 'activities'>) {
    const created: Lead = {
      ...lead,
      id: generateId('lead'),
      createdAt: todayISO(),
      activities: [{ id: generateId('la'), note: 'Lead created', author: 'Current User', timestamp: new Date().toISOString() }],
    };
    this.items = [created, ...this.items];
    return created;
  }
  async update(id: string, patch: Partial<Lead>) {
    let updated!: Lead;
    this.items = this.items.map((l) => (l.id === id ? (updated = { ...l, ...patch }) : l));
    return updated;
  }
  async delete(id: string) {
    this.items = this.items.filter((l) => l.id !== id);
  }
}

export class MockConversationRepository implements ConversationRepository {
  private items: Conversation[] = [...INITIAL_CONVERSATIONS];
  async getAll() { return [...this.items]; }
  async getMessages(conversationId: string) {
    return this.items.find((c) => c.id === conversationId)?.messages ?? [];
  }
  async sendMessage(conversationId: string, message: Omit<ChatMessage, 'id'>) {
    const created: ChatMessage = { ...message, id: generateId('msg') };
    this.items = this.items.map((c) =>
      c.id === conversationId
        ? { ...c, messages: [...c.messages, created], lastMessageTime: created.timestamp }
        : c
    );
    return created;
  }
}

export class MockPaymentRepository implements PaymentRepository {
  private items: Payment[] = [...INITIAL_PAYMENTS];
  async getAll() { return [...this.items]; }
  async recordPayment(payment: Omit<Payment, 'id'>) {
    const created: Payment = { ...payment, id: generateId('pay') };
    this.items = [created, ...this.items];
    return created;
  }
  async getOutstandingSummary() {
    const invoiced = INITIAL_INVOICES.reduce((sum, inv) => sum + calculateInvoiceTotal(inv), 0);
    const paid = this.items.reduce((sum, p) => sum + p.amount, 0);
    return { totalOutstanding: Math.max(0, invoiced - paid), invoiceCount: INITIAL_INVOICES.length };
  }
}

export class MockInvoiceRepository implements InvoiceRepository {
  private items: Invoice[] = [...INITIAL_INVOICES];
  async getAll() { return [...this.items]; }
  async getById(id: string) { return this.items.find((i) => i.id === id); }
  async create(invoice: Omit<Invoice, 'id'>) {
    const created: Invoice = { ...invoice, id: generateId('inv') };
    this.items = [created, ...this.items];
    return created;
  }
}

export class MockFollowUpRepository implements FollowUpRepository {
  private items: FollowUp[] = [...INITIAL_FOLLOWUPS];
  async getAll() { return [...this.items]; }
  async create(followUp: Omit<FollowUp, 'id'>) {
    const created: FollowUp = { ...followUp, id: generateId('fu') };
    this.items = [created, ...this.items];
    return created;
  }
  async update(id: string, patch: Partial<FollowUp>) {
    let updated!: FollowUp;
    this.items = this.items.map((f) => (f.id === id ? (updated = { ...f, ...patch }) : f));
    return updated;
  }
}

export class MockTaskRepository implements TaskRepository {
  private items: TaskItem[] = [...INITIAL_TASKS];
  async getAll() { return [...this.items]; }
  async create(task: Omit<TaskItem, 'id'>) {
    const created: TaskItem = { ...task, id: generateId('task') };
    this.items = [created, ...this.items];
    return created;
  }
  async update(id: string, patch: Partial<TaskItem>) {
    let updated!: TaskItem;
    this.items = this.items.map((t) => (t.id === id ? (updated = { ...t, ...patch }) : t));
    return updated;
  }
}
