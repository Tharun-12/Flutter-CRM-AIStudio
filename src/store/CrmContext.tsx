import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { formatINR, generateId, isOverdueDate, todayISO } from '../core/utils/formatters';
import {
  ActivityEvent,
  AppTab,
  CompanyProfile,
  Conversation,
  ConversationStatus,
  Customer,
  DocumentKind,
  Employee,
  FollowUp,
  FollowUpStatus,
  Invoice,
  InvoiceStatus,
  Lead,
  LeadStage,
  MoreSection,
  NotificationPrefs,
  Payment,
  PaymentReminder,
  TaskItem,
  TaskStatus,
  UserRole,
} from '../models/types';
import {
  INITIAL_ACTIVITIES,
  INITIAL_COMPANY,
  INITIAL_CONVERSATIONS,
  INITIAL_CUSTOMERS,
  INITIAL_EMPLOYEES,
  INITIAL_FOLLOWUPS,
  INITIAL_INVOICES,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_REMINDERS,
  INITIAL_TASKS,
} from '../repositories/mockData';
import { calculateInvoiceTotal } from '../services/mockRepositories';

interface CrmContextValue {
  // Navigation
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  moreSection: MoreSection;
  setMoreSection: (section: MoreSection) => void;
  openMoreSection: (section: MoreSection) => void;
  selectedCustomerId: string | null;
  setSelectedCustomerId: (id: string | null) => void;
  selectedConversationId: string | null;
  setSelectedConversationId: (id: string | null) => void;
  openCustomerConversation: (customerId: string) => void;
  showAuthFlow: boolean;
  setShowAuthFlow: (show: boolean) => void;
  toast: { message: string; type: 'success' | 'info' } | null;
  notify: (message: string, type?: 'success' | 'info') => void;

  // Quick modal triggers from dashboard / customers
  quickCreateIntent: 'lead' | 'customer' | 'invoice' | 'payment' | 'followup' | null;
  clearQuickCreateIntent: () => void;
  triggerQuickAction: (action: 'lead' | 'customer' | 'invoice' | 'payment' | 'followup' | 'inbox') => void;

  // Active User / Role
  currentUser: Employee;
  setCurrentUserRole: (role: UserRole) => void;
  setCurrentUserById: (id: string) => void;

  // Data
  company: CompanyProfile;
  updateCompany: (patch: Partial<CompanyProfile>) => void;
  notifications: NotificationPrefs;
  updateNotifications: (patch: Partial<NotificationPrefs>) => void;
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id' | 'dealsClosed' | 'revenueGenerated' | 'followUpsCompleted'>) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;

  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'notes' | 'lastInteraction'>) => Customer;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  addCustomerNote: (customerId: string, text: string) => void;

  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'activities'>) => Lead;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  updateLeadStage: (id: string, stage: LeadStage) => void;
  archiveLead: (id: string) => void;
  deleteLead: (id: string) => void;

  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Invoice;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  getInvoicePaidAmount: (invoiceId: string) => number;
  getInvoiceBalance: (invoice: Invoice) => number;
  getInvoiceComputedStatus: (invoice: Invoice) => InvoiceStatus;

  payments: Payment[];
  recordPayment: (payment: Omit<Payment, 'id'>) => Payment;
  reminders: PaymentReminder[];
  sendPaymentReminder: (customerId: string, invoiceId: string, channel: 'WhatsApp' | 'Email' | 'SMS', message: string) => void;

  followUps: FollowUp[];
  addFollowUp: (fu: Omit<FollowUp, 'id'>) => void;
  completeFollowUp: (id: string) => void;
  rescheduleFollowUp: (id: string, dueDate: string, dueTime: string) => void;

  tasks: TaskItem[];
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;

  conversations: Conversation[];
  sendMessage: (conversationId: string, text: string, sender?: 'agent' | 'internal') => void;
  markConversationRead: (conversationId: string) => void;
  toggleConversationResolved: (conversationId: string) => void;
  assignConversation: (conversationId: string, employeeId: string | null) => void;

  activities: ActivityEvent[];

  // Derived Helpers
  getCustomerPaidTotal: (customerId: string) => number;
  getCustomerPurchasesTotal: (customerId: string) => number;
  getCustomerOutstanding: (customerId: string) => number;
  getEmployeeName: (id: string | null) => string;
  unreadInboxCount: number;
  metrics: {
    totalCustomers: number;
    activeLeads: number;
    newEnquiries: number;
    convertedLeads: number;
    pendingFollowUps: number;
    totalOutstanding: number;
    paymentsCollected: number;
    monthlyRevenue: number;
  };
}

