import {
  AssetItem,
  Budget,
  DebtRecord,
  FinancialAccount,
  FinancialReminder,
  FinoraNotification,
  GoalEntry,
  LanguageCode,
  SavingsGoal,
  Transaction,
  UserProfile,
} from '../types/finance';
import { getTodayISO, translateCategory } from './i18n';

export interface AccountBalanceItem {
  account: FinancialAccount;
  balance: number;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface BudgetStatusItem {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
  isWarning: boolean;
  isExceeded: boolean;
}

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#2563EB',
  Transportation: '#8B5CF6',
  Shopping: '#16A36A',
  Entertainment: '#F59E0B',
  Bills: '#0EA5E9',
  Healthcare: '#EC4899',
  Education: '#6366F1',
  Housing: '#14B8A6',
  Other: '#94A3B8',
};

export function getCategoryColor(cat: string): string {
  return CATEGORY_COLORS[cat] || '#64748B';
}

export function isDateInPeriod(dateStr: string, period: 'daily' | 'weekly' | 'monthly', refDateISO: string): boolean {
  if (!dateStr) return false;
  if (period === 'daily') {
    return dateStr === refDateISO;
  }
  if (period === 'monthly') {
    return dateStr.slice(0, 7) === refDateISO.slice(0, 7);
  }
  // weekly: within last 7 days ending on refDateISO (inclusive)
  const ref = new Date(refDateISO + 'T00:00:00');
  const d = new Date(dateStr + 'T00:00:00');
  const diffDays = (ref.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays < 7;
}

export function computeAccountBalances(
  accounts: FinancialAccount[],
  transactions: Transaction[]
): AccountBalanceItem[] {
  return accounts.map((account) => {
    let bal = account.initialBalance;
    for (const tx of transactions) {
      if (tx.type === 'income' && tx.accountId === account.id) {
        bal += tx.amount;
      } else if (tx.type === 'expense' && tx.accountId === account.id) {
        bal -= tx.amount;
      } else if (tx.type === 'transfer') {
        if (tx.accountId === account.id) {
          bal -= tx.amount;
        }
        if (tx.toAccountId === account.id) {
          bal += tx.amount;
        }
      }
    }
    return { account, balance: bal };
  });
}

export function computeFinancialSummary(params: {
  profile: UserProfile;
  accounts: FinancialAccount[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  goalEntries: GoalEntry[];
  debts: DebtRecord[];
  reminders: FinancialReminder[];
  assets: AssetItem[];
  overviewPeriod: 'week' | 'month' | 'year';
  language: LanguageCode;
}) {
  const {
    profile,
    accounts,
    transactions,
    budgets,
    savingsGoals,
    goalEntries,
    debts,
    reminders,
    assets,
    overviewPeriod,
    language,
  } = params;

  const today = getTodayISO();
  const currentMonth = today.slice(0, 7);
  const currentYear = today.slice(0, 4);

  const initialBalance = accounts.reduce((sum, a) => sum + a.initialBalance, 0);

  // Internal transfers NEVER count as income or expenses
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Current Balance = Initial Balance + Total Income - Total Expenses
  const currentBalance = initialBalance + totalIncome - totalExpenses;

  const monthIncome = transactions
    .filter((t) => t.type === 'income' && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthExpenses = transactions
    .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);

  const todayExpenses = transactions
    .filter((t) => t.type === 'expense' && t.date === today)
    .reduce((sum, t) => sum + t.amount, 0);

  const dailyLimit = profile.dailySpendingLimit || 0;
  const dailyRemaining = dailyLimit - todayExpenses;
  const dailyPercent = dailyLimit > 0 ? Math.min(100, Math.round((todayExpenses / dailyLimit) * 100)) : 0;

  const totalSavings = savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalSavingsTarget = savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0);
  const savingsOverallPct =
    totalSavingsTarget > 0 ? Math.min(100, Math.round((totalSavings / totalSavingsTarget) * 100)) : 0;

  const emergencyTarget = profile.emergencyFundTarget || 0;
  const emergencyCurrent = profile.emergencyFundCurrent || 0;
  const emergencyPct =
    emergencyTarget > 0 ? Math.min(100, Math.round((emergencyCurrent / emergencyTarget) * 100)) : 0;

  // Estimate completion date based on average monthly emergency deposit
  const emergencyDeposits = goalEntries.filter((e) => e.scope === 'emergency' && e.type === 'deposit');
  const totalEmergencyDeposited = emergencyDeposits.reduce((s, e) => s + e.amount, 0);
  const distinctMonths = new Set(emergencyDeposits.map((e) => e.date.slice(0, 7))).size || 1;
  const avgMonthlyEmergency = totalEmergencyDeposited / distinctMonths;
  let estimatedCompletionDate: string | null = null;
  if (emergencyTarget > emergencyCurrent && avgMonthlyEmergency > 0) {
    const monthsLeft = Math.ceil((emergencyTarget - emergencyCurrent) / avgMonthlyEmergency);
    const est = new Date();
    est.setMonth(est.getMonth() + monthsLeft);
    estimatedCompletionDate = est.toISOString().slice(0, 10);
  }

  // Overview period filter for donut chart
  const periodExpenses = transactions.filter((t) => {
    if (t.type !== 'expense') return false;
    if (overviewPeriod === 'week') return isDateInPeriod(t.date, 'weekly', today);
    if (overviewPeriod === 'month') return t.date.startsWith(currentMonth);
    return t.date.startsWith(currentYear);
  });

  const periodExpenseTotal = periodExpenses.reduce((s, t) => s + t.amount, 0);
  const categoryMap = new Map<string, number>();
  for (const tx of periodExpenses) {
    categoryMap.set(tx.category, (categoryMap.get(tx.category) || 0) + tx.amount);
  }

  const categoryBreakdown: CategoryBreakdownItem[] = Array.from(categoryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: periodExpenseTotal > 0 ? Math.round((amount / periodExpenseTotal) * 100) : 0,
      color: getCategoryColor(category),
    }));

  // Monthly budget weekly bars (Week 1 to Week 4 of currentMonth)
  const weeklyBars = [0, 0, 0, 0];
  for (const tx of transactions) {
    if (tx.type === 'expense' && tx.date.startsWith(currentMonth)) {
      const day = Number(tx.date.slice(8, 10));
      const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      weeklyBars[idx] += tx.amount;
    }
  }

  // Budgets status
  const budgetStatuses: BudgetStatusItem[] = budgets.map((budget) => {
    const spent = transactions
      .filter((tx) => {
        if (tx.type !== 'expense') return false;
        if (!isDateInPeriod(tx.date, budget.period, today)) return false;
        if (budget.category !== 'All' && tx.category !== budget.category) return false;
        return true;
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
    const remaining = budget.limitAmount - spent;
    const percentage = budget.limitAmount > 0 ? Math.round((spent / budget.limitAmount) * 100) : 0;
    return {
      budget,
      spent,
      remaining,
      percentage,
      isWarning: percentage >= budget.alertThreshold && percentage < 100,
      isExceeded: percentage >= 100,
    };
  });

  // Assets & Liabilities
  const totalAssets = assets
    .filter((a) => a.kind === 'asset')
    .reduce((sum, a) => sum + a.value, 0);
  const totalLiabilities = assets
    .filter((a) => a.kind === 'liability')
    .reduce((sum, a) => sum + a.value, 0);
  const netWorth = totalAssets - totalLiabilities;

  // Debt totals
  const totalBorrowedRemaining = debts
    .filter((d) => d.direction === 'borrowed' && d.status === 'active')
    .reduce((sum, d) => sum + d.remainingAmount, 0);
  const totalLentRemaining = debts
    .filter((d) => d.direction === 'lent' && d.status === 'active')
    .reduce((sum, d) => sum + d.remainingAmount, 0);

  // Notifications
  const notifications: FinoraNotification[] = [];
  if (dailyLimit > 0 && todayExpenses >= dailyLimit) {
    notifications.push({
      id: 'daily-limit-exceeded',
      title: language === 'id' ? 'Batas Harian Terlewati' : 'Daily Limit Exceeded',
      message:
        language === 'id'
          ? 'Pengeluaran hari ini sudah melebihi batas harian yang kamu tentukan.'
          : 'Your spending today has exceeded your daily spending limit.',
      severity: 'danger',
      date: today,
      targetPage: 'budget',
    });
  } else if (dailyLimit > 0 && todayExpenses >= dailyLimit * 0.8) {
    notifications.push({
      id: 'daily-limit-warning',
      title: language === 'id' ? 'Mendekati Batas Harian' : 'Approaching Daily Limit',
      message:
        language === 'id'
          ? `Kamu sudah memakai ${dailyPercent}% dari batas pengeluaran harian.`
          : `You have used ${dailyPercent}% of today's daily spending limit.`,
      severity: 'warning',
      date: today,
      targetPage: 'budget',
    });
  }

  for (const bs of budgetStatuses) {
    if (bs.isExceeded || bs.isWarning) {
      notifications.push({
        id: `budget-${bs.budget.id}`,
        title: bs.isExceeded
          ? language === 'id'
            ? `Anggaran ${bs.budget.name} Terlampaui`
            : `${bs.budget.name} Exceeded`
          : language === 'id'
            ? `Peringatan Anggaran: ${bs.budget.name}`
            : `Budget Alert: ${bs.budget.name}`,
        message:
          language === 'id'
            ? `${translateCategory(bs.budget.category, 'id')} mencapai ${bs.percentage}% dari batas.`
            : `${translateCategory(bs.budget.category, 'en')} reached ${bs.percentage}% of its limit.`,
        severity: bs.isExceeded ? 'danger' : 'warning',
        date: today,
        targetPage: 'budget',
      });
    }
  }

  const upcomingReminders = reminders.filter((r) => !r.completed && r.date >= today);
  for (const r of upcomingReminders.slice(0, 3)) {
    const diff =
      (new Date(r.date + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) /
      (1000 * 60 * 60 * 24);
    if (diff <= 7) {
      notifications.push({
        id: `rem-${r.id}`,
        title: r.title,
        message:
          language === 'id'
            ? `Jatuh tempo pada ${r.date}`
            : `Scheduled for ${r.date}`,
        severity: diff <= 2 ? 'warning' : 'info',
        date: r.date,
        targetPage: 'calendar',
      });
    }
  }

  const accountBalances = computeAccountBalances(accounts, transactions);

  return {
    today,
    currentMonth,
    initialBalance,
    totalIncome,
    totalExpenses,
    currentBalance,
    monthIncome,
    monthExpenses,
    todayExpenses,
    dailyLimit,
    dailyRemaining,
    dailyPercent,
    totalSavings,
    totalSavingsTarget,
    savingsOverallPct,
    emergencyTarget,
    emergencyCurrent,
    emergencyPct,
    estimatedCompletionDate,
    periodExpenseTotal,
    categoryBreakdown,
    weeklyBars,
    budgetStatuses,
    totalAssets,
    totalLiabilities,
    netWorth,
    totalBorrowedRemaining,
    totalLentRemaining,
    accountBalances,
    notifications,
  };
}
