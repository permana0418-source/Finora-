import {
  AssetItem,
  Budget,
  DebtPayment,
  DebtRecord,
  FinancialAccount,
  FinancialReminder,
  GoalEntry,
  LanguageCode,
  SavingsGoal,
  Transaction,
  UserProfile,
} from '../types/finance';
import { getTodayISO } from './i18n';

export interface FinanceDataset {
  profile: UserProfile;
  accounts: FinancialAccount[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  goalEntries: GoalEntry[];
  debts: DebtRecord[];
  debtPayments: DebtPayment[];
  reminders: FinancialReminder[];
  assets: AssetItem[];
}

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function daysAheadISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function currentMonthDayISO(day: number): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const maxDay = new Date(y, now.getMonth() + 1, 0).getDate();
  const clamped = Math.min(day, maxDay);
  return `${y}-${m}-${String(clamped).padStart(2, '0')}`;
}

export function createZeroStartDataset(
  uid: string,
  displayName: string,
  email?: string,
  language: LanguageCode = 'id'
): FinanceDataset {
  return {
    profile: {
      uid,
      displayName: displayName || (language === 'id' ? 'Pengguna FINORA' : 'FINORA User'),
      email,
      language,
      currency: 'IDR',
      dailySpendingLimit: 0,
      monthlyBudgetLimit: 0,
      emergencyFundTarget: 0,
      emergencyFundCurrent: 0,
      monthlyEssentialExpense: 0,
      aiConsent: true,
      onboardingCompleted: false,
    },
    accounts: [
      {
        id: 'acc_cash',
        userId: uid,
        name: language === 'id' ? 'Uang Tunai' : 'Cash Wallet',
        type: 'cash',
        initialBalance: 0,
        color: '#16A36A',
      },
      {
        id: 'acc_bank',
        userId: uid,
        name: language === 'id' ? 'Rekening Bank' : 'Bank Account',
        type: 'bank',
        initialBalance: 0,
        color: '#2563EB',
      },
    ],
    transactions: [],
    budgets: [],
    savingsGoals: [],
    goalEntries: [],
    debts: [],
    debtPayments: [],
    reminders: [],
    assets: [],
  };
}