const CrmContext = createContext<CrmContextValue | undefined>(undefined);

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<AppTab>('dashboard');
  const [moreSection, setMoreSection] = useState<MoreSection>('hub');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>('conv_1');
  const [showAuthFlow, setShowAuthFlow] = useState(false);
  const [quickCreateIntent, setQuickCreateIntent] = useState<
    'lead' | 'customer' | 'invoice' | 'payment' | 'followup' | null
  >(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const [company, setCompany] = useState<CompanyProfile>(INITIAL_COMPANY);
  const [notifications, setNotifications] = useState<NotificationPrefs>(INITIAL_NOTIFICATIONS);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [currentUserId, setCurrentUserId] = useState<string>('emp_1');
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [payments, setPayments] = useState<Payment[]>(INITIAL_PAYMENTS);
  const [reminders, setReminders] = useState<PaymentReminder[]>(INITIAL_REMINDERS);
  const [followUps, setFollowUps] = useState<FollowUp[]>(INITIAL_FOLLOWUPS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activities, setActivities] = useState<ActivityEvent[]>(INITIAL_ACTIVITIES);

  const notify = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2800);
  }, []);

  const pushActivity = useCallback((title: string, detail: string, category: ActivityEvent['category']) => {
    setActivities((prev) => [
      { id: generateId('act'), title, detail, timestamp: 'Just now', category },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const setActiveTab = useCallback((tab: AppTab) => {
    setActiveTabState(tab);
    if (tab !== 'customers') {
      setSelectedCustomerId(null);
    }
    if (tab === 'more') {
      setMoreSection('hub');
    }
  }, []);

  const openMoreSection = useCallback((section: MoreSection) => {
    setActiveTabState('more');
    setMoreSection(section);
  }, []);

  const currentUser = useMemo(
    () => employees.find((e) => e.id === currentUserId) || employees[0],
    [employees, currentUserId]
  );

  const setCurrentUserRole = useCallback(
    (role: UserRole) => {
      setEmployees((prev) => prev.map((e) => (e.id === currentUserId ? { ...e, role } : e)));
      notify(`Previewing role as ${role}`, 'info');
    },
    [currentUserId, notify]
  );

  const setCurrentUserById = useCallback((id: string) => {
    setCurrentUserId(id);
  }, []);

  const getEmployeeName = useCallback(
    (id: string | null) => {
      if (!id) return 'Unassigned';
      return employees.find((e) => e.id === id)?.name ?? 'Unknown';
    },
    [employees]
  );

  const getInvoicePaidAmount = useCallback(
    (invoiceId: string) =>
      payments.filter((p) => p.invoiceId === invoiceId).reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const getInvoiceBalance = useCallback(
    (invoice: Invoice) => {
      if (invoice.kind === DocumentKind.Quotation || invoice.status === InvoiceStatus.Cancelled) return 0;
      const total = calculateInvoiceTotal(invoice);
      return Math.max(0, Math.round(total - getInvoicePaidAmount(invoice.id)));
    },
    [getInvoicePaidAmount]
  );

  const getInvoiceComputedStatus = useCallback(
    (invoice: Invoice): InvoiceStatus => {
      if (invoice.status === InvoiceStatus.Cancelled || invoice.status === InvoiceStatus.Draft) {
        return invoice.status;
      }
      if (invoice.kind === DocumentKind.Quotation) return invoice.status;
      const total = calculateInvoiceTotal(invoice);
      const paid = getInvoicePaidAmount(invoice.id);
      if (paid >= total && total > 0) return InvoiceStatus.Paid;
      if (paid > 0 && paid < total) return isOverdueDate(invoice.dueDate) ? InvoiceStatus.Overdue : InvoiceStatus.PartiallyPaid;
      if (isOverdueDate(invoice.dueDate)) return InvoiceStatus.Overdue;
      return InvoiceStatus.Sent;
    },
    [getInvoicePaidAmount]
  );

  const getCustomerPurchasesTotal = useCallback(
    (customerId: string) =>
      invoices
        .filter((i) => i.customerId === customerId && i.kind === DocumentKind.Invoice && i.status !== InvoiceStatus.Cancelled)
        .reduce((sum, i) => sum + calculateInvoiceTotal(i), 0),
    [invoices]
  );

  const getCustomerPaidTotal = useCallback(
    (customerId: string) =>
      payments.filter((p) => p.customerId === customerId).reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const getCustomerOutstanding = useCallback(
    (customerId: string) =>
      invoices
        .filter((i) => i.customerId === customerId && i.kind === DocumentKind.Invoice && i.status !== InvoiceStatus.Draft && i.status !== InvoiceStatus.Cancelled)
        .reduce((sum, i) => sum + getInvoiceBalance(i), 0),
    [invoices, getInvoiceBalance]
  );

  const updateCompany = useCallback(
    (patch: Partial<CompanyProfile>) => {
      setCompany((prev) => ({ ...prev, ...patch }));
      notify('Company profile updated');
    },
    [notify]
  );

  const updateNotifications = useCallback((patch: Partial<NotificationPrefs>) => {
    setNotifications((prev) => ({ ...prev, ...patch }));
  }, []);

  const addEmployee = useCallback(
    (emp: Omit<Employee, 'id' | 'dealsClosed' | 'revenueGenerated' | 'followUpsCompleted'>) => {
      const created: Employee = {
        ...emp,
        id: generateId('emp'),
        dealsClosed: 0,
        revenueGenerated: 0,
        followUpsCompleted: 0,
      };
      setEmployees((prev) => [...prev, created]);
      notify(`${created.name} added to team`);
    },
    [notify]
  );

  const updateEmployee = useCallback(
    (id: string, patch: Partial<Employee>) => {
      setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
      notify('Employee updated');
    },
    [notify]
  );

  const addCustomer = useCallback(
    (customer: Omit<Customer, 'id' | 'createdAt' | 'notes' | 'lastInteraction'>) => {
      const created: Customer = {
        ...customer,
        id: generateId('cust'),
        createdAt: todayISO(),
        lastInteraction: new Date().toISOString(),
        notes: [],
      };
      setCustomers((prev) => [created, ...prev]);
      pushActivity('New customer added', `${created.name} · ${created.city}`, 'customer');
      notify(`${created.name} added`);
      return created;
    },
    [notify, pushActivity]
  );

  const updateCustomer = useCallback(
    (id: string, patch: Partial<Customer>) => {
      setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      notify('Customer details saved');
    },
    [notify]
  );

  const addCustomerNote = useCallback(
    (customerId: string, text: string) => {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId
            ? {
                ...c,
                notes: [
                  { id: generateId('cn'), text, author: currentUser.name, createdAt: todayISO() },
                  ...c.notes,
                ],
              }
            : c
        )
      );
      notify('Note added to customer');
    },
    [currentUser.name, notify]
  );

  const addLead = useCallback(
    (lead: Omit<Lead, 'id' | 'createdAt' | 'activities'>) => {
      const created: Lead = {
        ...lead,
        id: generateId('lead'),
        createdAt: todayISO(),
        activities: [
          { id: generateId('la'), note: `Lead created by ${currentUser.name}`, author: currentUser.name, timestamp: new Date().toISOString() },
        ],
      };
      setLeads((prev) => [created, ...prev]);
      pushActivity('New lead created', `${created.companyName} · ${formatINR(created.expectedValue)}`, 'lead');
      notify(`Lead "${created.companyName}" added`);
      return created;
    },
    [currentUser.name, notify, pushActivity]
  );

  const updateLead = useCallback(
    (id: string, patch: Partial<Lead>) => {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
      notify('Lead updated');
    },
    [notify]
  );

  const updateLeadStage = useCallback(
    (id: string, stage: LeadStage) => {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                stage,
                activities: [
                  {
                    id: generateId('la'),
                    note: `Moved stage from ${l.stage} to ${stage}`,
                    author: currentUser.name,
                    timestamp: new Date().toISOString(),
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );
      pushActivity('Lead stage updated', `Moved to ${stage}`, 'lead');
      notify(`Lead moved to ${stage}`);
    },
    [currentUser.name, notify, pushActivity]
  );

  const archiveLead = useCallback(
    (id: string) => {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, archived: true } : l)));
      notify('Lead archived');
    },
    [notify]
  );

  const deleteLead = useCallback(
    (id: string) => {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      notify('Lead deleted');
    },
    [notify]
  );

  const addInvoice = useCallback(
    (invoice: Omit<Invoice, 'id'>) => {
      const created: Invoice = { ...invoice, id: generateId(invoice.kind === DocumentKind.Quotation ? 'qt' : 'inv') };
      setInvoices((prev) => [created, ...prev]);
      const customerName = customers.find((c) => c.id === created.customerId)?.name ?? 'Customer';
      pushActivity(`${created.kind} created`, `${created.number} for ${customerName}`, 'invoice');
      notify(`${created.kind} ${created.number} created`);
      return created;
    },
    [customers, notify, pushActivity]
  );

  const updateInvoice = useCallback(
    (id: string, patch: Partial<Invoice>) => {
      setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
      notify('Document updated');
    },
    [notify]
  );

  const recordPayment = useCallback(
    (payment: Omit<Payment, 'id'>) => {
      const created: Payment = { ...payment, id: generateId('pay') };
      setPayments((prev) => [created, ...prev]);
      const customerName = customers.find((c) => c.id === created.customerId)?.name ?? 'Customer';
      const invNumber = invoices.find((i) => i.id === created.invoiceId)?.number ?? '';
      pushActivity('Payment recorded', `${formatINR(created.amount)} from ${customerName} (${invNumber})`, 'payment');
      notify(`Payment of ${formatINR(created.amount)} recorded`);
      return created;
    },
    [customers, invoices, notify, pushActivity]
  );

  const sendPaymentReminder = useCallback(
    (customerId: string, invoiceId: string, channel: 'WhatsApp' | 'Email' | 'SMS', message: string) => {
      setReminders((prev) => [
        { id: generateId('rem'), customerId, invoiceId, sentAt: new Date().toISOString(), channel, message },
        ...prev,
      ]);
      const customerName = customers.find((c) => c.id === customerId)?.name ?? 'Customer';
      pushActivity('Payment reminder sent', `${channel} reminder sent to ${customerName}`, 'payment');
      notify(`Simulated ${channel} reminder logged`);
    },
    [customers, notify, pushActivity]
  );

  const addFollowUp = useCallback(
    (fu: Omit<FollowUp, 'id'>) => {
      const created: FollowUp = { ...fu, id: generateId('fu') };
      setFollowUps((prev) => [created, ...prev]);
      pushActivity('Follow-up scheduled', `${created.title} · ${created.dueTime}`, 'followup');
      notify('Follow-up scheduled');
    },
    [notify, pushActivity]
  );

  const completeFollowUp = useCallback(
    (id: string) => {
      setFollowUps((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, status: FollowUpStatus.Completed, completedAt: new Date().toISOString() } : f
        )
      );
      notify('Follow-up marked completed');
    },
    [notify]
  );

  const rescheduleFollowUp = useCallback(
    (id: string, dueDate: string, dueTime: string) => {
      setFollowUps((prev) =>
        prev.map((f) => (f.id === id ? { ...f, dueDate, dueTime, status: FollowUpStatus.Pending } : f))
      );
      notify('Follow-up rescheduled');
    },
    [notify]
  );

  const addTask = useCallback(
    (task: Omit<TaskItem, 'id'>) => {
      const created: TaskItem = { ...task, id: generateId('task') };
      setTasks((prev) => [created, ...prev]);
      pushActivity('Task created', created.title, 'task');
      notify('Task added');
    },
    [notify, pushActivity]
  );

  const updateTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      notify(`Task marked ${status}`);
    },
    [notify]
  );

  const openCustomerConversation = useCallback(
    (customerId: string) => {
      const existing = conversations.find((c) => c.customerId === customerId);
      if (existing) {
        setSelectedConversationId(existing.id);
      } else {
        const created: Conversation = {
          id: generateId('conv'),
          customerId,
          unreadCount: 0,
          assignedEmployeeId: currentUser.id,
          status: ConversationStatus.Open,
          lastMessageTime: new Date().toISOString(),
          messages: [],
        };
        setConversations((prev) => [created, ...prev]);
        setSelectedConversationId(created.id);
      }
      setActiveTabState('inbox');
    },
    [conversations, currentUser.id]
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string, sender: 'agent' | 'internal' = 'agent') => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessageTime: now,
                status: sender === 'agent' ? ConversationStatus.Open : c.status,
                messages: [
                  ...c.messages,
                  {
                    id: generateId('msg'),
                    sender,
                    text: trimmed,
                    timestamp: now,
                    status: sender === 'agent' ? 'delivered' : undefined,
                    authorName: currentUser.name,
                  },
                ],
              }
            : c
        )
      );
      if (sender === 'agent') {
        const conv = conversations.find((c) => c.id === conversationId);
        const cust = customers.find((c) => c.id === conv?.customerId);
        if (cust) {
          pushActivity('Message sent (simulated)', `To ${cust.name}`, 'whatsapp');
        }
      }
    },
    [conversations, currentUser.name, customers, pushActivity]
  );

  const markConversationRead = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
    );
  }, []);

  const toggleConversationResolved = useCallback(
    (conversationId: string) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                status:
                  c.status === ConversationStatus.Resolved
                    ? ConversationStatus.Open
                    : ConversationStatus.Resolved,
              }
            : c
        )
      );
      notify('Conversation status updated');
    },
    [notify]
  );

  const assignConversation = useCallback(
    (conversationId: string, employeeId: string | null) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, assignedEmployeeId: employeeId } : c))
      );
      notify(employeeId ? 'Conversation assigned' : 'Conversation unassigned');
    },
    [notify]
  );

  const triggerQuickAction = useCallback(
    (action: 'lead' | 'customer' | 'invoice' | 'payment' | 'followup' | 'inbox') => {
      if (action === 'inbox') {
        setActiveTab('inbox');
        return;
      }
      setQuickCreateIntent(action);
      if (action === 'lead') setActiveTab('leads');
      if (action === 'customer') setActiveTab('customers');
      if (action === 'invoice') openMoreSection('invoices');
      if (action === 'payment') openMoreSection('payments');
      if (action === 'followup') openMoreSection('followups');
    },
    [openMoreSection, setActiveTab]
  );

  const clearQuickCreateIntent = useCallback(() => setQuickCreateIntent(null), []);

  const unreadInboxCount = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const metrics = useMemo(() => {
    const activeLeads = leads.filter((l) => !l.archived && l.stage !== LeadStage.Won && l.stage !== LeadStage.Lost).length;
    const newEnquiries = leads.filter((l) => !l.archived && l.stage === LeadStage.New).length;
    const convertedLeads = leads.filter((l) => l.stage === LeadStage.Won).length;
    const pendingFollowUps = followUps.filter((f) => f.status === FollowUpStatus.Pending).length;

    const totalOutstanding = invoices
      .filter((i) => i.kind === DocumentKind.Invoice && i.status !== InvoiceStatus.Draft && i.status !== InvoiceStatus.Cancelled)
      .reduce((sum, i) => sum + getInvoiceBalance(i), 0);

    const paymentsCollected = payments.reduce((sum, p) => sum + p.amount, 0);

    const monthlyRevenue = invoices
      .filter(
        (i) =>
          i.kind === DocumentKind.Invoice &&
          i.status !== InvoiceStatus.Draft &&
          i.status !== InvoiceStatus.Cancelled &&
          i.issueDate.startsWith('2026-12')
      )
      .reduce((sum, i) => sum + calculateInvoiceTotal(i), 0);

    return {
      totalCustomers: customers.length,
      activeLeads,
      newEnquiries,
      convertedLeads,
      pendingFollowUps,
      totalOutstanding,
      paymentsCollected,
      monthlyRevenue,
    };
  }, [customers.length, followUps, getInvoiceBalance, invoices, leads, payments]);

  return (
    <CrmContext.Provider
      value={{
        activeTab,
        setActiveTab,
        moreSection,
        setMoreSection,
        openMoreSection,
        selectedCustomerId,
        setSelectedCustomerId,
        selectedConversationId,
        setSelectedConversationId,
        openCustomerConversation,
        showAuthFlow,
        setShowAuthFlow,
        toast,
        notify,
        quickCreateIntent,
        clearQuickCreateIntent,
        triggerQuickAction,
        currentUser,
        setCurrentUserRole,
        setCurrentUserById,
        company,
        updateCompany,
        notifications,
        updateNotifications,
        employees,
        addEmployee,
        updateEmployee,
        customers,
        addCustomer,
        updateCustomer,
        addCustomerNote,
        leads,
        addLead,
        updateLead,
        updateLeadStage,
        archiveLead,
        deleteLead,
        invoices,
        addInvoice,
        updateInvoice,
        getInvoicePaidAmount,
        getInvoiceBalance,
        getInvoiceComputedStatus,
        payments,
        recordPayment,
        reminders,
        sendPaymentReminder,
        followUps,
        addFollowUp,
        completeFollowUp,
        rescheduleFollowUp,
        tasks,
        addTask,
        updateTaskStatus,
        conversations,
        sendMessage,
        markConversationRead,
        toggleConversationResolved,
        assignConversation,
        activities,
        getCustomerPaidTotal,
        getCustomerPurchasesTotal,
        getCustomerOutstanding,
        getEmployeeName,
        unreadInboxCount,
        metrics,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export function useCrm() {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
}
