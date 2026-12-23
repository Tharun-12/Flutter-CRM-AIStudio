import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle } from 'lucide-react';
import { Field, inputClass } from '../../common/components/UiPrimitives';
import { APP_CONFIG, GENERATED_ASSETS } from '../../core/constants/appConfig';
import { UserRole } from '../../models/types';
import { useCrm } from '../../store/CrmContext';

type AuthStep =
  | 'splash'
  | 'welcome'
  | 'login'
  | 'signup'
  | 'forgot'
  | 'otp'
  | 'company'
  | 'setup'
  | 'invite'
  | 'role';

export const AuthFlow: React.FC = () => {
  const { setShowAuthFlow, setCurrentUserRole, updateCompany, notify } = useCrm();
  const [step, setStep] = useState<AuthStep>('splash');
  const [email, setEmail] = useState('arjun.reddy@meridiantrade.in');
  const [password, setPassword] = useState('••••••••');
  const [otp, setOtp] = useState('482910');
  const [companyName, setCompanyName] = useState('Meridian Trade Systems Pvt. Ltd.');
  const [industry, setIndustry] = useState('B2B Wholesale & Commercial Supplies');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invited, setInvited] = useState<string[]>(['priya.sharma@meridiantrade.in']);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.SuperAdmin);

  useEffect(() => {
    if (step === 'splash') {
      const t = window.setTimeout(() => setStep('welcome'), 900);
      return () => window.clearTimeout(t);
    }
  }, [step]);

  const finish = () => {
    updateCompany({ name: companyName, industry });
    setCurrentUserRole(selectedRole);
    setShowAuthFlow(false);
    notify(`Signed in to ${companyName}`);
  };

  if (step === 'splash') {
    return (
      <div className="min-h-screen bg-brand-900 text-white flex flex-col items-center justify-center p-6">
        <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-4">
          <MessageCircle className="w-7 h-7 text-emerald-300" />
        </div>
        <h1 className="text-2xl font-bold font-display tracking-tight">{APP_CONFIG.appFullName}</h1>
        <p className="text-xs text-blue-200 mt-1">{APP_CONFIG.companyTagline}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
        {/* Visual Side */}
        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-[540px] bg-brand-900">
          <img
            src={GENERATED_ASSETS.onboardingHero}
            alt="Modern business workspace"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/25 flex flex-col justify-between p-6 text-white">
            <div className="flex items-center gap-2 font-display font-bold text-base">
              <MessageCircle className="w-5 h-5 text-emerald-400" />
              {APP_CONFIG.appFullName}
            </div>
            <div>
              <p className="text-lg font-bold font-display leading-snug">
                Customers, WhatsApp enquiries, and receivables in one mobile CRM.
              </p>
              <p className="text-xs text-slate-300 mt-2">
                Interactive onboarding preview · No backend credentials required
              </p>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          {step === 'welcome' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Welcome to {APP_CONFIG.appName}</h2>
                <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                  Built for sales teams, distributors, agencies, and service companies managing relationships over WhatsApp.
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setStep('login')}
                  className="w-full py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold transition-colors"
                >
                  Sign In to Workspace
                </button>
                <button
                  type="button"
                  onClick={() => setStep('signup')}
                  className="w-full py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors"
                >
                  Create New Company Account
                </button>
                <button
                  type="button"
                  onClick={() => setShowAuthFlow(false)}
                  className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Skip back to live dashboard
                </button>
              </div>
            </div>
          )}

          {step === 'login' && (
            <div className="space-y-4">
              <button type="button" onClick={() => setStep('welcome')} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900">
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <h2 className="text-xl font-bold font-display text-slate-900">Sign In</h2>
              <Field label="Work Email">
                <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Password">
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
              </Field>
              <div className="flex justify-end">
                <button type="button" onClick={() => setStep('forgot')} className="text-xs font-semibold text-brand-700 hover:underline">
                  Forgot password?
                </button>
              </div>
              <button
                type="button"
                onClick={() => setStep('otp')}
                className="w-full py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold"
              >
                Continue to Verification
              </button>
            </div>
          )}

          {step === 'signup' && (
            <div className="space-y-4">
              <button type="button" onClick={() => setStep('welcome')} className="inline-flex items-center gap-1 text-xs text-slate-500">
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <h2 className="text-xl font-bold font-display text-slate-900">Create Account</h2>
              <Field label="Full Name">
                <input defaultValue="Arjun Reddy" className={inputClass} />
              </Field>
              <Field label="Work Email">
                <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Mobile Number">
                <input defaultValue="+91 98480 11220" className={inputClass} />
              </Field>
              <button
                type="button"
                onClick={() => setStep('otp')}
                className="w-full py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold"
              >
                Send OTP
              </button>
            </div>
          )}

          {step === 'forgot' && (
            <div className="space-y-4">
              <button type="button" onClick={() => setStep('login')} className="inline-flex items-center gap-1 text-xs text-slate-500">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </button>
              <h2 className="text-xl font-bold font-display text-slate-900">Reset Password</h2>
              <p className="text-xs text-slate-500">Enter your work email to receive a one-time verification code.</p>
              <Field label="Email">
                <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </Field>
              <button type="button" onClick={() => setStep('otp')} className="w-full py-3 rounded-xl bg-brand-800 text-white text-sm font-semibold">
                Send Verification Code
              </button>
            </div>
          )}

          {step === 'otp' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold font-display text-slate-900">OTP Verification</h2>
              <p className="text-xs text-slate-500">Demo code pre-filled for {email}.</p>
              <Field label="6-Digit OTP">
                <input value={otp} onChange={(e) => setOtp(e.target.value)} className={`${inputClass} font-mono tracking-widest text-center text-lg`} maxLength={6} />
              </Field>
              <button type="button" onClick={() => setStep('company')} className="w-full py-3 rounded-xl bg-brand-800 text-white text-sm font-semibold">
                Verify & Continue
              </button>
            </div>
          )}

          {step === 'company' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">Step 1 of 4 · Company Profile</p>
              <h2 className="text-xl font-bold font-display text-slate-900">Create Company Profile</h2>
              <Field label="Company Name">
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Industry">
                <input value={industry} onChange={(e) => setIndustry(e.target.value)} className={inputClass} />
              </Field>
              <button type="button" onClick={() => setStep('setup')} className="w-full py-3 rounded-xl bg-brand-800 text-white text-sm font-semibold">
                Next: Workspace Setup
              </button>
            </div>
          )}

          {step === 'setup' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">Step 2 of 4 · Company Setup</p>
              <h2 className="text-xl font-bold font-display text-slate-900">Configure CRM Modules</h2>
              <div className="space-y-2 text-xs">
                {[
                  'WhatsApp Business Inbox (Simulated)',
                  'Lead Pipeline & Follow-up Reminders',
                  'GST Tax Invoices & Payment Collection',
                  'Team Roles & Performance Reports',
                ].map((mod) => (
                  <div key={mod} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-medium text-slate-800">{mod}</span>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setStep('invite')} className="w-full py-3 rounded-xl bg-brand-800 text-white text-sm font-semibold">
                Next: Invite Team
              </button>
            </div>
          )}

          {step === 'invite' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">Step 3 of 4 · Invite Team Members</p>
              <h2 className="text-xl font-bold font-display text-slate-900">Add Sales & Support Team</h2>
              <div className="flex gap-2">
                <input
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.in"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (inviteEmail.trim()) {
                      setInvited((prev) => [...prev, inviteEmail.trim()]);
                      setInviteEmail('');
                    }
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-xl shrink-0"
                >
                  Add
                </button>
              </div>
              <div className="space-y-1.5 text-xs text-slate-600">
                {invited.map((e) => (
                  <p key={e} className="py-1 border-b border-slate-100">· {e}</p>
                ))}
              </div>
              <button type="button" onClick={() => setStep('role')} className="w-full py-3 rounded-xl bg-brand-800 text-white text-sm font-semibold">
                Next: Select Your Role
              </button>
            </div>
          )}

          {step === 'role' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">Step 4 of 4 · Access Level</p>
              <h2 className="text-xl font-bold font-display text-slate-900">Select User Role</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.values(UserRole).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                      selectedRole === role
                        ? 'bg-brand-50 border-brand-400 text-brand-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <button type="button" onClick={finish} className="w-full py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold">
                Launch Workspace
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
