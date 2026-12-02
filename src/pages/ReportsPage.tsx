import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, translateCategory } from '../lib/i18n';
import { DailyTrendChart, DonutChart, IncomeExpenseChart } from '../components/Charts';
import { getCategoryColor } from '../lib/financeMath';

export const ReportsPage: React.FC = () => {
  const { profile, transactions, savingsGoals, summary, exportData } = useFinance();
  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [spendingRange, setSpendingRange] = useState<'daily' | 'weekly' | 'monthly' | 'annual'>('daily');

  // 6-month Income vs Expense
  const monthlyComparison = useMemo(() => {
    const out: Array<{ label: string; income: number; expense: number }> = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-US', { month: 'short' }).format(d);
      const income = transactions
        .filter((t) => t.type === 'income' && t.date.startsWith(ym))
        .reduce((s, t) => s + t.amount, 0);
      const expense = transactions
        .filter((t) => t.type === 'expense' && t.date.startsWith(ym))
        .reduce((s, t) => s + t.amount, 0);
      out.push({ label, income, expense });
    }
    return out;
  }, [transactions, isId]);

  const spendingSeries = useMemo(() => {
    if (spendingRange === 'daily') {
      const arr: Array<{ label: string; value: number }> = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().slice(0, 10);
        const value = transactions
          .filter((t) => t.type === 'expense' && t.date === iso)
          .reduce((s, t) => s + t.amount, 0);
        arr.push({ label: iso.slice(5), value });
      }
      return arr;
    }
    if (spendingRange === 'weekly') {
      return summary.weeklyBars.map((val, i) => ({
        label: isId ? `Minggu ${i + 1}` : `Week ${i + 1}`,
        value: val,
      }));
    }
    if (spendingRange === 'monthly') {
      return monthlyComparison.map((m) => ({ label: m.label, value: m.expense }));
    }
    // annual (last 3 years)
    const curYear = new Date().getFullYear();
    return [curYear - 2, curYear - 1, curYear].map((yr) => {
      const yStr = String(yr);
      const value = transactions
        .filter((t) => t.type === 'expense' && t.date.startsWith(yStr))
        .reduce((s, t) => s + t.amount, 0);
      return { label: yStr, value };
    });
  }, [spendingRange, transactions, summary.weeklyBars, monthlyComparison, isId]);

  // All-time category breakdown
  const allExpenseBreakdown = useMemo(() => {
    const exp = transactions.filter((t) => t.type === 'expense');
    const total = exp.reduce((s, t) => s + t.amount, 0);
    const map = new Map<string, number>();
    for (const t of exp) {
      map.set(t.category, (map.get(t.category) || 0) + t.amount);
    }
    return {
      total,
      items: Array.from(map.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([category, amount]) => ({
          category,
          amount,
          percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
          color: getCategoryColor(category),
        })),
    };
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
            {isId ? 'Laporan & Analitik Keuangan' : 'Financial Reports & Analytics'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Semua grafik diperbarui otomatis dari catatan transaksi, anggaran, tabungan, dan aset Anda.'
              : 'All interactive charts recalculate automatically from your recorded transactions, budgets, and goals.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportData('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#14213D] hover:bg-[#F5F8FF] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {isId ? 'Ekspor CSV' : 'Export CSV'}
          </button>
          <button
            type="button"
            onClick={() => exportData('json')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {isId ? 'Ekspor JSON' : 'Export JSON'}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-blue-100/80">
          <div className="text-xs text-[#64748B]">{isId ? 'Total Pemasukan' : 'Total Income'}</div>
          <div className="text-lg font-extrabold text-[#16A36A] tabular-nums mt-1">
            {formatCurrency(summary.totalIncome, cur, lang)}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-blue-100/80">
          <div className="text-xs text-[#64748B]">{isId ? 'Total Pengeluaran' : 'Total Expenses'}</div>
          <div className="text-lg font-extrabold text-[#EF4444] tabular-nums mt-1">
            {formatCurrency(summary.totalExpenses, cur, lang)}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-blue-100/80">
          <div className="text-xs text-[#64748B]">{isId ? 'Dana Darurat' : 'Emergency Fund'}</div>
          <div className="text-lg font-extrabold text-[#2563EB] tabular-nums mt-1">
            {summary.emergencyPct}% ({formatCurrency(summary.emergencyCurrent, cur, lang, true)})
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-blue-100/80">
          <div className="text-xs text-[#64748B]">{isId ? 'Kekayaan Bersih' : 'Net Worth'}</div>
          <div className="text-lg font-extrabold text-[#14213D] tabular-nums mt-1">
            {formatCurrency(summary.netWorth, cur, lang)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Income vs Expenses */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <h2 className="text-base font-bold text-[#14213D] mb-4">
            {isId ? 'Pemasukan vs Pengeluaran (6 Bulan)' : 'Income vs Expenses (6 Months)'}
          </h2>
          <IncomeExpenseChart
            data={monthlyComparison}
            currency={cur}
            language={lang}
            incomeLabel={isId ? 'Pemasukan' : 'Income'}
            expenseLabel={isId ? 'Pengeluaran' : 'Expenses'}
          />
        </div>

        {/* Category Donut */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <h2 className="text-base font-bold text-[#14213D] mb-4">
            {isId ? 'Distribusi Kategori Pengeluaran' : 'Spending by Category'}
          </h2>
          <DonutChart
            items={allExpenseBreakdown.items}
            total={allExpenseBreakdown.total}
            centerLabel={isId ? 'Total Keluar' : 'All Expenses'}
            currency={cur}
            language={lang}
            emptyText={isId ? 'Belum ada data pengeluaran.' : 'No expense records yet.'}
          />
        </div>
      </div>

      {/* Flexible Timeframe Spending */}
      <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-base font-bold text-[#14213D]">
            {isId ? 'Tren Pengeluaran Berdasarkan Periode' : 'Spending Breakdown by Timeframe'}
          </h2>
          <div className="inline-flex p-1 bg-[#F5F8FF] rounded-xl gap-1">
            {(['daily', 'weekly', 'monthly', 'annual'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSpendingRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  spendingRange === r ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                {r === 'daily'
                  ? isId
                    ? 'Harian'
                    : 'Daily'
                  : r === 'weekly'
                    ? isId
                      ? 'Mingguan'
                      : 'Weekly'
                    : r === 'monthly'
                      ? isId
                        ? 'Bulanan'
                        : 'Monthly'
                      : isId
                        ? 'Tahunan'
                        : 'Annual'}
              </button>
            ))}
          </div>
        </div>
        <DailyTrendChart data={spendingSeries} currency={cur} language={lang} />
      </div>

      {/* Budget Performance & Savings Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-blue-100/80">
          <h2 className="text-base font-bold text-[#14213D] mb-4">
            {isId ? 'Kinerja Anggaran' : 'Budget Performance'}
          </h2>
          {summary.budgetStatuses.length === 0 ? (
            <p className="text-xs text-[#64748B]">
              {isId ? 'Belum ada anggaran yang dibuat.' : 'No budgets configured yet.'}
            </p>
          ) : (
            <div className="space-y-3.5">
              {summary.budgetStatuses.map((bs) => (
                <div key={bs.budget.id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-[#14213D]">
                      {bs.budget.name} ({translateCategory(bs.budget.category, lang)})
                    </span>
                    <span className="tabular-nums text-[#64748B]">
                      {formatCurrency(bs.spent, cur, lang, true)} /{' '}
                      {formatCurrency(bs.budget.limitAmount, cur, lang, true)} ({bs.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEF4FF] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        bs.isExceeded ? 'bg-[#EF4444]' : bs.isWarning ? 'bg-amber-500' : 'bg-[#16A36A]'
                      }`}
                      style={{ width: `${Math.min(100, bs.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-blue-100/80">
          <h2 className="text-base font-bold text-[#14213D] mb-4">
            {isId ? 'Pertumbuhan Tabungan & Dana Darurat' : 'Savings Goals & Emergency Growth'}
          </h2>
          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-[#14213D]">{isId ? 'Dana Darurat' : 'Emergency Fund'}</span>
                <span className="tabular-nums text-[#16A36A]">{summary.emergencyPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#EEF4FF] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#16A36A]"
                  style={{ width: `${summary.emergencyPct}%` }}
                />
              </div>
            </div>
            {savingsGoals.map((g) => {
              const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
              return (
                <div key={g.id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-[#14213D]">{g.name}</span>
                    <span className="tabular-nums text-[#2563EB]">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEF4FF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
