import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Edit2, Plus, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDateLocalized, translateCategory } from '../lib/i18n';
import { Budget, BudgetPeriod, EXPENSE_CATEGORIES } from '../types/finance';
import { DailyTrendChart } from '../components/Charts';

export const BudgetPage: React.FC = () => {
  const {
    profile,
    transactions,
    summary,
    updatePreferences,
    saveBudgetAction,
    deleteBudgetAction,
    openQuickTransaction,
    notify,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [dailyLimitInput, setDailyLimitInput] = useState(String(profile.dailySpendingLimit || 0));
  const [monthlyLimitInput, setMonthlyLimitInput] = useState(String(profile.monthlyBudgetLimit || 0));

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [name, setName] = useState('');
  const [period, setPeriod] = useState<BudgetPeriod>('monthly');
  const [category, setCategory] = useState('Food');
  const [limitAmount, setLimitAmount] = useState('');
  const [alertThreshold, setAlertThreshold] = useState('80');

  const todayTransactions = useMemo(
    () => transactions.filter((t) => t.type === 'expense' && t.date === summary.today),
    [transactions, summary.today]
  );

  // Last 10 days daily spending history
  const dailyHistory = useMemo(() => {
    const out: Array<{ label: string; value: number }> = [];
    for (let i = 9; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const total = transactions
        .filter((t) => t.type === 'expense' && t.date === iso)
        .reduce((s, t) => s + t.amount, 0);
      out.push({ label: iso.slice(5), value: total });
    }
    return out;
  }, [transactions]);

  const handleSaveGlobalLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePreferences({
      dailySpendingLimit: Math.max(0, Number(dailyLimitInput) || 0),
      monthlyBudgetLimit: Math.max(0, Number(monthlyLimitInput) || 0),
    });
    notify(isId ? 'Batas harian & bulanan diperbarui.' : 'Daily & monthly limits updated.', 'success');
  };

  const openNewBudget = () => {
    setEditing(null);
    setName('');
    setPeriod('monthly');
    setCategory('Food');
    setLimitAmount('');
    setAlertThreshold('80');
    setFormOpen(true);
  };

  const openEditBudget = (b: Budget) => {
    setEditing(b);
    setName(b.name);
    setPeriod(b.period);
    setCategory(b.category);
    setLimitAmount(String(b.limitAmount));
    setAlertThreshold(String(b.alertThreshold));
    setFormOpen(true);
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = Number(limitAmount);
    if (!name.trim() || !Number.isFinite(limit) || limit <= 0) {
      notify(isId ? 'Isi nama dan batas nominal valid.' : 'Provide a valid name and limit.', 'error');
      return;
    }
    await saveBudgetAction(
      {
        name: name.trim(),
        period,
        category,
        limitAmount: limit,
        alertThreshold: Math.min(100, Math.max(10, Number(alertThreshold) || 80)),
      },
      editing?.id
    );
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
            {isId ? 'Anggaran & Manajemen Uang Harian' : 'Budget & Daily Money Management'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Tetapkan batas pengeluaran harian, mingguan, bulanan, dan per kategori.'
              : 'Manage daily spending limits, category budgets, alerts, and spending history.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openQuickTransaction('expense')}
            className="px-3.5 py-2.5 rounded-xl bg-[#EEF4FF] text-[#2563EB] text-xs font-bold hover:bg-blue-100 cursor-pointer"
          >
            + {isId ? 'Catat Pengeluaran Hari Ini' : "Record Today's Expense"}
          </button>
          <button
            type="button"
            onClick={openNewBudget}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {isId ? 'Buat Anggaran' : 'Create Budget'}
          </button>
        </div>
      </div>

      {/* Daily Money Management & Global Caps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#14213D]">
              {isId ? 'Anggaran Harian Hari Ini' : "Today's Daily Allowance"}
            </h2>
            {summary.dailyPercent >= 80 ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EF4444]">
                <AlertTriangle className="w-3.5 h-3.5" />
                {summary.dailyPercent >= 100
                  ? isId
                    ? 'Terlampaui'
                    : 'Exceeded'
                  : isId
                    ? 'Mendekati Batas'
                    : 'Near Limit'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A36A]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isId ? 'Aman' : 'On Track'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F5F8FF]">
              <div className="text-xs text-[#64748B]">{isId ? 'Terpakai Hari Ini' : 'Spent Today'}</div>
              <div className="text-lg font-extrabold text-[#14213D] tabular-nums mt-0.5">
                {formatCurrency(summary.todayExpenses, cur, lang)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#EEF4FF]">
              <div className="text-xs text-[#64748B]">{isId ? 'Sisa Hari Ini' : 'Remaining Today'}</div>
              <div
                className={`text-lg font-extrabold tabular-nums mt-0.5 ${
                  summary.dailyRemaining < 0 ? 'text-[#EF4444]' : 'text-[#16A36A]'
                }`}
              >
                {formatCurrency(summary.dailyRemaining, cur, lang)}
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[#64748B] mb-1.5 tabular-nums">
              <span>{summary.dailyPercent}%</span>
              <span>
                {isId ? 'Batas:' : 'Limit:'} {formatCurrency(summary.dailyLimit, cur, lang)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#EEF4FF] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  summary.dailyPercent >= 100
                    ? 'bg-[#EF4444]'
                    : summary.dailyPercent >= 80
                      ? 'bg-amber-500'
                      : 'bg-[#16A36A]'
                }`}
                style={{ width: `${summary.dailyPercent}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleSaveGlobalLimits} className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                {isId ? 'Batas Harian' : 'Daily Limit'}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={dailyLimitInput}
                onChange={(e) => setDailyLimitInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                {isId ? 'Anggaran Bulanan' : 'Monthly Cap'}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={monthlyLimitInput}
                onChange={(e) => setMonthlyLimitInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="col-span-2 py-2 rounded-xl bg-[#14213D] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              {isId ? 'Simpan Batas Default' : 'Update Default Limits'}
            </button>
          </form>
        </div>

        {/* 10-Day Spending History Chart + Today List */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.04)] flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#14213D] mb-3">
              {isId ? 'Riwayat Pengeluaran 10 Hari Terakhir' : 'Last 10 Days Spending History'}
            </h2>
            <DailyTrendChart data={dailyHistory} currency={cur} language={lang} />
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs font-bold text-[#14213D] mb-2">
              {isId ? 'Pengeluaran Hari Ini' : "Today's Expense Log"} ({todayTransactions.length})
            </div>
            {todayTransactions.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                {isId ? 'Belum ada pengeluaran tercatat hari ini.' : 'No expenses recorded today yet.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {todayTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between text-xs py-1">
                    <span className="text-[#172554] font-medium truncate">
                      {tx.description} · {translateCategory(tx.category, lang)}
                    </span>
                    <span className="font-bold text-[#EF4444] tabular-nums">
                      -{formatCurrency(tx.amount, cur, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category & Period Budgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {summary.budgetStatuses.map((bs) => {
          const b = bs.budget;
          const periodLabel =
            b.period === 'daily'
              ? isId
                ? 'Harian'
                : 'Daily'
              : b.period === 'weekly'
                ? isId
                  ? 'Mingguan'
                  : 'Weekly'
                : isId
                  ? 'Bulanan'
                  : 'Monthly';

          return (
            <div
              key={b.id}
              className="bg-white rounded-2xl p-5 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#14213D]">{b.name}</div>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    {periodLabel} · {translateCategory(b.category, lang)}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditBudget(b)}
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EEF4FF] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBudgetAction(b.id)}
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-baseline justify-between tabular-nums">
                <span className="text-lg font-extrabold text-[#14213D]">
                  {formatCurrency(bs.spent, cur, lang, true)}
                </span>
                <span className="text-xs text-[#64748B]">
                  / {formatCurrency(b.limitAmount, cur, lang, true)}
                </span>
              </div>

              <div className="h-2.5 rounded-full bg-[#EEF4FF] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    bs.isExceeded
                      ? 'bg-[#EF4444]'
                      : bs.isWarning
                        ? 'bg-amber-500'
                        : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${Math.min(100, bs.percentage)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs tabular-nums">
                <span
                  className={`font-semibold ${
                    bs.isExceeded
                      ? 'text-[#EF4444]'
                      : bs.isWarning
                        ? 'text-amber-600'
                        : 'text-[#16A36A]'
                  }`}
                >
                  {bs.isExceeded
                    ? isId
                      ? 'Melebihi anggaran'
                      : 'Over budget'
                    : bs.isWarning
                      ? isId
                        ? `Peringatan (${bs.percentage}%)`
                        : `Alert (${bs.percentage}%)`
                      : `${bs.percentage}% ${isId ? 'terpakai' : 'used'}`}
                </span>
                <span className="text-[#64748B]">
                  {isId ? 'Sisa:' : 'Left:'} {formatCurrency(bs.remaining, cur, lang, true)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Budget Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-4">
              {editing ? (isId ? 'Edit Anggaran' : 'Edit Budget') : isId ? 'Buat Anggaran Baru' : 'New Budget'}
            </h3>
            <form onSubmit={handleSaveBudget} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nama Anggaran' : 'Budget Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isId ? 'Contoh: Makan Bulanan' : 'e.g. Monthly Groceries'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Periode' : 'Period'}
                  </label>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as BudgetPeriod)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="daily">{isId ? 'Harian' : 'Daily'}</option>
                    <option value="weekly">{isId ? 'Mingguan' : 'Weekly'}</option>
                    <option value="monthly">{isId ? 'Bulanan' : 'Monthly'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Kategori' : 'Category'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="All">{translateCategory('All', lang)}</option>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {translateCategory(c, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Batas Nominal' : 'Limit Amount'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={limitAmount}
                    onChange={(e) => setLimitAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Peringatan (%)' : 'Alert At (%)'}
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                >
                  {isId ? 'Simpan' : 'Save Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
