import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  MessageCircle,
  Plus,
  UserPlus,
  Users,
} from 'lucide-react';
import { ConversionTrendChart, SalesPerformanceChart } from '../../common/components/Charts';
import { Avatar, StatusText } from '../../common/components/UiPrimitives';
import { formatINR, formatINRCompact, formatShortDate, isOverdueDate, isTodayDate } from '../../core/utils/formatters';
import { FollowUpStatus, TaskStatus } from '../../models/types';
import { MONTHLY_SALES_SERIES } from '../../repositories/mockData';
import { useCrm } from '../../store/CrmContext';

export const DashboardScreen: React.FC = () => {
  const {
    currentUser,
    metrics,
    followUps,
    tasks,
    customers,
    leads,
    activities,
    completeFollowUp,
    updateTaskStatus,
    triggerQuickAction,
    openMoreSection,
    setActiveTab,
    setSelectedCustomerId,
    getCustomerOutstanding,
    getEmployeeName,
  } = useCrm();

  const todayFollowUps = followUps.filter(
    (f) => f.status === FollowUpStatus.Pending && (isTodayDate(f.dueDate) || isOverdueDate(f.dueDate))
  );
  const upcomingTasks = tasks.filter((t) => t.status !== TaskStatus.Done).slice(0, 4);
  const recentCustomers = customers.slice(0, 4);

  const kpis = [
    {
      label: 'Monthly Revenue',
      value: formatINRCompact(metrics.monthlyRevenue),
      sub: 'December billed total',
      action: () => openMoreSection('reports'),
    },
    {
      label: 'Payments Collected',
      value: formatINRCompact(metrics.paymentsCollected),
      sub: 'Logged receipts',
      tone: 'positive' as const,
      action: () => openMoreSection('payments'),
    },
    {
      label: 'Outstanding Balance',
      value: formatINRCompact(metrics.totalOutstanding),
      sub: 'Pending receivables',
      tone: metrics.totalOutstanding > 0 ? ('warning' as const) : ('positive' as const),
      action: () => openMoreSection('payments'),
    },
    {
      label: 'Active Leads',
      value: String(metrics.activeLeads),
      sub: `${metrics.newEnquiries} new · ${metrics.convertedLeads} won`,
      action: () => setActiveTab('leads'),
    },
    {
      label: 'Total Customers',
      value: String(metrics.totalCustomers),
      sub: 'Active business accounts',
      action: () => setActiveTab('customers'),
    },
    {
      label: 'Pending Follow-ups',
      value: String(metrics.pendingFollowUps),
      sub: `${todayFollowUps.length} due or overdue`,
      action: () => openMoreSection('followups'),
    },
  ];

  const quickActions = [
    { label: 'Add Lead', icon: Plus, onClick: () => triggerQuickAction('lead'), primary: true },
    { label: 'Add Customer', icon: UserPlus, onClick: () => triggerQuickAction('customer') },
    { label: 'Create Invoice', icon: FileText, onClick: () => triggerQuickAction('invoice') },
    { label: 'Record Payment', icon: CreditCard, onClick: () => triggerQuickAction('payment') },
    { label: 'Schedule Follow-up', icon: CalendarClock, onClick: () => triggerQuickAction('followup') },
    { label: 'Open WhatsApp Inbox', icon: MessageCircle, onClick: () => triggerQuickAction('inbox'), whatsapp: true },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            22 Dec 2026 · {currentUser.role} · {currentUser.department}
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight mt-0.5">
            Good morning, {currentUser.name.split(' ')[0]}
          </h1>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={qa.onClick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[40px] ${
                  qa.primary
                    ? 'bg-brand-800 text-white hover:bg-brand-900'
                    : qa.whatsapp
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {qa.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.action}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 hover:border-brand-200 hover:bg-slate-50/40 transition-colors"
          >
            <p className="text-xs text-slate-500 truncate">{kpi.label}</p>
            <p
              className={`text-xl sm:text-2xl font-bold font-display tabular-nums tracking-tight mt-1.5 ${
                kpi.tone === 'positive'
                  ? 'text-emerald-700'
                  : kpi.tone === 'warning'
                    ? 'text-amber-700'
                    : 'text-slate-900'
              }`}
            >
              {kpi.value}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 truncate">{kpi.sub}</p>
          </button>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 font-display">Sales Performance</h2>
              <p className="text-xs text-slate-500">Monthly invoiced sales vs collections</p>
            </div>
            <button
              type="button"
              onClick={() => openMoreSection('reports')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900 whitespace-nowrap"
            >
              Full report <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <SalesPerformanceChart data={MONTHLY_SALES_SERIES} />
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 font-display">Lead Conversion Rate</h2>
                <p className="text-xs text-slate-500">Won deals as a share of enquiries</p>
              </div>
              <span className="text-lg font-bold font-mono tabular-nums text-brand-800">33%</span>
            </div>
            <ConversionTrendChart data={MONTHLY_SALES_SERIES} />
          </div>
          <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{leads.length} total pipeline enquiries</span>
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className="font-semibold text-brand-700 hover:text-brand-900"
            >
              Open pipeline
            </button>
          </div>
        </div>
      </div>

      {/* Follow-ups, Tasks & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Today's Follow-ups */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 font-display">Today's Follow-ups</h2>
              <p className="text-xs text-slate-500">{todayFollowUps.length} action items need attention</p>
            </div>
            <button
              type="button"
              onClick={() => openMoreSection('followups')}
              className="text-xs font-semibold text-brand-700 hover:text-brand-900"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {todayFollowUps.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">All follow-ups for today are cleared.</p>
            ) : (
              todayFollowUps.slice(0, 4).map((fu) => {
                const overdue = isOverdueDate(fu.dueDate);
                return (
                  <div key={fu.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{fu.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{fu.description}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
                        <StatusText
                          label={overdue ? `Overdue · ${formatShortDate(fu.dueDate)}` : `Today · ${fu.dueTime}`}
                          tone={overdue ? 'danger' : 'info'}
                        />
                        <span aria-hidden="true">·</span>
                        <span>{getEmployeeName(fu.assignedEmployeeId)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => completeFollowUp(fu.id)}
                      title="Mark completed"
                      className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 font-display">Upcoming Tasks</h2>
              <p className="text-xs text-slate-500">Team operational checklist</p>
            </div>
            <button
              type="button"
              onClick={() => openMoreSection('tasks')}
              className="text-xs font-semibold text-brand-700 hover:text-brand-900"
            >
              Manage
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingTasks.map((task) => (
              <div key={task.id} className="px-5 py-3.5 flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => updateTaskStatus(task.id, TaskStatus.Done)}
                  aria-label={`Complete ${task.title}`}
                  className="mt-0.5 w-5 h-5 rounded-md border border-slate-300 flex items-center justify-center text-transparent hover:border-emerald-600 hover:text-emerald-600 transition-colors shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 leading-snug">{task.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {formatShortDate(task.dueDate)} · {task.priority} · {getEmployeeName(task.assignedEmployeeId)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900 font-display">Recent Activity</h2>
            <p className="text-xs text-slate-500">Latest workspace events</p>
          </div>
          <div className="divide-y divide-slate-100">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="px-5 py-3">
                <p className="text-xs font-semibold text-slate-900">{act.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{act.detail}</p>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">{act.timestamp}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Customers */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 font-display">Recent Customers</h2>
            <p className="text-xs text-slate-500">Accounts with live outstanding calculation</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('customers')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
          >
            <Users className="w-3.5 h-3.5" /> View directory
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500 bg-slate-50/50">
                <th className="py-2.5 px-5">Customer</th>
                <th className="py-2.5 px-4 hidden sm:table-cell">Contact</th>
                <th className="py-2.5 px-4 hidden md:table-cell">Assigned To</th>
                <th className="py-2.5 px-5 text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentCustomers.map((cust) => {
                const due = getCustomerOutstanding(cust.id);
                return (
                  <tr
                    key={cust.id}
                    onClick={() => {
                      setSelectedCustomerId(cust.id);
                      setActiveTab('customers');
                    }}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={cust.name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 truncate">{cust.name}</p>
                          <p className="text-xs text-slate-500 truncate">{cust.city} · {cust.segment}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell">
                      <p className="text-xs text-slate-800">{cust.contactPerson}</p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">{cust.phone}</p>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-xs text-slate-600">
                      {getEmployeeName(cust.assignedEmployeeId)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums text-xs font-semibold">
                      <span className={due > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                        {due > 0 ? formatINR(due) : 'Settled'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
