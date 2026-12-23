import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ChevronRight,
  Columns3,
  List,
  Phone,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  ConfirmDialog,
  EmptyState,
  Field,
  ModalSheet,
  StatusText,
  inputClass,
} from '../../common/components/UiPrimitives';
import { formatDateIN, formatINR, formatShortDate } from '../../core/utils/formatters';
import { Lead, LeadStage, Priority } from '../../models/types';
import { useCrm } from '../../store/CrmContext';

const STAGES: LeadStage[] = [
  LeadStage.New,
  LeadStage.Contacted,
  LeadStage.Qualified,
  LeadStage.Proposal,
  LeadStage.Negotiation,
  LeadStage.Won,
  LeadStage.Lost,
];

function stageTone(stage: LeadStage): 'neutral' | 'positive' | 'warning' | 'danger' | 'info' {
  if (stage === LeadStage.Won) return 'positive';
  if (stage === LeadStage.Lost) return 'danger';
  if (stage === LeadStage.Negotiation || stage === LeadStage.Proposal) return 'warning';
  if (stage === LeadStage.Qualified || stage === LeadStage.New) return 'info';
  return 'neutral';
}

export const LeadsScreen: React.FC = () => {
  const {
    leads,
    employees,
    addLead,
    updateLead,
    updateLeadStage,
    archiveLead,
    deleteLead,
    getEmployeeName,
    quickCreateIntent,
    clearQuickCreateIntent,
  } = useCrm();

  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'All' | LeadStage>('All');
  const [sortBy, setSortBy] = useState<'value' | 'date' | 'name'>('date');
  const [viewMode, setViewMode] = useState<'list' | 'pipeline'>('list');

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const [form, setForm] = useState({
    contactName: '',
    companyName: '',
    phone: '',
    email: '',
    source: 'WhatsApp Enquiry',
    productInterest: '',
    expectedValue: '',
    priority: Priority.Medium,
    assignedEmployeeId: employees[1]?.id || employees[0]?.id || '',
    nextFollowUpDate: '2026-12-24',
    notes: '',
    stage: LeadStage.New,
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (quickCreateIntent === 'lead') {
      openCreateForm();
      clearQuickCreateIntent();
    }
  }, [quickCreateIntent, clearQuickCreateIntent]);

  const openCreateForm = () => {
    setEditingLead(null);
    setForm({
      contactName: '',
      companyName: '',
      phone: '+91 ',
      email: '',
      source: 'WhatsApp Enquiry',
      productInterest: '',
      expectedValue: '',
      priority: Priority.Medium,
      assignedEmployeeId: employees[1]?.id || employees[0]?.id || '',
      nextFollowUpDate: '2026-12-24',
      notes: '',
      stage: LeadStage.New,
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (lead: Lead) => {
    setEditingLead(lead);
    setForm({
      contactName: lead.contactName,
      companyName: lead.companyName,
      phone: lead.phone,
      email: lead.email,
      source: lead.source,
      productInterest: lead.productInterest,
      expectedValue: String(lead.expectedValue),
      priority: lead.priority,
      assignedEmployeeId: lead.assignedEmployeeId,
      nextFollowUpDate: lead.nextFollowUpDate,
      notes: lead.notes,
      stage: lead.stage,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.contactName.trim() || !form.companyName.trim() || !form.phone.trim()) {
      setFormError('Contact name, company name, and mobile number are required.');
      return;
    }
    const payload = {
      contactName: form.contactName.trim(),
      companyName: form.companyName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      source: form.source,
      productInterest: form.productInterest.trim() || 'General business enquiry',
      expectedValue: Math.max(0, Number(form.expectedValue) || 0),
      priority: form.priority,
      assignedEmployeeId: form.assignedEmployeeId,
      nextFollowUpDate: form.nextFollowUpDate,
      notes: form.notes.trim(),
      stage: form.stage,
    };

    if (editingLead) {
      updateLead(editingLead.id, payload);
      setSelectedLead((prev) => (prev?.id === editingLead.id ? { ...prev, ...payload } : prev));
    } else {
      addLead(payload);
    }
    setFormOpen(false);
  };

  const visibleLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .filter((l) => !l.archived)
      .filter((l) => stageFilter === 'All' || l.stage === stageFilter)
      .filter(
        (l) =>
          !q ||
          l.contactName.toLowerCase().includes(q) ||
          l.companyName.toLowerCase().includes(q) ||
          l.phone.includes(q) ||
          l.source.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (sortBy === 'value') return b.expectedValue - a.expectedValue;
        if (sortBy === 'name') return a.companyName.localeCompare(b.companyName);
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [leads, query, stageFilter, sortBy]);

  const pipelineValue = useMemo(
    () =>
      leads
        .filter((l) => !l.archived && l.stage !== LeadStage.Lost)
        .reduce((sum, l) => sum + l.expectedValue, 0),
    [leads]
  );

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {visibleLeads.length} enquiries · Pipeline value {formatINR(pipelineValue)}
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight mt-0.5">
            Leads & Pipeline
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pipeline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                viewMode === 'pipeline' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" /> Pipeline
            </button>
          </div>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl transition-colors min-h-[40px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads by name, company, phone, or source"
            className={`${inputClass} pl-10`}
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'value' | 'date' | 'name')}
          className={`${inputClass} sm:w-44`}
          aria-label="Sort leads"
        >
          <option value="date">Newest first</option>
          <option value="value">Highest value</option>
          <option value="name">Company A–Z</option>
        </select>
      </div>

      {/* Stage Filter Tabs */}
      {viewMode === 'list' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {(['All', ...STAGES] as const).map((st) => {
            const count =
              st === 'All'
                ? leads.filter((l) => !l.archived).length
                : leads.filter((l) => !l.archived && l.stage === st).length;
            const active = stageFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-brand-800 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' ? (
        visibleLeads.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="w-5 h-5" />}
            title="No matching leads"
            description="Adjust your filters or add a new enquiry to start tracking pipeline value."
            actionLabel="Add Lead"
            onAction={openCreateForm}
          />
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {visibleLeads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => setSelectedLead(lead)}
                className="w-full text-left px-5 py-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-sm font-semibold text-slate-900">{lead.companyName}</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <StatusText label={lead.stage} tone={stageTone(lead.stage)} />
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 truncate">
                    {lead.contactName} · <span className="font-mono tabular-nums">{lead.phone}</span> · {lead.source}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    {lead.productInterest} · Next follow-up {formatShortDate(lead.nextFollowUpDate)} · {getEmployeeName(lead.assignedEmployeeId)}
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="sm:text-right">
                    <p className="text-sm font-bold font-mono tabular-nums text-slate-900">
                      {formatINR(lead.expectedValue)}
                    </p>
                    <p className="text-[11px] text-slate-500">{lead.priority} priority</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            ))}
          </div>
        )
      ) : (
        /* Pipeline Board */
        <div className="overflow-x-auto pb-3 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-3 min-w-max">
            {STAGES.map((stage) => {
              const stageLeads = leads.filter((l) => !l.archived && l.stage === stage);
              const total = stageLeads.reduce((s, l) => s + l.expectedValue, 0);
              return (
                <div
                  key={stage}
                  className="w-[260px] bg-slate-100/80 border border-slate-200/70 rounded-2xl p-3 flex flex-col gap-2.5"
                >
                  <div className="px-1 flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-900">{stage}</h3>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {stageLeads.length} · {formatINR(total)}
                    </span>
                  </div>
                  {stageLeads.length === 0 ? (
                    <div className="py-6 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl bg-white/50">
                      No leads in {stage}
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="bg-white border border-slate-200/80 rounded-xl p-3 space-y-2"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedLead(lead)}
                          className="text-left w-full"
                        >
                          <p className="text-xs font-semibold text-slate-900 truncate">{lead.companyName}</p>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">{lead.contactName}</p>
                          <p className="text-xs font-bold font-mono tabular-nums text-brand-800 mt-1.5">
                            {formatINR(lead.expectedValue)}
                          </p>
                        </button>
                        <select
                          value={lead.stage}
                          onChange={(e) => updateLeadStage(lead.id, e.target.value as LeadStage)}
                          aria-label={`Move ${lead.companyName} stage`}
                          className="w-full px-2 py-1 text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-600"
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>
                              Stage: {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lead Details Drawer */}
      <ModalSheet
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead?.companyName ?? ''}
        subtitle={selectedLead ? `${selectedLead.contactName} · ${selectedLead.source}` : undefined}
        footer={
          selectedLead && (
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    archiveLead(selectedLead.id);
                    setSelectedLead(null);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
                >
                  <Archive className="w-3.5 h-3.5" /> Archive
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedLead)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-xl"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  const target = selectedLead;
                  setSelectedLead(null);
                  openEditForm(target);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl"
              >
                Edit Lead
              </button>
            </div>
          )
        }
      >
        {selectedLead && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3.5">
              <div>
                <p className="text-[11px] text-slate-500">Expected Deal Value</p>
                <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {formatINR(selectedLead.expectedValue)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Next Follow-up</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {formatDateIN(selectedLead.nextFollowUpDate)}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Pipeline Stage</label>
              <div className="flex flex-wrap gap-1.5">
                {STAGES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      updateLeadStage(selectedLead.id, st);
                      setSelectedLead({ ...selectedLead, stage: st });
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedLead.stage === st
                        ? 'bg-brand-800 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 text-xs border-t border-slate-100 pt-4">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Phone</span>
                <a href={`tel:${selectedLead.phone}`} className="font-mono text-brand-700 inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {selectedLead.phone}
                </a>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Email</span>
                <span className="text-slate-800">{selectedLead.email || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Product / Service</span>
                <span className="text-slate-800 text-right">{selectedLead.productInterest}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Assigned To</span>
                <span className="text-slate-800">{getEmployeeName(selectedLead.assignedEmployeeId)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Priority</span>
                <span className="text-slate-800 font-medium">{selectedLead.priority}</span>
              </div>
            </div>

            {selectedLead.notes && (
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-700 mb-1">Notes</p>
                <p className="text-xs text-slate-600 leading-relaxed">{selectedLead.notes}</p>
              </div>
            )}

            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-700 mb-2">Activity History</p>
              <div className="space-y-2">
                {selectedLead.activities.map((a) => (
                  <div key={a.id} className="text-xs">
                    <p className="text-slate-800">{a.note}</p>
                    <p className="text-[11px] text-slate-400">
                      {a.author} · {formatDateIN(a.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ModalSheet>

      {/* Add / Edit Lead Form */}
      <ModalSheet
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingLead ? 'Edit Lead' : 'Add New Lead'}
        subtitle="Capture enquiry details for your sales pipeline"
        wide
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="lead-form"
              className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl"
            >
              {editingLead ? 'Save Changes' : 'Create Lead'}
            </button>
          </>
        }
      >
        <form id="lead-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {formError && (
            <p className="sm:col-span-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}
          <Field label="Contact Name" required>
            <input
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              className={inputClass}
              placeholder="e.g. Nitin Deshmukh"
            />
          </Field>
          <Field label="Company Name" required>
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className={inputClass}
              placeholder="e.g. Sahyadri Agro Supply"
            />
          </Field>
          <Field label="Mobile Number" required>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
              placeholder="+91 98480 00000"
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
              placeholder="name@company.in"
            />
          </Field>
          <Field label="Lead Source">
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              className={inputClass}
            >
              <option>WhatsApp Enquiry</option>
              <option>Website Form</option>
              <option>Referral</option>
              <option>Trade Expo</option>
              <option>Google Ads</option>
              <option>Cold Outreach</option>
            </select>
          </Field>
          <Field label="Expected Deal Value (₹)">
            <input
              type="number"
              min={0}
              value={form.expectedValue}
              onChange={(e) => setForm({ ...form, expectedValue: e.target.value })}
              className={inputClass}
              placeholder="150000"
            />
          </Field>
          <Field label="Interested Product / Service">
            <input
              value={form.productInterest}
              onChange={(e) => setForm({ ...form, productInterest: e.target.value })}
              className={inputClass}
              placeholder="Wholesale enquiry, AMC, etc."
            />
          </Field>
          <Field label="Stage">
            <select
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as LeadStage })}
              className={inputClass}
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </Field>
          <Field label="Priority">
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
              className={inputClass}
            >
              {Object.values(Priority).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </Field>
          <Field label="Assigned Employee">
            <select
              value={form.assignedEmployeeId}
              onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })}
              className={inputClass}
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Next Follow-up Date">
            <input
              type="date"
              value={form.nextFollowUpDate}
              onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })}
              className={inputClass}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes">
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className={inputClass}
                placeholder="Requirements, MOQ details, or timing..."
              />
            </Field>
          </div>
        </form>
      </ModalSheet>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete lead?"
        description={`This will permanently remove "${deleteTarget?.companyName}" from the active pipeline.`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteLead(deleteTarget.id);
            setDeleteTarget(null);
            setSelectedLead(null);
          }
        }}
      />
    </div>
  );
};
