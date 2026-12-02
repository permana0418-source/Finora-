import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  BarChart2,
  Calendar,
  Car,
  Edit2,
  GraduationCap,
  HeartPulse,
  Home,
  Lightbulb,
  PiggyBank,
  Plane,
  Plus,
  Receipt,
  Shield,
  ShoppingBag,
  Smartphone,
  Star,
  Target,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { COPY, formatCurrency, formatDateLocalized, translateCategory } from '../lib/i18n';
import { DonutChart, RingGauge, WeeklyBarChart } from '../components/Charts';
import { FinancialTipsModal } from '../components/Modals';

function getCategoryIcon(cat: string) {
  switch (cat) {
    case 'Food':
      return Utensils;
    case 'Transportation':
      return Car;
    case 'Shopping':
      return ShoppingBag;
    case 'Education':
      return GraduationCap;
    case 'Healthcare':
      return HeartPulse;
    case 'Bills':
      return Receipt;
    case 'Housing':
      return Home;
    case 'Salary':
    case 'Business':
      return Wallet;
    case 'Transfer':
      return ArrowLeftRight;
    default:
      return Wallet;
  }
}

function getGoalIcon(icon: string) {
  switch (icon) {
    case 'smartphone':
      return Smartphone;
    case 'plane':
      return Plane;
    case 'graduation':
      return GraduationCap;
    case 'home':
      return Home;
    case 'car':
      return Car;
    default:
      return Target;
  }
}

