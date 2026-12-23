import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ConversionTrendChart, HorizontalBarChart, SalesPerformanceChart } from '../../common/components/Charts';
import { formatINR, formatINRCompact } from '../../core/utils/formatters';
import { FollowUpStatus, LeadStage } from '../../models/types';
import { MONTHLY_SALES_SERIES } from '../../repositories/mockData';
import { useCrm } from '../../store/CrmContext';

export const ReportsScreen: React.FC = () => {
  const { employees, customers, leads, followUps, metrics, getCustomerOutstanding, openMoreSection } = useCrm();
  const [range, setRange] = useState<'3m' | '6m'>('6m');

  const series = useMemo(
    () => (range === '3m' ? MONTHLY_SALES_SERIES.slice(-3) : MONTHLY_SALES_SERIES),
    [range]
  );

  const outstandingBars = useMemo(
    () =>
      customers
        .map((c) => ({
          label: c.name,
          value: getCustomerOutstanding(c.id),
          displayValue: formatINR(getCustomerOutstanding(c.id)),
          color: 'bg-amber-600',
        }))
        .filter((i) => i.value > 0)
        .sort((a, b) => b.value - a.value),
    [customers, getCustomerOutstanding]
  );

  const employeeBars = useMemo(
    () =>
      employees
        .slice()
        .sort((a, b) => b.revenueGenerated - a.revenueGenerated)
        .map((e) => ({
          label: e.name,
          sublabel: `${e.dealsClosed} deals`,
          value: e.revenueGenerated,
          displayValue: formatINRCompact(e.revenueGenerated),
          color: 'bg-brand-800',
        })),
    [employees]
  );

  const stageBars = useMemo(
    () =>
      Object.values(LeadStage).map((stage) => {
        const count = leads.filter((l) => !l.archived && l.stage === stage).length;
        return {
          label: stage,
          value: count,
          displayValue: `${count} leads`,
          color: stage === LeadStage.Won ? 'bg-emerald-600' : stage === LeadStage.Lost ? 'bg-slate-400' : 'bg-brand-700',
        };
      }),
    [leads]
  );

  const completedFollowUps = followUps.filter((f) => f.status === FollowUpStatus.Completed).length;
  const followUpRate = followUps.length > 0 ? Math.round((completedFollowUps / followUps.length) * 100) : 0;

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
            Reports & Analytics
          </h1>
        </div>
        <div className="flex items-center p-1 bg-slate-100 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setRange('3m')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${range === '3m' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Last 3 Months
          </button>
          <button
            type="button"
            onClick={() => setRange('6m')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${range === '6m' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Last 6 Months
          </button>
        </div>
      </div>

      {/* Executive Report Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Revenue (Period)</p>
          <p className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatINRCompact(series.reduce((s, d) => s + d.sales, 0))}
          </p>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Collected (Period)</p>
          <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {formatINRCompact(series.reduce((s, d) => s + d.collected, 0))}
          </p>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Outstanding Receivables</p>
          <p className="text-xl font-bold font-mono tabular-nums text-amber-700 mt-1">
            {formatINRCompact(metrics.totalOutstanding)}
          </p>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Follow-up Completion</p>
          <p className="text-xl font-bold font-mono tabular-nums text-brand-800 mt-1">{followUpRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 font-display mb-3">Sales & Collection Report</h2>
          <SalesPerformanceChart data={series} />
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 font-display mb-3">Lead Conversion Trend</h2>
          <ConversionTrendChart data={series} />
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 font-display mb-4">Employee Performance</h2>
          <HorizontalBarChart items={employeeBars} />
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 font-display mb-4">Outstanding by Customer</h2>
          {outstandingBars.length === 0 ? (
            <p className="text-xs text-emerald-700">Zero outstanding customer balances.</p>
          ) : (
            <HorizontalBarChart items={outstandingBars} />
          )}
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900 font-display mb-4">Pipeline Stage Distribution</h2>
          <HorizontalBarChart items={stageBars} />
        </div>
      </div>
    </div>
  );
};
