import React, { useState } from 'react';
import { ArrowLeft, Plus, Shield } from 'lucide-react';
import { Avatar, Field, ModalSheet, StatusText, inputClass } from '../../common/components/UiPrimitives';
import { formatDateIN, formatINRCompact, todayISO } from '../../core/utils/formatters';
import { Employee, UserRole } from '../../models/types';
import { useCrm } from '../../store/CrmContext';

export const EmployeesScreen: React.FC = () => {
  const { employees, currentUser, addEmployee, updateEmployee, openMoreSection } = useCrm();
  const [selected, setSelected] = useState<Employee | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);

  const canManageTeam =
    currentUser.role === UserRole.SuperAdmin ||
    currentUser.role === UserRole.CompanyAdmin ||
    currentUser.role === UserRole.Manager;

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '+91 ',
    department: 'Sales',
    designation: 'Sales Executive',
    role: UserRole.SalesExecutive,
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      email: '',
      phone: '+91 ',
      department: 'Sales',
      designation: 'Sales Executive',
      role: UserRole.SalesExecutive,
    });
    setFormOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    setForm({
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      department: emp.department,
      designation: emp.designation,
      role: emp.role,
    });
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    if (editing) {
      updateEmployee(editing.id, form);
      setSelected((prev) => (prev?.id === editing.id ? { ...prev, ...form } : prev));
    } else {
      addEmployee({ ...form, active: true, joinedDate: todayISO() });
    }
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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight">Employees</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Active view role: {currentUser.role} · {employees.length} team members
          </p>
        </div>
        {canManageTeam ? (
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl w-fit min-h-[40px]"
          >
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Shield className="w-3.5 h-3.5" /> Read-only view for {currentUser.role}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {employees.map((emp) => (
          <button
            key={emp.id}
            type="button"
            onClick={() => setSelected(emp)}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 hover:border-brand-300 transition-colors flex items-start gap-3.5"
          >
            <Avatar name={emp.name} src={emp.avatarUrl} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900 truncate">{emp.name}</p>
                <StatusText label={emp.role} tone="info" />
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{emp.designation} · {emp.department}</p>
              <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-2">
                {emp.dealsClosed} won · {formatINRCompact(emp.revenueGenerated)} · {emp.followUpsCompleted} follow-ups
              </p>
            </div>
          </button>
        ))}
      </div>

      <ModalSheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        subtitle={selected ? `${selected.designation} · ${selected.department}` : undefined}
        footer={
          selected &&
          canManageTeam && (
            <button
              type="button"
              onClick={() => {
                const target = selected;
                setSelected(null);
                openEdit(target);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl"
            >
              Edit Employee
            </button>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 bg-slate-50 rounded-xl p-3 text-center">
              <div>
                <p className="text-base font-bold font-mono tabular-nums text-slate-900">{selected.dealsClosed}</p>
                <p className="text-[11px] text-slate-500">Deals Won</p>
              </div>
              <div>
                <p className="text-base font-bold font-mono tabular-nums text-brand-800">
                  {formatINRCompact(selected.revenueGenerated)}
                </p>
                <p className="text-[11px] text-slate-500">Revenue</p>
              </div>
              <div>
                <p className="text-base font-bold font-mono tabular-nums text-emerald-700">{selected.followUpsCompleted}</p>
                <p className="text-[11px] text-slate-500">Follow-ups</p>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">CRM Role</span>
                <span className="font-semibold text-slate-900">{selected.role}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Email</span>
                <span className="text-slate-800">{selected.email}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Phone</span>
                <span className="font-mono text-slate-800">{selected.phone}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">Joined</span>
                <span className="text-slate-800">{formatDateIN(selected.joinedDate)}</span>
              </div>
            </div>
          </div>
        )}
      </ModalSheet>

      <ModalSheet
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Employee' : 'Add Employee'}
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl">Cancel</button>
            <button type="submit" form="emp-form" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 rounded-xl">Save</button>
          </>
        }
      >
        <form id="emp-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Field label="Full Name" required>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Email" required>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Phone">
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Department">
            <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}>
              <option>Executive</option>
              <option>Sales</option>
              <option>Support</option>
              <option>Accounts</option>
              <option>Operations</option>
            </select>
          </Field>
          <Field label="Designation">
            <input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className={inputClass} />
          </Field>
          <Field label="CRM Role">
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })} className={inputClass}>
              {Object.values(UserRole).map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </Field>
        </form>
      </ModalSheet>
    </div>
  );
};
