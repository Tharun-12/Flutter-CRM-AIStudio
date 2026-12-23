import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  ChevronRight,
  CreditCard,
  Edit3,
  FileText,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { Avatar, EmptyState, Field, ModalSheet, StatusText, inputClass } from '../../common/components/UiPrimitives';
import { formatDateIN, formatINR, formatShortDate } from '../../core/utils/formatters';
import { Customer, DocumentKind, InvoiceStatus } from '../../models/types';
import { calculateInvoiceTotal } from '../../services/mockRepositories';
import { useCrm } from '../../store/CrmContext';

export const CustomersScreen: React.FC = () => {
  const {
    customers,
    employees,
    invoices,
    payments,
    followUps,
    conversations,
    selectedCustomerId,
    setSelectedCustomerId,
    addCustomer,
    updateCustomer,
    addCustomerNote,
    getCustomerPurchasesTotal,
    getCustomerOutstanding,
    getInvoiceComputedStatus,
    getInvoiceBalance,
    getEmployeeName,
    openCustomerConversation,
    triggerQuickAction,
    quickCreateIntent,
    clearQuickCreateIntent,
  } = useCrm();

  const [query, setQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [detailTab, setDetailTab] = useState<'overview' | 'invoices' | 'payments' | 'activity'>('overview');

  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    phone: '+91 ',
    email: '',
    gstNumber: '',
    address: '',
    city: 'Hyderabad',
    segment: 'Wholesale',
    assignedEmployeeId: employees[1]?.id || employees[0]?.id || '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (quickCreateIntent === 'customer') {
      openCreate();
      clearQuickCreateIntent();
    }
  }, [quickCreateIntent, clearQuickCreateIntent]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      contactPerson: '',
      phone: '+91 ',
      email: '',
      gstNumber: '',
      address: '',
      city: 'Hyderabad',
      segment: 'Wholesale',
      assignedEmployeeId: employees[1]?.id || employees[0]?.id || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (cust: Customer) => {
    setEditing(cust);
    setForm({
      name: cust.name,
      contactPerson: cust.contactPerson,
      phone: cust.phone,
      email: cust.email,
      gstNumber: cust.gstNumber || '',
      address: cust.address,
      city: cust.city,
      segment: cust.segment,
      assignedEmployeeId: cust.assignedEmployeeId,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.contactPerson.trim()) {
      setFormError('Company name, contact person, and mobile number are required.');
      return;
    }
    if (editing) {
      updateCustomer(editing.id, form);
    } else {
      addCustomer(form);
    }
    setFormOpen(false);
  };

  const segments = useMemo(() => ['All', ...Array.from(new Set(customers.map((c) => c.segment)))], [customers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers
      .filter((c) => segmentFilter === 'All' || c.segment === segmentFilter)
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.contactPerson.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.city.toLowerCase().includes(q)
      );
  }, [customers, query, segmentFilter]);

  const selected = customers.find((c) => c.id === selectedCustomerId) ?? null;

  if (selected) {
    const custInvoices = invoices.filter((i) => i.customerId === selected.id && i.kind === DocumentKind.Invoice);
    const custPayments = payments.filter((p) => p.customerId === selected.id);
    const custFollowUps = followUps.filter((f) => f.entityType === 'customer' && f.entityId === selected.id);
    const custMessages = conversations.find((c) => c.customerId === selected.id)?.messages ?? [];
    const totalPurchases = getCustomerPurchasesTotal(selected.id);
    const outstanding = getCustomerOutstanding(selected.id);

    return (
      <div className="space-y-5 pb-8 animate-fade-in">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedCustomerId(null);
              setDetailTab('overview');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" /> Customers
          </button>
          <button
            type="button"
            onClick={() => openEdit(selected)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </button>
        </div>

        {/* Profile Summary */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Avatar name={selected.name} size="lg" />
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 font-display">{selected.name}</h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selected.contactPerson} · {selected.segment} · {selected.city}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-4 sm:gap-6">
              <div>
                <p className="text-[11px] text-slate-500">Total Purchases</p>
                <p className="text-base font-bold font-mono tabular-nums text-slate-900">{formatINR(totalPurchases)}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Outstanding</p>
                <p className={`text-base font-bold font-mono tabular-nums ${outstanding > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {formatINR(outstanding)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pt-3 border-t border-slate-100">
            <a
              href={`tel:${selected.phone}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5" /> Call
            </a>
            <button
              type="button"
              onClick={() => openCustomerConversation(selected.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
            </button>
            <button
              type="button"
              onClick={() => triggerQuickAction('invoice')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-brand-800 bg-brand-50 border border-brand-200 hover:bg-brand-100 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" /> Create Invoice
            </button>
            <button
              type="button"
              onClick={() => triggerQuickAction('payment')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 whitespace-nowrap"
            >
              <CreditCard className="w-3.5 h-3.5" /> Record Payment
            </button>
            <button
              type="button"
              onClick={() => triggerQuickAction('followup')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 whitespace-nowrap"
            >
              <CalendarClock className="w-3.5 h-3.5" /> Schedule Follow-up
            </button>
          </div>
        </div>

        {/* Sub Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit max-w-full overflow-x-auto">
          {(['overview', 'invoices', 'payments', 'activity'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setDetailTab(t)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg capitalize whitespace-nowrap transition-colors ${
                detailTab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {detailTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3 text-xs">
              <h2 className="text-sm font-semibold text-slate-900 font-display mb-2">Contact Information</h2>
              <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Mobile</span>
                <span className="font-mono tabular-nums text-slate-900">{selected.phone}</span>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Email</span>
                <span className="text-slate-900">{selected.email || '—'}</span>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">GSTIN</span>
                <span className="font-mono text-slate-900">{selected.gstNumber || 'Not added'}</span>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Address</span>
                <span className="text-slate-900 text-right">{selected.address}, {selected.city}</span>
              </div>
              <div className="flex justify-between gap-4 py-1.5">
                <span className="text-slate-500">Salesperson</span>
                <span className="text-slate-900">{getEmployeeName(selected.assignedEmployeeId)}</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 font-display">Customer Notes</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteInput.trim()) return;
                  addCustomerNote(selected.id, noteInput.trim());
                  setNoteInput('');
                }}
                className="flex gap-2"
              >
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add account note or preference..."
                  className={inputClass}
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl shrink-0"
                >
                  Add
                </button>
              </form>
              <div className="space-y-2.5 pt-2">
                {selected.notes.length === 0 ? (
                  <p className="text-xs text-slate-400">No notes yet.</p>
                ) : (
                  selected.notes.map((n) => (
                    <div key={n.id} className="pb-2.5 border-b border-slate-100 last:border-0">
                      <p className="text-xs text-slate-800 leading-relaxed">{n.text}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{n.author} · {formatDateIN(n.createdAt)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {detailTab === 'invoices' && (
          <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {custInvoices.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">No invoices recorded for this customer yet.</p>
            ) : (
              custInvoices.map((inv) => {
                const total = calculateInvoiceTotal(inv);
                const bal = getInvoiceBalance(inv);
                const st = getInvoiceComputedStatus(inv);
                return (
                  <div key={inv.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold font-mono text-slate-900">{inv.number}</p>
                      <p className="text-xs text-slate-500">
                        Issued {formatDateIN(inv.issueDate)} · Due {formatDateIN(inv.dueDate)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold font-mono tabular-nums text-slate-900">{formatINR(total)}</p>
                      <StatusText
                        label={bal > 0 ? `${st} · Bal ${formatINR(bal)}` : st}
                        tone={
                          st === InvoiceStatus.Paid
                            ? 'positive'
                            : st === InvoiceStatus.Overdue
                              ? 'danger'
                              : st === InvoiceStatus.PartiallyPaid
                                ? 'warning'
                                : 'neutral'
                        }
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {detailTab === 'payments' && (
          <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {custPayments.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">No payments recorded yet.</p>
            ) : (
              custPayments.map((pay) => (
                <div key={pay.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{pay.method}</p>
                    <p className="text-xs text-slate-500 font-mono">{pay.reference} · {formatDateIN(pay.date)}</p>
                  </div>
                  <p className="text-sm font-bold font-mono tabular-nums text-emerald-700">{formatINR(pay.amount)}</p>
                </div>
              ))
            )}
          </div>
        )}

        {detailTab === 'activity' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 font-display mb-3">Follow-up History</h3>
              <div className="space-y-3">
                {custFollowUps.length === 0 ? (
                  <p className="text-xs text-slate-400">No follow-ups logged.</p>
                ) : (
                  custFollowUps.map((f) => (
                    <div key={f.id} className="text-xs pb-2.5 border-b border-slate-100 last:border-0">
                      <p className="font-semibold text-slate-900">{f.title}</p>
                      <p className="text-slate-500 mt-0.5">{formatDateIN(f.dueDate)} · {f.dueTime} · {f.status}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 font-display mb-3">Recent WhatsApp Messages</h3>
              <div className="space-y-2.5">
                {custMessages.length === 0 ? (
                  <p className="text-xs text-slate-400">No messages recorded yet.</p>
                ) : (
                  custMessages.slice(-4).map((m) => (
                    <div key={m.id} className="text-xs pb-2 border-b border-slate-100 last:border-0">
                      <span className="font-semibold text-slate-800">
                        {m.sender === 'customer' ? selected.contactPerson : m.sender === 'internal' ? 'Internal Note' : m.authorName || 'Team'}
                      </span>
                      <p className="text-slate-600 mt-0.5">{m.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Edit Customer Modal */}
        <ModalSheet
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title="Edit Customer"
          footer={
            <>
              <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">
                Cancel
              </button>
              <button type="submit" form="cust-form" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl">
                Save Changes
              </button>
            </>
          }
        >
          <CustomerFormFields form={form} setForm={setForm} employees={employees} error={formError} onSubmit={handleSave} />
        </ModalSheet>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {customers.length} business accounts
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight mt-0.5">
            Customers
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl transition-colors min-h-[40px] w-fit"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers by name, contact, phone, or city"
            className={`${inputClass} pl-10`}
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {segments.map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegmentFilter(seg)}
              className={`px-3 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors ${
                segmentFilter === seg ? 'bg-brand-800 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No customers found"
          description="Try a different search term or add your first business account."
          actionLabel="Add Customer"
          onAction={openCreate}
        />
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {filtered.map((cust) => {
            const total = getCustomerPurchasesTotal(cust.id);
            const due = getCustomerOutstanding(cust.id);
            return (
              <button
                key={cust.id}
                type="button"
                onClick={() => setSelectedCustomerId(cust.id)}
                className="w-full text-left px-5 py-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar name={cust.name} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{cust.name}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {cust.contactPerson} · <span className="font-mono tabular-nums">{cust.phone}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {cust.city} · Last interaction {formatShortDate(cust.lastInteraction)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                  <div className="sm:text-right">
                    <p className="text-[11px] text-slate-400">Purchases</p>
                    <p className="text-xs font-semibold font-mono tabular-nums text-slate-900">{formatINR(total)}</p>
                  </div>
                  <div className="sm:text-right min-w-[82px]">
                    <p className="text-[11px] text-slate-400">Outstanding</p>
                    <p className={`text-xs font-bold font-mono tabular-nums ${due > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {due > 0 ? formatINR(due) : 'Settled'}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 hidden sm:block" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      <ModalSheet
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Add New Customer"
        subtitle="Create a company account linked to invoices and WhatsApp"
        wide
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">
              Cancel
            </button>
            <button type="submit" form="cust-form" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl">
              Create Customer
            </button>
          </>
        }
      >
        <CustomerFormFields form={form} setForm={setForm} employees={employees} error={formError} onSubmit={handleSave} />
      </ModalSheet>
    </div>
  );
};

const CustomerFormFields: React.FC<{
  form: {
    name: string;
    contactPerson: string;
    phone: string;
    email: string;
    gstNumber: string;
    address: string;
    city: string;
    segment: string;
    assignedEmployeeId: string;
  };
  setForm: React.Dispatch<React.SetStateAction<{
    name: string;
    contactPerson: string;
    phone: string;
    email: string;
    gstNumber: string;
    address: string;
    city: string;
    segment: string;
    assignedEmployeeId: string;
  }>>;
  employees: { id: string; name: string }[];
  error: string;
  onSubmit: (e: React.FormEvent) => void;
}> = ({ form, setForm, employees, error, onSubmit }) => (
  <form id="cust-form" onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
    {error && (
      <p className="sm:col-span-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
        {error}
      </p>
    )}
    <Field label="Company Name" required>
      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="e.g. ABC Traders" />
    </Field>
    <Field label="Contact Person" required>
      <input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className={inputClass} placeholder="e.g. Ramesh Agarwal" />
    </Field>
    <Field label="Mobile Number" required>
      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} placeholder="+91 98481 44512" />
    </Field>
    <Field label="Email">
      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} placeholder="billing@company.in" />
    </Field>
    <Field label="Segment">
      <select value={form.segment} onChange={(e) => setForm({ ...form, segment: e.target.value })} className={inputClass}>
        <option>Wholesale</option>
        <option>Distributor</option>
        <option>Retail Chain</option>
        <option>Enterprise</option>
      </select>
    </Field>
    <Field label="City">
      <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
    </Field>
    <Field label="GST Number">
      <input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} className={inputClass} placeholder="36AAECA1294B1Z2" />
    </Field>
    <Field label="Assigned Salesperson">
      <select value={form.assignedEmployeeId} onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })} className={inputClass}>
        {employees.map((e) => (
          <option key={e.id} value={e.id}>{e.name}</option>
        ))}
      </select>
    </Field>
    <div className="sm:col-span-2">
      <Field label="Address">
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} placeholder="Street address, area" />
      </Field>
    </div>
  </form>
);
