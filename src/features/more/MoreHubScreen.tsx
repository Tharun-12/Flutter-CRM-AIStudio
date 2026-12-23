import React from 'react';
import {
  BarChart3,
  CalendarClock,
  CheckSquare,
  ChevronRight,
  CreditCard,
  FileText,
  Settings,
  UserCog,
} from 'lucide-react';
import { formatINRCompact } from '../../core/utils/formatters';
import { MoreSection, TaskStatus } from '../../models/types';
import { useCrm } from '../../store/CrmContext';

export const MoreHubScreen: React.FC = () => {
  const { openMoreSection, metrics, tasks, invoices, employees } = useCrm();

  const openTasks = tasks.filter((t) => t.status !== TaskStatus.Done).length;

  const modules: {
    id: MoreSection;
    title: string;
    desc: string;
    meta: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'payments',
      title: 'Payments',
      desc: 'Track receivables, record partial or full settlements, send reminders',
      meta: `${formatINRCompact(metrics.totalOutstanding)} outstanding`,
      icon: CreditCard,
    },
    {
      id: 'followups',
      title: 'Follow-ups',
      desc: 'Today, upcoming, overdue, and completed customer follow-ups',
      meta: `${metrics.pendingFollowUps} pending`,
      icon: CalendarClock,
    },
    {
      id: 'tasks',
      title: 'Tasks',
      desc: 'Assign operational tasks, due dates, and completion status',
      meta: `${openTasks} open`,
      icon: CheckSquare,
    },
    {
      id: 'invoices',
      title: 'Invoices & Quotations',
      desc: 'Create tax invoices, quotations, previews, and share documents',
      meta: `${invoices.length} documents`,
      icon: FileText,
    },
    {
      id: 'reports',
      title: 'Reports & Analytics',
      desc: 'Sales, lead conversion, employee performance, and receivables',
      meta: '6-month view',
      icon: BarChart3,
    },
    {
      id: 'employees',
      title: 'Employees',
      desc: 'Directory, department assignments, CRM roles, and performance',
      meta: `${employees.length} members`,
      icon: UserCog,
    },
    {
      id: 'settings',
      title: 'Settings',
      desc: 'Company profile, WhatsApp API setup, notifications, roles, logout',
      meta: 'Workspace config',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-5 pb-8">
      <div>
        <p className="text-xs text-slate-500">Additional CRM workspace modules</p>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight mt-0.5">
          More Modules
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => openMoreSection(mod.id)}
              className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 hover:border-brand-300 hover:bg-slate-50/50 transition-colors flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-800 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 truncate">{mod.title}</h2>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">{mod.meta}</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{mod.desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
