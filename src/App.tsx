import React from 'react';
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  CreditCard,
  FileText,
  LayoutDashboard,
  MessageCircle,
  MoreHorizontal,
  Settings,
  TrendingUp,
  UserCog,
  Users,
} from 'lucide-react';
import { Avatar } from './common/components/UiPrimitives';
import { APP_CONFIG } from './core/constants/appConfig';
import { AuthFlow } from './features/auth/AuthFlow';
import { CustomersScreen } from './features/customers/CustomersScreen';
import { DashboardScreen } from './features/dashboard/DashboardScreen';
import { EmployeesScreen } from './features/employees/EmployeesScreen';
import { FollowUpsScreen } from './features/followups/FollowUpsScreen';
import { InvoicesScreen } from './features/invoices/InvoicesScreen';
import { LeadsScreen } from './features/leads/LeadsScreen';
import { MoreHubScreen } from './features/more/MoreHubScreen';
import { PaymentsScreen } from './features/payments/PaymentsScreen';
import { ReportsScreen } from './features/reports/ReportsScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { TasksScreen } from './features/tasks/TasksScreen';
import { InboxScreen } from './features/whatsapp/InboxScreen';
import { AppTab, MoreSection } from './models/types';
import { CrmProvider, useCrm } from './store/CrmContext';

const CrmShell: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    moreSection,
    openMoreSection,
    showAuthFlow,
    currentUser,
    company,
    unreadInboxCount,
    toast,
  } = useCrm();

  if (showAuthFlow) {
    return <AuthFlow />;
  }

  const primaryTabs: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'leads', label: 'Leads', icon: TrendingUp },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'inbox', label: 'Inbox', icon: MessageCircle, badge: unreadInboxCount },
    { id: 'more', label: 'More', icon: MoreHorizontal },
  ];

  const secondaryNav: {
    id: MoreSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'followups', label: 'Follow-ups', icon: CalendarClock },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'employees', label: 'Employees', icon: UserCog },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderMain = () => {
    if (activeTab === 'dashboard') return <DashboardScreen />;
    if (activeTab === 'leads') return <LeadsScreen />;
    if (activeTab === 'customers') return <CustomersScreen />;
    if (activeTab === 'inbox') return <InboxScreen />;
    switch (moreSection) {
      case 'followups':
        return <FollowUpsScreen />;
      case 'payments':
        return <PaymentsScreen />;
      case 'invoices':
        return <InvoicesScreen />;
      case 'tasks':
        return <TasksScreen />;
      case 'employees':
        return <EmployeesScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <MoreHubScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="h-16 px-5 border-b border-slate-100 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-800 text-white flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
            {APP_CONFIG.appName}
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-1">
            {primaryTabs.slice(0, 4).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-50 text-brand-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-800' : 'text-slate-400'}`} />
                    {tab.label}
                  </span>
                  {tab.badge && tab.badge > 0 ? (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-700 text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-100">
            <p className="px-3 pb-1 text-[11px] font-medium text-slate-400">Operations</p>
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === 'more' && moreSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openMoreSection(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-50 text-brand-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-brand-800' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        <button
          type="button"
          onClick={() => openMoreSection('settings')}
          className="p-3.5 border-t border-slate-100 flex items-center gap-3 text-left hover:bg-slate-50 transition-colors"
        >
          <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">{currentUser.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{currentUser.role}</p>
          </div>
        </button>
      </aside>

      {/* Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Compact Top Bar (Mobile & Desktop) */}
        <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden w-7 h-7 rounded-lg bg-brand-800 text-white flex items-center justify-center shrink-0">
              <MessageCircle className="w-3.5 h-3.5" />
            </div>
            <span className="font-display font-bold text-sm text-slate-900 truncate lg:hidden">
              {APP_CONFIG.appName}
            </span>
            <span className="hidden lg:inline text-xs font-medium text-slate-500 truncate">
              {company.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => openMoreSection('settings')}
            className="flex items-center gap-2.5 shrink-0 hover:opacity-80 transition-opacity"
            aria-label="Account settings"
          >
            <span className="hidden sm:inline text-xs font-medium text-slate-700">{currentUser.name}</span>
            <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="sm" />
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-8">
          {renderMain()}
        </main>
      </div>

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 grid grid-cols-5 pb-safe"
      >
        {primaryTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[56px] flex flex-col items-center justify-center gap-0.5 relative transition-colors ${
                isActive ? 'text-brand-800' : 'text-slate-500'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-emerald-700 text-white text-[9px] font-mono font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] font-semibold tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Action Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 z-50 animate-sheet-up">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg">
            <CheckCircle2 className={`w-4 h-4 shrink-0 ${toast.type === 'success' ? 'text-emerald-400' : 'text-blue-300'}`} />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <CrmProvider>
      <CrmShell />
    </CrmProvider>
  );
}
