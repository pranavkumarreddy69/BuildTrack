import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import Button from '../components/Button.jsx';
import { Sparkles, FileText, Receipt, ArrowRight, HardHat, TrendingUp, AlertTriangle } from 'lucide-react';

const Reports = () => {
  const [sites, setSites] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Daily Progress Report Selector State
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dailyReportData, setDailyReportData] = useState(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState('');

  // Project Expense Report Selector State
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [expenseReportData, setExpenseReportData] = useState(null);
  const [expenseLoading, setExpenseLoading] = useState(false);
  const [expenseError, setExpenseError] = useState('');

  const fetchDropdownData = async () => {
    try {
      setLoading(true);
      const [sitesRes, projRes] = await Promise.all([
        api.get('/sites'),
        api.get('/projects'),
      ]);
      setSites(sitesRes.data.data);
      setProjects(projRes.data.data);

      if (sitesRes.data.data.length > 0) setSelectedSiteId(sitesRes.data.data[0]._id);
      if (projRes.data.data.length > 0) setSelectedProjectId(projRes.data.data[0]._id);
    } catch (err) {
      console.error('Error fetching layout details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdownData();
  }, []);

  const handleGenerateDailyReport = async () => {
    if (!selectedSiteId) return;
    setDailyLoading(true);
    setDailyError('');
    setDailyReportData(null);
    try {
      const res = await api.get(`/ai/daily-report/${selectedSiteId}?date=${selectedDate}`);
      setDailyReportData(res.data.data);
    } catch (err) {
      setDailyError(err.response?.data?.message || 'Failed to generate Daily progress report.');
    } finally {
      setDailyLoading(false);
    }
  };

  const handleGenerateExpenseReport = async () => {
    if (!selectedProjectId) return;
    setExpenseLoading(true);
    setExpenseError('');
    setExpenseReportData(null);
    try {
      const res = await api.get(`/ai/expense-report/${selectedProjectId}`);
      setExpenseReportData(res.data.data);
    } catch (err) {
      setExpenseError(err.response?.data?.message || 'Failed to generate Expense report.');
    } finally {
      setExpenseLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-zinc-300 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500/10" />
          AI Report Center
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Leverage Gemini AI models server-side to summarize daily progression logs and analyze project expense ledgers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Section 1: Daily Progress Report */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col h-full justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-850">
              <FileText className="w-4 h-4 text-blue-500" />
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                Generate Daily Site Report
              </h3>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Select Site
                </label>
                <select
                  value={selectedSiteId}
                  onChange={(e) => setSelectedSiteId(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  {sites.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Report Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input-field cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Button
              onClick={handleGenerateDailyReport}
              disabled={dailyLoading || !selectedSiteId}
              className="w-full flex items-center justify-center gap-2 h-10"
            >
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/10" />
              {dailyLoading ? 'Auditing Logs...' : 'Generate AI Daily Summary'}
            </Button>
          </div>
        </div>

        {/* Section 2: Expense summary Report */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col h-full justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-850">
              <Receipt className="w-4 h-4 text-emerald-500" />
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                Generate Project Expense Analysis
              </h3>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Select Project
                </label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-xs text-zinc-400 italic leading-normal pt-2">
                Compiles expense categorizations, utilization rates, and flags anomalies or double billing risks.
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Button
              onClick={handleGenerateExpenseReport}
              disabled={expenseLoading || !selectedProjectId}
              className="w-full flex items-center justify-center gap-2 h-10"
            >
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/10" />
              {expenseLoading ? 'Analysing Ledger...' : 'Generate AI Cost Review'}
            </Button>
          </div>
        </div>
      </div>

      {/* Daily Progress AI Output */}
      {dailyError && (
        <div className="p-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg">
          {dailyError}
        </div>
      )}

      {dailyReportData && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm space-y-5">
          <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <HardHat className="w-4 h-4 text-blue-500" />
              AI Daily Progress Report Summary
            </h4>
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                dailyReportData.siteStatus === 'On Track'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
              }`}
            >
              {dailyReportData.siteStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-600 dark:text-zinc-300">
            <div className="space-y-3">
              <div>
                <span className="font-bold text-[10px] uppercase text-zinc-400 block mb-1">Operational Summary</span>
                <p className="leading-relaxed bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-850 p-3 rounded-lg">
                  {dailyReportData.summary}
                </p>
              </div>
              <div>
                <span className="font-bold text-[10px] uppercase text-zinc-400 block mb-1">Workforce Performance</span>
                <p className="leading-relaxed bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-850 p-3 rounded-lg">
                  {dailyReportData.laborPerformance}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="font-bold text-[10px] uppercase text-zinc-400 block mb-1">Material Impact</span>
                <p className="leading-relaxed bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-850 p-3 rounded-lg">
                  {dailyReportData.materialImpact}
                </p>
              </div>
              <div>
                <span className="font-bold text-[10px] uppercase text-zinc-400 block mb-1">Blockers Identified</span>
                <p className="leading-relaxed bg-red-50/30 dark:bg-red-950/10 border border-red-200/20 dark:border-red-900/20 p-3 rounded-lg">
                  {dailyReportData.blockersIdentified}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expense Summary AI Output */}
      {expenseError && (
        <div className="p-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg">
          {expenseError}
        </div>
      )}

      {expenseReportData && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              AI Expense Audit Insights
            </h4>
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                expenseReportData.budgetStatus === 'Under Budget'
                  ? 'bg-emerald-50 text-emerald-705 dark:bg-emerald-950/20 dark:text-emerald-400'
                  : 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400'
              }`}
            >
              {expenseReportData.budgetStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            {/* Left Metrics */}
            <div className="space-y-4 md:col-span-1 bg-zinc-50/50 dark:bg-zinc-900/50 p-4 border border-zinc-150 dark:border-zinc-850 rounded-xl">
              <div>
                <span className="font-semibold text-[10px] uppercase text-zinc-400 block mb-1">Total Ledger Spent</span>
                <span className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
                  ${expenseReportData.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div>
                <span className="font-semibold text-[10px] uppercase text-zinc-400 block mb-1">Budget Utilization</span>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 bg-zinc-200 dark:bg-zinc-800 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, expenseReportData.budgetUtilizationPercent)}%` }}
                    ></div>
                  </div>
                  <span className="font-bold font-mono text-zinc-700 dark:text-zinc-300">
                    {expenseReportData.budgetUtilizationPercent}%
                  </span>
                </div>
              </div>
            </div>

            {/* Right Audit Details */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <span className="font-bold text-[10px] uppercase text-zinc-400 block mb-1">AI Recommendation & Insights</span>
                <p className="leading-relaxed text-zinc-600 dark:text-zinc-300 bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-850 p-3 rounded-lg">
                  {expenseReportData.insights}
                </p>
              </div>

              {expenseReportData.anomalies && expenseReportData.anomalies.length > 0 && (
                <div>
                  <span className="font-bold text-[10px] uppercase text-zinc-400 block mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    Double Billing / Duplicate Flags
                  </span>
                  <div className="bg-red-50/30 dark:bg-red-950/10 border border-red-200/20 dark:border-red-900/20 p-3 rounded-lg text-red-800 dark:text-red-400 space-y-1">
                    {expenseReportData.anomalies.map((an, idx) => (
                      <p key={idx} className="leading-relaxed font-medium">• {an}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