export const DashboardPage: React.FC = () => {
  const {
    profile,
    transactions,
    savingsGoals,
    summary,
    overviewPeriod,
    setOverviewPeriod,
    setActivePage,
    openQuickTransaction,
    deleteTransactionAction,
    setBalanceModalOpen,
    setTxTypePreset,
  } = useFinance();

  const [tipsOpen, setTipsOpen] = useState(false);

  const lang = profile.language;
  const cur = profile.currency;
  const t = COPY[lang];
  const firstName = (profile.displayName || 'Friend').split(' ')[0];

  const monthlyLimit = profile.monthlyBudgetLimit || 1;
  const monthlyBudgetPct = Math.min(100, Math.round((summary.monthExpenses / monthlyLimit) * 100));
  const weekLabels = lang === 'id' ? ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4'] : ['Week 1', 'Week 2', 'Week 3', 'Week 4'];

  const netCashFlowPct =
    summary.totalIncome > 0
      ? Math.round(((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Greeting & Date Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#14213D] tracking-tight font-display">
            {t.greetingPrefix}, {firstName}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">{t.greetingSub}</p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-2.5 shadow-[0_4px_20px_rgba(20,33,61,0.04)] border border-blue-100/70">
            <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs sm:text-[13px] font-bold text-[#14213D] whitespace-nowrap">
                {formatDateLocalized(summary.today, lang, true)}
              </div>
              <div className="text-[11px] text-[#64748B]">{t.stayMotivated}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Gradient KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Current Balance (Blue) */}
        <div
          onClick={() => setBalanceModalOpen(true)}
          className="relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] shadow-md shadow-blue-500/20 cursor-pointer hover:translate-y-[-1px] transition-transform"
        >
          <svg
            viewBox="0 0 180 60"
            className="absolute right-0 bottom-0 w-36 h-16 opacity-20 pointer-events-none"
            preserveAspectRatio="none"
          >
            <path d="M0 45 Q45 20 90 35 T180 12 L180 60 L0 60 Z" fill="#FFFFFF" />
          </svg>
          <div className="flex items-start gap-3.5 relative z-10">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-medium text-blue-100 truncate">{t.cards.currentBalance}</div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBalanceModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-[10.5px] font-bold text-white cursor-pointer shrink-0"
                >
                  <Edit2 className="w-2.5 h-2.5" />
                  {lang === 'id' ? 'Edit Saldo' : 'Edit'}
                </button>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5 truncate font-display">
                {formatCurrency(summary.currentBalance, cur, lang, true)}
              </div>
              <div className="text-[11px] font-semibold text-blue-100 mt-1.5 flex items-center gap-1 tabular-nums">
                <span>{netCashFlowPct >= 0 ? '↑' : '↓'}</span>
                <span>
                  {netCashFlowPct >= 0 ? `+${netCashFlowPct}%` : `${netCashFlowPct}%`}{' '}
                  {lang === 'id' ? 'rasio bersih' : 'net cash ratio'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Total Income (Emerald Green) */}
        <div
          onClick={() => openQuickTransaction('income')}
          className="relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#34D399] via-[#16A36A] to-[#15803D] shadow-md shadow-emerald-500/20 cursor-pointer hover:translate-y-[-1px] transition-transform"
        >
          <svg
            viewBox="0 0 180 60"
            className="absolute right-0 bottom-0 w-36 h-16 opacity-20 pointer-events-none"
            preserveAspectRatio="none"
          >
            <path d="M0 45 Q50 25 100 32 T180 15 L180 60 L0 60 Z" fill="#FFFFFF" />
          </svg>
          <div className="flex items-start gap-3.5 relative z-10">
            <div className="w-11 h-11 rounded-full bg-white text-[#16A36A] flex items-center justify-center shrink-0 shadow-xs">
              <ArrowDown className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <div className="text-xs font-medium text-emerald-50 truncate">{t.cards.totalIncome}</div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickTransaction('income');
                    }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-[10.5px] font-bold text-white cursor-pointer"
                    title={lang === 'id' ? 'Tambah Pemasukan' : 'Add Income'}
                  >
                    <Plus className="w-2.5 h-2.5" />
                    {lang === 'id' ? 'Catat' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTxTypePreset('income');
                      setActivePage('transactions');
                    }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-[10.5px] font-bold text-white cursor-pointer"
                    title={lang === 'id' ? 'Edit Pemasukan' : 'Edit Income'}
                  >
                    <Edit2 className="w-2.5 h-2.5" />
                    Edit
                  </button>
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5 truncate font-display">
                {formatCurrency(summary.totalIncome, cur, lang, true)}
              </div>
              <div className="text-[11px] font-semibold text-emerald-50 mt-1.5 tabular-nums">
                + {formatCurrency(summary.monthIncome, cur, lang, true)}{' '}
                {lang === 'id' ? 'bulan ini' : 'this month'}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Total Expenses (Coral Pink / Red) */}
        <div
          onClick={() => openQuickTransaction('expense')}
          className="relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#FB7185] via-[#F43F5E] to-[#EF4444] shadow-md shadow-rose-500/20 cursor-pointer hover:translate-y-[-1px] transition-transform"
        >
          <svg
            viewBox="0 0 180 60"
            className="absolute right-0 bottom-0 w-36 h-16 opacity-20 pointer-events-none"
            preserveAspectRatio="none"
          >
            <path d="M0 45 Q45 25 95 38 T180 18 L180 60 L0 60 Z" fill="#FFFFFF" />
          </svg>
          <div className="flex items-start gap-3.5 relative z-10">
            <div className="w-11 h-11 rounded-full bg-white text-[#EF4444] flex items-center justify-center shrink-0 shadow-xs">
              <ArrowUp className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <div className="text-xs font-medium text-rose-50 truncate">{t.cards.totalExpenses}</div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickTransaction('expense');
                    }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-[10.5px] font-bold text-white cursor-pointer"
                    title={lang === 'id' ? 'Catat Pengeluaran' : 'Add Expense'}
                  >
                    <Plus className="w-2.5 h-2.5" />
                    {lang === 'id' ? 'Catat' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTxTypePreset('expense');
                      setActivePage('transactions');
                    }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-[10.5px] font-bold text-white cursor-pointer"
                    title={lang === 'id' ? 'Edit Pengeluaran' : 'Edit Expenses'}
                  >
                    <Edit2 className="w-2.5 h-2.5" />
                    Edit
                  </button>
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5 truncate font-display">
                {formatCurrency(summary.totalExpenses, cur, lang, true)}
              </div>
              <div className="text-[11px] font-semibold text-rose-50 mt-1.5 tabular-nums">
                {lang === 'id' ? 'Hari ini:' : 'Today:'}{' '}
                {formatCurrency(summary.todayExpenses, cur, lang, true)}
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Total Savings (Purple-Indigo) */}
        <div
          onClick={() => setActivePage('savings')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setActivePage('savings')}
          className="relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#A78BFA] via-[#8B5CF6] to-[#6366F1] shadow-md shadow-indigo-500/20 cursor-pointer hover:translate-y-[-1px] transition-transform"
        >
          <div className="flex items-start gap-3.5 relative z-10">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
              <PiggyBank className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-indigo-100">{t.cards.totalSavings}</div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5 truncate font-display">
                {formatCurrency(summary.totalSavings, cur, lang, true)}
              </div>
              <div className="flex items-center gap-2.5 mt-2.5">
                <div className="flex-1 h-2 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{ width: `${summary.savingsOverallPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold tabular-nums">{summary.savingsOverallPct}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: 3 Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Financial Overview Donut */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(20,33,61,0.04)] border border-blue-100/70">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center">
                <BarChart2 className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] font-bold text-[#14213D]">{t.cards.financialOverview}</h2>
            </div>

            <select
              value={overviewPeriod}
              onChange={(e) => setOverviewPeriod(e.target.value as 'week' | 'month' | 'year')}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#172554] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="month">{t.cards.thisMonth}</option>
              <option value="week">{t.cards.thisWeek}</option>
              <option value="year">{t.cards.thisYear}</option>
            </select>
          </div>

          <DonutChart
            items={summary.categoryBreakdown}
            total={summary.periodExpenseTotal}
            centerLabel={t.cards.totalExpenses}
            currency={cur}
            language={lang}
            emptyText={t.cards.noExpensesPeriod}
          />
        </div>

        {/* Savings Goals Progress */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(20,33,61,0.04)] border border-blue-100/70 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] font-bold text-[#14213D]">{t.cards.goalProgress}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('savings')}
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {t.cards.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {savingsGoals.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
              <p className="text-xs text-[#64748B] mb-3 max-w-[220px]">{t.cards.noGoalsYet}</p>
              <button
                type="button"
                onClick={() => setActivePage('savings')}
                className="px-3.5 py-2 rounded-xl bg-[#EEF4FF] text-[#2563EB] text-xs font-semibold hover:bg-blue-100 cursor-pointer"
              >
                + {t.quickActions.addGoal}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savingsGoals.slice(0, 3).map((goal) => {
                const Icon = getGoalIcon(goal.icon);
                const pct =
                  goal.targetAmount > 0
                    ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                    : 0;
                return (
                  <div key={goal.id} className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#F5F8FF] border border-blue-100/80 text-[#2563EB] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold text-[#14213D] truncate">{goal.name}</div>
                      <div className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                        {formatCurrency(goal.currentAmount, cur, lang, true)} /{' '}
                        {formatCurrency(goal.targetAmount, cur, lang, true)}
                      </div>
                      <div className="flex items-center gap-2.5 mt-1.5">
                        <div className="flex-1 h-2 rounded-full bg-[#EEF4FF] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#14213D] tabular-nums w-8 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Emergency Fund Gauge */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(20,33,61,0.04)] border border-blue-100/70 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] font-bold text-[#14213D] truncate">{t.cards.emergencyFund}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('emergency')}
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.cards.viewDetails}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-4 my-1">
            <RingGauge percentage={summary.emergencyPct} />
            <div className="min-w-0">
              <div className="text-base sm:text-lg font-extrabold text-[#14213D] tabular-nums truncate">
                {formatCurrency(summary.emergencyCurrent, cur, lang, true)}
              </div>
              <div className="text-xs text-[#64748B] tabular-nums mt-0.5">
                {lang === 'id' ? 'dari' : 'of'}{' '}
                {formatCurrency(summary.emergencyTarget, cur, lang, true)}
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-[#FEF9E7] border border-amber-200/70 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-[#172554] leading-relaxed">{t.cards.emergencyGuidance}</p>
          </div>
        </div>
      </div>

      {/* Bottom Row: 3 Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Transactions */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(20,33,61,0.04)] border border-blue-100/70">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] font-bold text-[#14213D]">{t.cards.recentTransactions}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('transactions')}
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {t.cards.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {transactions.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-[#64748B] mb-3">{t.cards.noTxYet}</p>
              <button
                type="button"
                onClick={() => openQuickTransaction('expense')}
                className="px-3.5 py-2 rounded-xl bg-[#EEF4FF] text-[#2563EB] text-xs font-semibold hover:bg-blue-100 cursor-pointer"
              >
                + {t.quickActions.recordExpense}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.slice(0, 4).map((tx) => {
                const Icon = getCategoryIcon(tx.category);
                const isInc = tx.type === 'income';
                const isTransfer = tx.type === 'transfer';
                return (
                  <div
                    key={tx.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-2 group"
                  >
                    <div
                      onClick={() => openQuickTransaction(tx.type, tx)}
                      className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isInc
                            ? 'bg-emerald-50 text-[#16A36A]'
                            : isTransfer
                              ? 'bg-blue-50 text-[#2563EB]'
                              : 'bg-[#EEF4FF] text-[#2563EB]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-[#14213D] truncate group-hover:text-[#2563EB] transition-colors">
                          {tx.description}
                        </div>
                        <div className="text-[11.5px] text-[#64748B] truncate">
                          {formatDateLocalized(tx.date, lang)} · {translateCategory(tx.category, lang)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div
                        className={`text-[13.5px] font-bold tabular-nums ${
                          isInc ? 'text-[#16A36A]' : isTransfer ? 'text-[#2563EB]' : 'text-[#EF4444]'
                        }`}
                      >
                        {isInc ? '+ ' : isTransfer ? '⇄ ' : '- '}
                        {formatCurrency(tx.amount, cur, lang, true)}
                      </div>
                      <button
                        type="button"
                        onClick={() => openQuickTransaction(tx.type, tx)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EEF4FF] cursor-pointer"
                        aria-label={lang === 'id' ? 'Edit transaksi' : 'Edit transaction'}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTransactionAction(tx.id)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 cursor-pointer"
                        aria-label={lang === 'id' ? 'Hapus transaksi' : 'Delete transaction'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Monthly Budget Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(20,33,61,0.04)] border border-blue-100/70 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <h2 className="text-[15px] font-bold text-[#14213D]">{t.cards.monthlyBudget}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('budget')}
                className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {t.cards.viewDetails}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-base sm:text-lg font-extrabold text-[#14213D] tabular-nums">
              {formatCurrency(summary.monthExpenses, cur, lang, true)}{' '}
              <span className="text-sm font-medium text-[#64748B]">
                / {formatCurrency(monthlyLimit, cur, lang, true)}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-3 mb-4">
              <div className="flex-1 h-2.5 rounded-full bg-[#EEF4FF] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    monthlyBudgetPct >= 100
                      ? 'bg-[#EF4444]'
                      : monthlyBudgetPct >= 80
                        ? 'bg-amber-500'
                        : 'bg-[#16A36A]'
                  }`}
                  style={{ width: `${monthlyBudgetPct}%` }}
                />
              </div>
              <span
                className={`px-2 py-0.5 rounded-md text-xs font-bold tabular-nums ${
                  monthlyBudgetPct >= 100
                    ? 'bg-red-50 text-[#EF4444]'
                    : 'bg-emerald-50 text-[#16A36A]'
                }`}
              >
                {monthlyBudgetPct}%
              </span>
            </div>
          </div>

          <WeeklyBarChart
            values={summary.weeklyBars}
            labels={weekLabels}
            currency={cur}
            language={lang}
          />
        </div>

        {/* Financial Tips Card */}
        <div className="lg:col-span-3 relative overflow-hidden rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-[#EFF6FF] via-[#E0ECFF] to-[#DBEAFE] border border-blue-200/70 shadow-[0_4px_20px_rgba(20,33,61,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <h2 className="text-[15px] font-bold text-[#14213D]">{t.cards.financialTips}</h2>
            </div>

            <div className="text-[15px] font-extrabold text-[#14213D] leading-snug mb-2">
              {t.cards.tipHeadline}
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed max-w-[200px]">{t.cards.tipBody}</p>
          </div>

          {/* Clean inline wallet & coins illustration */}
          <div className="flex items-end justify-between gap-2 mt-5">
            <button
              type="button"
              onClick={() => setTipsOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 shadow-sm shadow-blue-500/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.cards.learnMore}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <svg viewBox="0 0 80 72" className="w-16 h-16 shrink-0 -mb-2 -mr-1">
              <circle cx="56" cy="14" r="9" fill="#FBBF24" />
              <circle cx="56" cy="14" r="6" fill="#F59E0B" />
              <circle cx="44" cy="24" r="8" fill="#FCD34D" />
              <rect x="12" y="28" width="54" height="36" rx="9" fill="#2563EB" />
              <rect x="12" y="28" width="54" height="12" rx="6" fill="#3B82F6" />
              <rect x="46" y="40" width="22" height="14" rx="5" fill="#1D4ED8" />
              <circle cx="53" cy="47" r="2.5" fill="#93C5FD" />
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Daily Money & Manual Recording Bar */}
      <div className="bg-white rounded-2xl p-4 sm:px-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <div className="text-xs font-semibold text-[#64748B]">
              {lang === 'id' ? 'Sisa Batas Harian Hari Ini' : "Today's Remaining Daily Limit"}
            </div>
            <div className="text-base font-extrabold text-[#14213D] tabular-nums">
              {formatCurrency(summary.dailyRemaining, cur, lang, true)}{' '}
              <span className="text-xs font-normal text-[#64748B]">
                ({lang === 'id' ? 'dari' : 'of'} {formatCurrency(summary.dailyLimit, cur, lang, true)})
              </span>
            </div>
          </div>
          <div className="text-xs text-[#64748B] max-w-sm">{t.manualNote}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openQuickTransaction('income')}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 text-[#16A36A] text-xs font-bold hover:bg-emerald-100 cursor-pointer"
          >
            + {t.quickActions.recordIncome}
          </button>
          <button
            type="button"
            onClick={() => openQuickTransaction('expense')}
            className="px-3.5 py-2 rounded-xl bg-rose-50 text-[#EF4444] text-xs font-bold hover:bg-rose-100 cursor-pointer"
          >
            + {t.quickActions.recordExpense}
          </button>
          <button
            type="button"
            onClick={() => openQuickTransaction('transfer')}
            className="px-3.5 py-2 rounded-xl bg-[#EEF4FF] text-[#2563EB] text-xs font-bold hover:bg-blue-100 cursor-pointer"
          >
            ⇄ {t.quickActions.internalTransfer}
          </button>
        </div>
      </div>

      <FinancialTipsModal open={tipsOpen} onClose={() => setTipsOpen(false)} />
    </div>
  );
};
