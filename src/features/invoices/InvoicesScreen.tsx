import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, FileText, Plus, Printer, Share2, Trash2 } from 'lucide-react';
import { Field, ModalSheet, StatusText, inputClass } from '../../common/components/UiPrimitives';
import { formatDateIN, formatINR, generateId, todayISO } from '../../core/utils/formatters';
import { DocumentKind, Invoice, InvoiceLineItem, InvoiceStatus } from '../../models/types';
import { calculateInvoiceTotal } from '../../services/mockRepositories';
import { useCrm } from '../../store/CrmContext';

export const InvoicesScreen: React.FC = () => {
  const {
    invoices,
    customers,
    company,
    addInvoice,
    getInvoicePaidAmount,
    getInvoiceBalance,
    getInvoiceComputedStatus,
    openMoreSection,
    notify,
    quickCreateIntent,
    clearQuickCreateIntent,
  } = useCrm();

  const [kindFilter, setKindFilter] = useState<DocumentKind>(DocumentKind.Invoice);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [formCustomerId, setFormCustomerId] = useState(customers[0]?.id || '');
  const [formDueDate, setFormDueDate] = useState('2027-01-05');
  const [formKind, setFormKind] = useState<DocumentKind>(DocumentKind.Invoice);
  const [formNotes, setFormNotes] = useState('');
  const [items, setItems] = useState<InvoiceLineItem[]>([
    { id: 'item_1', description: 'Commercial Supply Package', qty: 1, unitPrice: 15000, taxPercent: 18 },
  ]);

  useEffect(() => {
    if (quickCreateIntent === 'invoice') {
      setFormKind(DocumentKind.Invoice);
      setCreateOpen(true);
      clearQuickCreateIntent();
    }
  }, [quickCreateIntent, clearQuickCreateIntent]);

  const docs = useMemo(() => invoices.filter((i) => i.kind === kindFilter), [invoices, kindFilter]);

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      { id: generateId('li'), description: '', qty: 1, unitPrice: 0, taxPercent: 18 },
    ]);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((i) => i.description.trim() && i.qty > 0 && i.unitPrice > 0);
    if (!formCustomerId || validItems.length === 0) return;
    const prefix = formKind === DocumentKind.Invoice ? company.invoicePrefix : 'QT-2026-';
    const num = `${prefix}${String(43 + invoices.length).padStart(3, '0')}`;
    addInvoice({
      number: num,
      kind: formKind,
      customerId: formCustomerId,
      issueDate: todayISO(),
      dueDate: formDueDate,
      items: validItems,
      status: InvoiceStatus.Sent,
      notes: formNotes.trim(),
    });
    setCreateOpen(false);
    setKindFilter(formKind);
  };

  const draftTotal = items.reduce(
    (s, i) => s + i.qty * i.unitPrice * (1 + i.taxPercent / 100),
    0
  );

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
            Invoices & Quotations
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormKind(kindFilter);
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl w-fit min-h-[40px]"
        >
          <Plus className="w-4 h-4" /> Create {kindFilter}
        </button>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {[DocumentKind.Invoice, DocumentKind.Quotation].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKindFilter(k)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              kindFilter === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {k}s
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
        {docs.map((doc) => {
          const cust = customers.find((c) => c.id === doc.customerId);
          const total = calculateInvoiceTotal(doc);
          const paid = getInvoicePaidAmount(doc.id);
          const balance = getInvoiceBalance(doc);
          const st = getInvoiceComputedStatus(doc);

          return (
            <button
              key={doc.id}
              type="button"
              onClick={() => setPreviewInvoice(doc)}
              className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold font-mono text-slate-900">{doc.number}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-medium text-slate-700">{cust?.name}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Issued {formatDateIN(doc.issueDate)} · Due {formatDateIN(doc.dueDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-5 pl-12 sm:pl-0">
                <div className="sm:text-right">
                  <p className="text-sm font-bold font-mono tabular-nums text-slate-900">{formatINR(total)}</p>
                  {doc.kind === DocumentKind.Invoice && (
                    <p className="text-[11px] font-mono tabular-nums text-slate-500">
                      Paid {formatINR(paid)} · Bal {formatINR(balance)}
                    </p>
                  )}
                </div>
                <StatusText
                  label={st}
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
            </button>
          );
        })}
      </div>

      {/* Invoice / PDF Preview Modal */}
      <ModalSheet
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title={previewInvoice ? `${previewInvoice.kind} Preview · ${previewInvoice.number}` : ''}
        wide
        footer={
          previewInvoice && (
            <>
              <button
                type="button"
                onClick={() => notify('PDF download ready once backend document service is connected', 'info')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 rounded-xl hover:bg-slate-50"
              >
                <Printer className="w-3.5 h-3.5" /> PDF Preview
              </button>
              <button
                type="button"
                onClick={() => notify(`Shared ${previewInvoice.number} via simulated WhatsApp link`)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl"
              >
                <Share2 className="w-3.5 h-3.5" /> Share on WhatsApp
              </button>
            </>
          )
        }
      >
        {previewInvoice && (() => {
          const cust = customers.find((c) => c.id === previewInvoice.customerId);
          const subtotal = previewInvoice.items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
          const taxTotal = previewInvoice.items.reduce(
            (s, i) => s + i.qty * i.unitPrice * (i.taxPercent / 100),
            0
          );
          const grand = subtotal + taxTotal;
          const paid = getInvoicePaidAmount(previewInvoice.id);
          const balance = Math.max(0, grand - paid);

          return (
            <div className="border border-slate-200 rounded-xl p-5 space-y-5 bg-white text-xs">
              <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-base font-bold font-display text-brand-900">{company.name}</p>
                  <p className="text-slate-500 mt-0.5">{company.address}, {company.city}</p>
                  <p className="text-slate-500 font-mono mt-0.5">GSTIN: {company.gstNumber}</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-bold font-mono text-sm text-slate-900">{previewInvoice.number}</p>
                  <p className="text-slate-500 mt-0.5">Issue: {formatDateIN(previewInvoice.issueDate)}</p>
                  <p className="text-slate-500">Due: {formatDateIN(previewInvoice.dueDate)}</p>
                </div>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Bill To</p>
                <p className="font-semibold text-slate-900 mt-0.5">{cust?.name}</p>
                <p className="text-slate-600">{cust?.address}, {cust?.city}</p>
                <p className="text-slate-500 font-mono">{cust?.gstNumber || ''}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] text-slate-500">
                      <th className="py-2">Description</th>
                      <th className="py-2 text-right">Qty</th>
                      <th className="py-2 text-right">Rate</th>
                      <th className="py-2 text-right">GST</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {previewInvoice.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 font-sans text-slate-800">{item.description}</td>
                        <td className="py-2.5 text-right">{item.qty}</td>
                        <td className="py-2.5 text-right">{formatINR(item.unitPrice)}</td>
                        <td className="py-2.5 text-right">{item.taxPercent}%</td>
                        <td className="py-2.5 text-right font-semibold">
                          {formatINR(item.qty * item.unitPrice * (1 + item.taxPercent / 100))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-200 pt-3 flex flex-col items-end space-y-1 font-mono tabular-nums">
                <p className="text-slate-600">Subtotal: {formatINR(subtotal)}</p>
                <p className="text-slate-600">GST: {formatINR(taxTotal)}</p>
                <p className="text-sm font-bold text-slate-900">Grand Total: {formatINR(grand)}</p>
                {previewInvoice.kind === DocumentKind.Invoice && (
                  <>
                    <p className="text-emerald-700">Paid: {formatINR(paid)}</p>
                    <p className="text-amber-700 font-bold">Balance Due: {formatINR(balance)}</p>
                  </>
                )}
              </div>
              {previewInvoice.notes && (
                <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-3">{previewInvoice.notes}</p>
              )}
            </div>
          );
        })()}
      </ModalSheet>

      {/* Create Invoice / Quotation Modal */}
      <ModalSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={`Create ${formKind}`}
        wide
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <span className="text-xs font-mono tabular-nums font-bold text-slate-900">
              Total: {formatINR(draftTotal)}
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">
                Cancel
              </button>
              <button type="submit" form="inv-form" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl">
                Save {formKind}
              </button>
            </div>
          </div>
        }
      >
        <form id="inv-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Document Type">
              <select value={formKind} onChange={(e) => setFormKind(e.target.value as DocumentKind)} className={inputClass}>
                <option value={DocumentKind.Invoice}>Invoice</option>
                <option value={DocumentKind.Quotation}>Quotation</option>
              </select>
            </Field>
            <Field label="Customer" required>
              <select value={formCustomerId} onChange={(e) => setFormCustomerId(e.target.value)} className={inputClass}>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Due / Valid Until">
              <input type="date" value={formDueDate} onChange={(e) => setFormDueDate(e.target.value)} className={inputClass} />
            </Field>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Line Items</span>
              <button type="button" onClick={handleAddItem} className="text-xs font-semibold text-brand-700 hover:underline">
                + Add row
              </button>
            </div>
            {items.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  value={item.description}
                  onChange={(e) =>
                    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))
                  }
                  placeholder="Item description"
                  className={`${inputClass} col-span-12 sm:col-span-5`}
                />
                <input
                  type="number"
                  min={1}
                  value={item.qty}
                  onChange={(e) =>
                    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, qty: Number(e.target.value) || 0 } : it)))
                  }
                  placeholder="Qty"
                  className={`${inputClass} col-span-3 sm:col-span-2`}
                />
                <input
                  type="number"
                  min={0}
                  value={item.unitPrice}
                  onChange={(e) =>
                    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, unitPrice: Number(e.target.value) || 0 } : it)))
                  }
                  placeholder="Rate"
                  className={`${inputClass} col-span-5 sm:col-span-3`}
                />
                <select
                  value={item.taxPercent}
                  onChange={(e) =>
                    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, taxPercent: Number(e.target.value) } : it)))
                  }
                  className={`${inputClass} col-span-3 sm:col-span-1 px-1.5`}
                >
                  <option value={0}>0%</option>
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18%</option>
                </select>
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev)}
                  className="col-span-1 flex justify-center text-slate-400 hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <Field label="Terms / Notes">
            <input value={formNotes} onChange={(e) => setFormNotes(e.target.value)} className={inputClass} placeholder="Payment terms or dispatch remark" />
          </Field>
        </form>
      </ModalSheet>
    </div>
  );
};
