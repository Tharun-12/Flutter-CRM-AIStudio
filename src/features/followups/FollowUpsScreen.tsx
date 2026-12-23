import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarClock, CheckCircle2, Clock, Plus } from 'lucide-react';
import { EmptyState, Field, ModalSheet, StatusText, inputClass } from '../../common/components/UiPrimitives';
import { formatDateIN, isOverdueDate, isTodayDate } from '../../core/utils/formatters';
import { FollowUp, FollowUpStatus, Priority } from '../../models/types';
import { useCrm } from '../../store/CrmContext';

type FollowUpFilter = 'today' | 'upcoming' | 'overdue' | 'completed';

export const FollowUpsScreen: React.FC = () => {
  const {
    followUps,
    customers,
    leads,
    employees,
    addFollowUp,
    completeFollowUp,
    rescheduleFollowUp,
    getEmployeeName,
    openMoreSection,
    quickCreateIntent,
    clearQuickCreateIntent,
  } = useCrm();

  const [tab, setTab] = useState<FollowUpFilter>('today');
  const [formOpen, setFormOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<FollowUp | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-24');
  const [rescheduleTime, setRescheduleTime] = useState('11:00 AM');

  const [form, setForm] = useState({
    entityType: 'customer' as 'customer' | 'lead',
    entityId: customers[0]?.id || '',
    title: '',
    description: '',
    dueDate: '2026-12-22',
    dueTime: '03:00 PM',
    priority: Priority.Medium,
    assignedEmployeeId: employees[1]?.id || employees[0]?.id || '',
    reminder: '15 mins before',
  });

  useEffect(() => {
    if (quickCreateIntent === 'followup') {
      setFormOpen(true);
      clearQuickCreateIntent();
    }
  }, [quickCreateIntent, clearQuickCreateIntent]);

  const counts = useMemo(() => {
    const today = followUps.filter((f) => f.status === FollowUpStatus.Pending && isTodayDate(f.dueDate)).length;
    const upcoming = followUps.filter(
      (f) => f.status === FollowUpStatus.Pending && !isTodayDate(f.dueDate) && !isOverdueDate(f.dueDate)
    ).length;
    const overdue = followUps.filter((f) => f.status === FollowUpStatus.Pending && isOverdueDate(f.dueDate)).length;
    const completed = followUps.filter((f) => f.status === FollowUpStatus.Completed).length;
    return { today, upcoming, overdue, completed };
  }, [followUps]);

  const list = useMemo(() => {
    return followUps.filter((f) => {
      if (tab === 'completed') return f.status === FollowUpStatus.Completed;
      if (f.status !== FollowUpStatus.Pending) return false;
      if (tab === 'today') return isTodayDate(f.dueDate);
      if (tab === 'overdue') return isOverdueDate(f.dueDate);
      return !isTodayDate(f.dueDate) && !isOverdueDate(f.dueDate);
    });
  }, [followUps, tab]);

  const getEntityName = (fu: FollowUp) => {
    if (fu.entityType === 'customer') return customers.find((c) => c.id === fu.entityId)?.name ?? 'Customer';
    return leads.find((l) => l.id === fu.entityId)?.companyName ?? 'Lead';
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addFollowUp({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      status: FollowUpStatus.Pending,
    });
    setForm({ ...form, title: '', description: '' });
    setFormOpen(false);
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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight">Follow-ups</h1>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl w-fit min-h-[40px]"
        >
          <Plus className="w-4 h-4" /> Schedule Follow-up
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            { id: 'today', label: "Today's", value: counts.today, tone: 'info' },
            { id: 'upcoming', label: 'Upcoming', value: counts.upcoming, tone: 'neutral' },
            { id: 'overdue', label: 'Overdue', value: counts.overdue, tone: 'danger' },
            { id: 'completed', label: 'Completed', value: counts.completed, tone: 'positive' },
          ] as const
        ).map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setTab(card.id)}
            className={`text-left p-4 rounded-2xl border transition-colors ${
              tab === card.id ? 'bg-brand-50/60 border-brand-300' : 'bg-white border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            <p className="text-xs text-slate-500">{card.label}</p>
            <p
              className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                card.tone === 'danger' && card.value > 0
                  ? 'text-red-700'
                  : card.tone === 'positive'
                    ? 'text-emerald-700'
                    : 'text-slate-900'
              }`}
            >
              {card.value}
            </p>
          </button>
        ))}
      </div>

      {/* List */}
      {list.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="w-5 h-5" />}
          title={`No ${tab} follow-ups`}
          description="Schedule a call or WhatsApp check-in to keep leads and payments moving."
          actionLabel="Schedule Follow-up"
          onAction={() => setFormOpen(true)}
        />
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {list.map((fu) => (
            <div key={fu.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <p className="text-sm font-semibold text-slate-900">{fu.title}</p>
                  <span className="text-slate-300">·</span>
                  <StatusText
                    label={fu.priority}
                    tone={fu.priority === Priority.High ? 'danger' : fu.priority === Priority.Medium ? 'warning' : 'neutral'}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{fu.description || getEntityName(fu)}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {getEntityName(fu)} · {formatDateIN(fu.dueDate)} at {fu.dueTime} · {getEmployeeName(fu.assignedEmployeeId)} · Reminder {fu.reminder}
                </p>
              </div>
              {fu.status === FollowUpStatus.Pending && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleTarget(fu);
                      setRescheduleDate(fu.dueDate);
                      setRescheduleTime(fu.dueTime);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
                  >
                    <Clock className="w-3.5 h-3.5" /> Reschedule
                  </button>
                  <button
                    type="button"
                    onClick={() => completeFollowUp(fu.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Done
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <ModalSheet
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Schedule Follow-up"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">Cancel</button>
            <button type="submit" form="fu-form" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl">Save Follow-up</button>
          </>
        }
      >
        <form id="fu-form" onSubmit={handleCreate} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Link Type">
              <select
                value={form.entityType}
                onChange={(e) => {
                  const type = e.target.value as 'customer' | 'lead';
                  setForm({
                    ...form,
                    entityType: type,
                    entityId: type === 'customer' ? customers[0]?.id || '' : leads[0]?.id || '',
                  });
                }}
                className={inputClass}
              >
                <option value="customer">Customer</option>
                <option value="lead">Lead</option>
              </select>
            </Field>
            <Field label={form.entityType === 'customer' ? 'Select Customer' : 'Select Lead'}>
              <select
                value={form.entityId}
                onChange={(e) => setForm({ ...form, entityId: e.target.value })}
                className={inputClass}
              >
                {form.entityType === 'customer'
                  ? customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
                  : leads.map((l) => <option key={l.id} value={l.id}>{l.companyName}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Title" required>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. Confirm PO delivery window" />
          </Field>
          <Field label="Description">
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Time">
              <input value={form.dueTime} onChange={(e) => setForm({ ...form, dueTime: e.target.value })} className={inputClass} placeholder="03:00 PM" />
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })} className={inputClass}>
                {Object.values(Priority).map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Reminder">
              <select value={form.reminder} onChange={(e) => setForm({ ...form, reminder: e.target.value })} className={inputClass}>
                <option>15 mins before</option>
                <option>30 mins before</option>
                <option>1 hour before</option>
                <option>1 day before</option>
              </select>
            </Field>
          </div>
          <Field label="Assigned Employee">
            <select value={form.assignedEmployeeId} onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })} className={inputClass}>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </Field>
        </form>
      </ModalSheet>

      {/* Reschedule Modal */}
      <ModalSheet
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Follow-up"
        footer={
          <>
            <button type="button" onClick={() => setRescheduleTarget(null)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">Cancel</button>
            <button
              type="button"
              onClick={() => {
                if (rescheduleTarget) {
                  rescheduleFollowUp(rescheduleTarget.id, rescheduleDate, rescheduleTime);
                  setRescheduleTarget(null);
                }
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl"
            >
              Update Schedule
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="New Date">
            <input type="date" value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} className={inputClass} />
          </Field>
          <Field label="New Time">
            <input value={rescheduleTime} onChange={(e) => setRescheduleTime(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </ModalSheet>
    </div>
  );
};
