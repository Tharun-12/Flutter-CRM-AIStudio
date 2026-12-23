import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle, Plus } from 'lucide-react';
import { Field, ModalSheet, StatusText, inputClass } from '../../common/components/UiPrimitives';
import { formatDateIN, todayISO } from '../../core/utils/formatters';
import { Priority, TaskStatus } from '../../models/types';
import { useCrm } from '../../store/CrmContext';

export const TasksScreen: React.FC = () => {
  const { tasks, employees, customers, addTask, updateTaskStatus, getEmployeeName, openMoreSection } = useCrm();
  const [filter, setFilter] = useState<'All' | TaskStatus>('All');
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedEmployeeId: employees[1]?.id || employees[0]?.id || '',
    dueDate: todayISO(),
    priority: Priority.Medium,
    relatedCustomerId: '',
  });

  const filtered = useMemo(
    () => tasks.filter((t) => filter === 'All' || t.status === filter),
    [tasks, filter]
  );

  const doneCount = tasks.filter((t) => t.status === TaskStatus.Done).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addTask({
      title: form.title.trim(),
      description: form.description.trim(),
      assignedEmployeeId: form.assignedEmployeeId,
      dueDate: form.dueDate,
      priority: form.priority,
      status: TaskStatus.Todo,
      relatedCustomerId: form.relatedCustomerId || undefined,
    });
    setForm({ ...form, title: '', description: '' });
    setOpen(false);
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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight">Tasks</h1>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl w-fit min-h-[40px]"
        >
          <Plus className="w-4 h-4" /> Create Task
        </button>
      </div>

      {/* Completion Summary */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-2">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium text-slate-700">Team Completion Progress</span>
          <span className="font-mono tabular-nums font-semibold text-slate-900">
            {doneCount} of {tasks.length} done ({pct}%)
          </span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-600 rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit overflow-x-auto">
        {(['All', ...Object.values(TaskStatus)] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
              filter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
        {filtered.map((task) => {
          const isDone = task.status === TaskStatus.Done;
          const cust = customers.find((c) => c.id === task.relatedCustomerId);
          return (
            <div key={task.id} className="px-5 py-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => updateTaskStatus(task.id, isDone ? TaskStatus.Todo : TaskStatus.Done)}
                  aria-label={`Toggle ${task.title}`}
                  className="mt-0.5 text-slate-400 hover:text-emerald-700 shrink-0"
                >
                  {isDone ? <CheckCircle2 className="w-5 h-5 text-emerald-700" /> : <Circle className="w-5 h-5" />}
                </button>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.title}
                  </p>
                  {task.description && <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>}
                  <p className="text-[11px] text-slate-500 mt-1">
                    {getEmployeeName(task.assignedEmployeeId)} · Due {formatDateIN(task.dueDate)}
                    {cust ? ` · ${cust.name}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StatusText
                  label={task.priority}
                  tone={task.priority === Priority.High ? 'danger' : task.priority === Priority.Medium ? 'warning' : 'neutral'}
                />
                <select
                  value={task.status}
                  onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                  aria-label={`Status for ${task.title}`}
                  className="px-2 py-1 text-[11px] bg-slate-50 border border-slate-200 rounded-lg text-slate-700 hidden sm:block"
                >
                  {Object.values(TaskStatus).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      <ModalSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Create Task"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">Cancel</button>
            <button type="submit" form="task-form" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl">Save Task</button>
          </>
        }
      >
        <form id="task-form" onSubmit={handleAdd} className="space-y-3.5">
          <Field label="Task Title" required>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. Confirm GST split for GreenTech" />
          </Field>
          <Field label="Description">
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Assigned Employee">
              <select value={form.assignedEmployeeId} onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })} className={inputClass}>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </Field>
            <Field label="Due Date">
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })} className={inputClass}>
                {Object.values(Priority).map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Related Customer">
              <select value={form.relatedCustomerId} onChange={(e) => setForm({ ...form, relatedCustomerId: e.target.value })} className={inputClass}>
                <option value="">None</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
};
