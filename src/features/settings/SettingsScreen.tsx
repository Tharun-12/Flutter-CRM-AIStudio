import React, { useState } from 'react';
import { ArrowLeft, LogOut, MessageCircle, ShieldCheck } from 'lucide-react';
import { Field, inputClass } from '../../common/components/UiPrimitives';
import { API_ENDPOINTS, APP_CONFIG } from '../../core/constants/appConfig';
import { UserRole } from '../../models/types';
import { useCrm } from '../../store/CrmContext';

type SettingsTab = 'company' | 'whatsapp' | 'notifications' | 'roles' | 'api' | 'plans';

export const SettingsScreen: React.FC = () => {
  const {
    company,
    updateCompany,
    notifications,
    updateNotifications,
    currentUser,
    setCurrentUserRole,
    openMoreSection,
    setShowAuthFlow,
    notify,
  } = useCrm();

  const [tab, setTab] = useState<SettingsTab>('company');
  const [form, setForm] = useState(company);

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: 'company', label: 'Company' },
    { id: 'whatsapp', label: 'WhatsApp' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'roles', label: 'Roles' },
    { id: 'api', label: 'API Ready' },
    { id: 'plans', label: 'Plans' },
  ];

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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight">Settings</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAuthFlow(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-xl w-fit min-h-[40px]"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout / Preview Auth Flow
        </button>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto w-fit max-w-full">
        {tabs.map((t) => (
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

      {tab === 'company' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCompany(form);
          }}
          className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 max-w-2xl"
        >
          <h2 className="text-sm font-semibold text-slate-900 font-display">Company Profile & Invoice Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Company Name">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </Field>
            <Field label="GST Number">
              <input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Business Email">
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Phone">
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
            </Field>
            <Field label="City">
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Invoice Number Prefix">
              <input value={form.invoicePrefix} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })} className={inputClass} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Registered Address">
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} />
              </Field>
            </div>
          </div>
          <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl">
            Save Company Profile
          </button>
        </form>
      )}

      {tab === 'whatsapp' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 max-w-2xl">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 font-display">WhatsApp Business Integration</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Currently running in simulated frontend mode. No live messages are sent. Connect the official WhatsApp Business Cloud API when wiring your backend.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <Field label="Display Business Name">
              <input value={form.whatsappBusinessName} onChange={(e) => setForm({ ...form, whatsappBusinessName: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Business Number">
              <input value={form.whatsappDisplayNumber} onChange={(e) => setForm({ ...form, whatsappDisplayNumber: e.target.value })} className={inputClass} />
            </Field>
          </div>
          <button
            type="button"
            onClick={() => updateCompany({ whatsappBusinessName: form.whatsappBusinessName, whatsappDisplayNumber: form.whatsappDisplayNumber })}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl"
          >
            Save Display Config
          </button>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 max-w-2xl overflow-hidden">
          {(
            [
              { key: 'newLeads', title: 'New lead enquiries', desc: 'Alert sales team when a new lead arrives' },
              { key: 'whatsappMessages', title: 'WhatsApp replies', desc: 'Notify assigned agent on incoming customer chats' },
              { key: 'overduePayments', title: 'Overdue payments', desc: 'Daily reminder for unpaid invoices past due date' },
              { key: 'followUpReminders', title: 'Follow-up schedules', desc: 'Prompt before calls and scheduled check-ins' },
              { key: 'dailyDigest', title: 'Executive daily digest', desc: 'Morning revenue and pipeline summary' },
            ] as const
          ).map((item) => (
            <div key={item.key} className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifications[item.key]}
                onClick={() => updateNotifications({ [item.key]: !notifications[item.key] })}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                  notifications[item.key] ? 'bg-brand-800' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    notifications[item.key] ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'roles' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 max-w-2xl">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-brand-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 font-display">Preview Role-Based UI Visibility</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Switch active role locally to test screen permissions. Server-side enforcement will be implemented in your backend.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {Object.values(UserRole).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setCurrentUserRole(role)}
                className={`text-left px-4 py-3 rounded-xl border text-xs font-semibold transition-colors ${
                  currentUser.role === role
                    ? 'bg-brand-50 border-brand-400 text-brand-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'api' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 max-w-3xl">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 font-display">Backend Integration Blueprint</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Base URL configurable via <span className="font-mono text-slate-800">VITE_API_BASE_URL</span> (current: <span className="font-mono text-slate-700">{APP_CONFIG.apiBaseUrl}</span>).
            </p>
          </div>
          <div className="divide-y divide-slate-100 text-xs font-mono">
            {[
              ['POST', API_ENDPOINTS.auth.login, 'Authenticate user session'],
              ['POST', API_ENDPOINTS.auth.register, 'Register company workspace'],
              ['GET', API_ENDPOINTS.auth.me, 'Current user profile & role'],
              ['GET / POST', API_ENDPOINTS.customers.list, 'Customer directory CRUD'],
              ['GET / POST', API_ENDPOINTS.leads.list, 'Lead pipeline CRUD'],
              ['GET / POST', API_ENDPOINTS.payments.list, 'Payments & outstanding'],
              ['GET / POST', API_ENDPOINTS.invoices.list, 'Invoices & quotations'],
              ['GET / POST', API_ENDPOINTS.followUps.list, 'Follow-ups schedule'],
              ['GET / POST', API_ENDPOINTS.conversations.list, 'WhatsApp threads & messages'],
            ].map(([method, path, desc]) => (
              <div key={path} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-brand-700 font-semibold min-w-[78px]">{method}</span>
                  <span className="text-slate-900">{path}</span>
                </div>
                <span className="font-sans text-slate-500">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Starter', price: '₹1,499/mo', desc: 'For small teams up to 5 users', features: ['1,000 customers', 'Shared WhatsApp inbox', 'Invoices & reminders'] },
            { name: 'Growth', price: '₹3,999/mo', desc: 'For scaling sales teams', features: ['Unlimited customers', 'Multi-agent routing', 'Advanced analytics'], active: true },
            { name: 'Enterprise', price: 'Custom', desc: 'For multi-branch distributors', features: ['Dedicated API rate limits', 'Role-based approvals', 'Priority onboarding'] },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`bg-white rounded-2xl p-5 border flex flex-col justify-between ${
                plan.active ? 'border-brand-400' : 'border-slate-200/80'
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 font-display">{plan.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{plan.desc}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-3">{plan.price}</p>
                <ul className="mt-4 space-y-2 text-xs text-slate-600">
                  {plan.features.map((f) => (
                    <li key={f}>· {f}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => notify(plan.active ? 'Growth is your current preview plan' : `Selected ${plan.name} plan preview`, 'info')}
                className={`mt-5 w-full py-2 rounded-xl text-xs font-semibold ${
                  plan.active ? 'bg-slate-100 text-slate-700' : 'bg-brand-800 text-white hover:bg-brand-900'
                }`}
              >
                {plan.active ? 'Current Plan' : `Select ${plan.name}`}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
