import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BellRing, CreditCard, Plus } from 'lucide-react';
import { Field, ModalSheet, StatusText, inputClass } from '../../common/components/UiPrimitives';
import { formatDateIN, formatINR, todayISO } from '../../core/utils/formatters';
import { DocumentKind, InvoiceStatus, PaymentMethod } from '../../models/types';
import { calculateInvoiceTotal } from '../../services/mockRepositories';
import { useCrm } from '../../store/CrmContext';

export const PaymentsScreen: React.FC = () => {
  const {
    invoices,
    payments,
    customers,
    reminders,
    metrics,
    getInvoicePaidAmount,
    getInvoiceBalance,
    getInvoiceComputedStatus,
    recordPayment,
    sendPaymentReminder,
    openMoreSection,
    quickCreateIntent,
    clearQuickCreateIntent,
  } = useCrm();

  const [tab, setTab] = useState<'outstanding' | 'history' | 'reminders'>('outstanding');
  const [modalOpen, setModalOpen] = useState(false);

  const openInvoices = useMemo(
    () =>
      invoices.filter(
        (i) =>
          i.kind === DocumentKind.Invoice &&
          i.status !== InvoiceStatus.Draft &&
          i.status !== InvoiceStatus.Cancelled &&
          getInvoiceBalance(i) > 0
      ),
    [invoices, getInvoiceBalance]
  );

  const overdueTotal = useMemo(
    () =>
      openInvoices
        .filter((i) => getInvoiceComputedStatus(i) === InvoiceStatus.Overdue)
        .reduce((sum, i) => sum + getInvoiceBalance(i), 0),
    [openInvoices, getInvoiceComputedStatus, getInvoiceBalance]
  );

  const [form, setForm] = useState({
    invoiceId: openInvoices[0]?.id || '',
    amount: '',
    method: PaymentMethod.UPI,
    reference: '',
    date: todayISO(),
    notes: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (quickCreateIntent === 'payment') {
      openPaymentModal(openInvoices[0]?.id || '');
      clearQuickCreateIntent();
    }
  }, [quickCreateIntent, clearQuickCreateIntent, openInvoices]);

  const openPaymentModal = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    const bal = inv ? getInvoiceBalance(inv) : 0;
    setForm({
      invoiceId,
      amount: bal > 0 ? String(bal) : '',
      method: PaymentMethod.UPI,
      reference: `UTR/${Math.floor(100000 + Math.random() * 900000)}`,
      date: todayISO(),
      notes: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const selectedInvoice = invoices.find((i) => i.id === form.invoiceId);
  const selectedBalance = selectedInvoice ? getInvoiceBalance(selectedInvoice) : 0;

  const handleRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) {
      setFormError('Select an invoice to record payment.');
      return;
    }
    const amt = Number(form.amount);
    if (!amt || amt <= 0) {
      setFormError('Enter a valid amount greater than ₹0.');
      return;
    }
    recordPayment({
      invoiceId: selectedInvoice.id,
      customerId: selectedInvoice.customerId,
      amount: amt,
      date: form.date,
      method: form.method,
      reference: form.reference.trim() || 'Manual entry',
      notes: form.notes.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => openMoreSection('hub')}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> More
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight">
            Payment Collection
          </h1>
        </div>
        <button
          type="button"
          onClick={() => openPaymentModal(openInvoices[0]?.id || '')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl w-fit min-h-[40px]"
        >
          <Plus className="w-4 h-4" /> Record Payment
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Total Outstanding</p>
          <p className="text-xl font-bold font-mono tabular-nums text-amber-700 mt-1">{formatINR(metrics.totalOutstanding)}</p>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Collected This Month</p>
          <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-1">{formatINR(metrics.paymentsCollected)}</p>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Overdue Payments</p>
          <p className="text-xl font-bold font-mono tabular-nums text-red-700 mt-1">{formatINR(overdueTotal)}</p>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Open Invoices</p>
          <p className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">{openInvoices.length}</p>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {(
          [
            { id: 'outstanding', label: 'Invoice-wise Outstanding' },
            { id: 'history', label: 'Payment History' },
            { id: 'reminders', label: 'Reminders' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
              tab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'outstanding' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {openInvoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-emerald-700 font-medium">
              All sent invoices have been settled in full.
            </div>
          ) : (
            openInvoices.map((inv) => {
              const cust = customers.find((c) => c.id === inv.customerId);
              const total = calculateInvoiceTotal(inv);
              const paid = getInvoicePaidAmount(inv.id);
              const balance = getInvoiceBalance(inv);
              const st = getInvoiceComputedStatus(inv);

              return (
                <div key={inv.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{cust?.name ?? 'Customer'}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs font-mono text-slate-600">{inv.number}</span>
                      <span className="text-slate-300">·</span>
                      <StatusText label={st} tone={st === InvoiceStatus.Overdue ? 'danger' : 'warning'} />
                    </div>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Invoice {formatINR(total)} · Received {formatINR(paid)} · Due {formatDateIN(inv.dueDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
                    <div className="lg:text-right mr-2">
                      <p className="text-[11px] text-slate-400">Outstanding</p>
                      <p className="text-base font-bold font-mono tabular-nums text-amber-700">{formatINR(balance)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        sendPaymentReminder(
                          inv.customerId,
                          inv.id,
                          'WhatsApp',
                          `Friendly reminder: ${formatINR(balance)} is pending on ${inv.number}. Due ${formatDateIN(inv.dueDate)}.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100"
                    >
                      <BellRing className="w-3.5 h-3.5" /> Remind
                    </button>
                    <button
                      type="button"
                      onClick={() => openPaymentModal(inv.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Record
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {payments.map((pay) => {
            const cust = customers.find((c) => c.id === pay.customerId);
            const inv = invoices.find((i) => i.id === pay.invoiceId);
            return (
              <div key={pay.id} className="px-5 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{cust?.name ?? 'Customer'}</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    {inv?.number} · {pay.method} · {pay.reference}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{formatDateIN(pay.date)}</p>
                </div>
                <p className="text-sm font-bold font-mono tabular-nums text-emerald-700 shrink-0">
                  {formatINR(pay.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'reminders' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {reminders.map((rem) => {
            const cust = customers.find((c) => c.id === rem.customerId);
            return (
              <div key={rem.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">{cust?.name ?? 'Customer'} · {rem.channel}</span>
                  <span className="text-slate-400 font-mono">{formatDateIN(rem.sentAt)}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{rem.message}</p>
              </div>
            );
          })}
        </div>
      )}

      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Payment"
        subtitle="Partial or full settlement updates customer balance automatically"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">
              Cancel
            </button>
            <button type="submit" form="pay-form" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl">
              Save Payment
            </button>
          </>
        }
      >
        <form id="pay-form" onSubmit={handleRecord} className="space-y-3.5">
          {formError && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{formError}</p>}
          <Field label="Select Invoice" required>
            <select
              value={form.invoiceId}
              onChange={(e) => {
                const id = e.target.value;
                const inv = invoices.find((i) => i.id === id);
                setForm({ ...form, invoiceId: id, amount: inv ? String(getInvoiceBalance(inv)) : '' });
              }}
              className={inputClass}
            >
              {openInvoices.map((inv) => {
                const c = customers.find((cu) => cu.id === inv.customerId);
                return (
                  <option key={inv.id} value={inv.id}>
                    {inv.number} — {c?.name} (Bal {formatINR(getInvoiceBalance(inv))})
                  </option>
                );
              })}
            </select>
          </Field>

          {selectedInvoice && (
            <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between text-xs">
              <span className="text-slate-600">Current Balance Due</span>
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-slate-900">{formatINR(selectedBalance)}</span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, amount: String(Math.round(selectedBalance / 2)) })}
                  className="text-brand-700 font-semibold hover:underline"
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, amount: String(selectedBalance) })}
                  className="text-brand-700 font-semibold hover:underline"
                >
                  Full
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount Received (₹)" required>
              <input
                type="number"
                min={1}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Payment Date">
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Payment Method">
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value as PaymentMethod })}
                className={inputClass}
              >
                {Object.values(PaymentMethod).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </Field>
            <Field label="Transaction Reference">
              <input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className={inputClass} />
            </Field>
          </div>
          <Field label="Notes">
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass} placeholder="Optional receipt remark" />
          </Field>
        </form>
      </ModalSheet>
    </div>
  );
};