export function createRealisticDemoDataset(uid = 'demo-user', language: LanguageCode = 'id'): FinanceDataset {
  const today = getTodayISO();
  const isId = language === 'id';

  return {
    profile: {
      uid,
      displayName: 'Zaki Permana',
      email: 'demo@finora.app',
      language,
      currency: 'IDR',
      dailySpendingLimit: 150000,
      monthlyBudgetLimit: 4000000,
      emergencyFundTarget: 1500000,
      emergencyFundCurrent: 1000000,
      monthlyEssentialExpense: 500000,
      aiConsent: true,
      onboardingCompleted: true,
    },
    accounts: [
      {
        id: 'acc_bank',
        userId: uid,
        name: isId ? 'Rekening Bank' : 'Primary Bank',
        type: 'bank',
        initialBalance: 0,
        color: '#2563EB',
      },
      {
        id: 'acc_cash',
        userId: uid,
        name: isId ? 'Uang Tunai' : 'Cash Wallet',
        type: 'cash',
        initialBalance: 0,
        color: '#16A36A',
      },
      {
        id: 'acc_ewallet',
        userId: uid,
        name: isId ? 'Dompet Digital' : 'E-Wallet',
        type: 'ewallet',
        initialBalance: 0,
        color: '#8B5CF6',
      },
    ],
    transactions: [
      {
        id: 'tx_1',
        userId: uid,
        type: 'income',
        amount: 4000000,
        category: 'Salary',
        description: isId ? 'Gaji Bulanan' : 'Monthly Salary',
        notes: isId ? 'Pemasukan rutin bulan ini' : 'Regular monthly paycheck',
        date: currentMonthDayISO(1),
        accountId: 'acc_bank',
      },
      {
        id: 'tx_2',
        userId: uid,
        type: 'expense',
        amount: 25000,
        category: 'Food',
        description: isId ? 'Makan Siang' : 'Lunch',
        date: today,
        accountId: 'acc_cash',
      },
      {
        id: 'tx_3',
        userId: uid,
        type: 'expense',
        amount: 100000,
        category: 'Transportation',
        description: isId ? 'Bensin' : 'Fuel',
        date: daysAgoISO(1),
        accountId: 'acc_ewallet',
      },
      {
        id: 'tx_4',
        userId: uid,
        type: 'expense',
        amount: 350000,
        category: 'Shopping',
        description: isId ? 'Belanja Kebutuhan' : 'Groceries & Essentials',
        date: daysAgoISO(2),
        accountId: 'acc_bank',
      },
      {
        id: 'tx_5',
        userId: uid,
        type: 'expense',
        amount: 587500,
        category: 'Food',
        description: isId ? 'Belanja Bahan Makanan' : 'Weekly Grocery Market',
        date: currentMonthDayISO(5),
        accountId: 'acc_bank',
      },
      {
        id: 'tx_6',
        userId: uid,
        type: 'expense',
        amount: 262500,
        category: 'Entertainment',
        description: isId ? 'Hiburan & Streaming' : 'Cinema & Streaming',
        date: currentMonthDayISO(8),
        accountId: 'acc_ewallet',
      },
      {
        id: 'tx_7',
        userId: uid,
        type: 'expense',
        amount: 337500,
        category: 'Transportation',
        description: isId ? 'Transportasi Bulanan' : 'Monthly Transit',
        date: currentMonthDayISO(10),
        accountId: 'acc_bank',
      },
      {
        id: 'tx_8',
        userId: uid,
        type: 'expense',
        amount: 87500,
        category: 'Other',
        description: isId ? 'Keperluan Lainnya' : 'Other Expenses',
        date: currentMonthDayISO(12),
        accountId: 'acc_cash',
      },
      {
        id: 'tx_9',
        userId: uid,
        type: 'income',
        amount: 200000,
        category: 'Business',
        description: isId ? 'Bonus Proyek' : 'Project Bonus',
        date: currentMonthDayISO(9),
        accountId: 'acc_bank',
      },
      {
        id: 'tx_10',
        userId: uid,
        type: 'transfer',
        amount: 300000,
        category: 'Transfer',
        description: isId ? 'Tarik Tunai dari Bank' : 'Move Bank to Cash',
        date: daysAgoISO(3),
        accountId: 'acc_bank',
        toAccountId: 'acc_cash',
      },
    ],
    budgets: [
      {
        id: 'bud_1',
        userId: uid,
        name: isId ? 'Anggaran Makan Bulanan' : 'Monthly Food Budget',
        period: 'monthly',
        category: 'Food',
        limitAmount: 1000000,
        alertThreshold: 80,
      },
      {
        id: 'bud_2',
        userId: uid,
        name: isId ? 'Transportasi Bulanan' : 'Monthly Transit',
        period: 'monthly',
        category: 'Transportation',
        limitAmount: 600000,
        alertThreshold: 80,
      },
    ],
    savingsGoals: [
      {
        id: 'goal_1',
        userId: uid,
        name: isId ? 'Beli HP Baru' : 'New Smartphone',
        icon: 'smartphone',
        targetAmount: 5000000,
        currentAmount: 2000000,
        deadline: daysAheadISO(90),
      },
      {
        id: 'goal_2',
        userId: uid,
        name: isId ? 'Liburan ke Jepang' : 'Vacation to Japan',
        icon: 'plane',
        targetAmount: 10000000,
        currentAmount: 1500000,
        deadline: daysAheadISO(240),
      },
      {
        id: 'goal_3',
        userId: uid,
        name: isId ? 'Biaya Pendidikan' : 'Education Fund',
        icon: 'graduation',
        targetAmount: 3000000,
        currentAmount: 500000,
        deadline: daysAheadISO(180),
      },
    ],
    goalEntries: [
      {
        id: 'ge_1',
        userId: uid,
        scope: 'savings',
        goalId: 'goal_1',
        type: 'deposit',
        amount: 2000000,
        date: daysAgoISO(10),
        notes: isId ? 'Setoran awal' : 'Initial deposit',
      },
      {
        id: 'ge_2',
        userId: uid,
        scope: 'emergency',
        type: 'deposit',
        amount: 1000000,
        date: daysAgoISO(12),
        notes: isId ? 'Setoran dana darurat' : 'Emergency contribution',
      },
    ],
    debts: [
      {
        id: 'debt_1',
        userId: uid,
        direction: 'borrowed',
        personOrEntity: isId ? 'Cicilan Laptop' : 'Laptop Installment',
        description: isId ? 'Cicilan 0% perangkat kerja' : '0% workstation installment',
        totalAmount: 2400000,
        remainingAmount: 1200000,
        installmentAmount: 400000,
        dueDate: daysAheadISO(6),
        status: 'active',
      },
    ],
    debtPayments: [],
    reminders: [
      {
        id: 'rem_1',
        userId: uid,
        title: isId ? 'Tagihan Internet Rumah' : 'Home Internet Bill',
        type: 'bill',
        date: daysAheadISO(4),
        amount: 350000,
        completed: false,
      },
    ],
    assets: [
      {
        id: 'ast_1',
        userId: uid,
        kind: 'asset',
        category: 'bank',
        name: isId ? 'Saldo Rekening Bank' : 'Primary Bank Balance',
        value: 2450000,
      },
      {
        id: 'ast_2',
        userId: uid,
        kind: 'liability',
        category: 'loan',
        name: isId ? 'Sisa Cicilan Laptop' : 'Remaining Installment',
        value: 1200000,
      },
    ],
  };
}
