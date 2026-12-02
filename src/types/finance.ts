export type LanguageCode = 'en' | 'id';

export type CurrencyCode = 'USD' | 'IDR' | 'EUR' | 'GBP' | 'JPY' | 'SGD' | 'AUD';

export type NavPage =
  | 'dashboard'
  | 'transactions'
  | 'budget'
  | 'savings'
  | 'emergency'
  | 'debt'
  | 'reports'
  | 'calendar'
  | 'assets'
  | 'ai'
  | 'settings';

export type AccountType = 'cash' | 'bank' | 'ewallet' | 'other';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type BudgetPeriod = 'daily' | 'weekly' | 'monthly';
export type GoalScope = 'savings' | 'emergency';
export type EntryType = 'deposit' | 'withdrawal';
export type DebtDirection = 'borrowed' | 'lent';
export type DebtStatus = 'active' | 'paid';
export type ReminderType = 'bill' | 'deadline' | 'milestone' | 'budget' | 'reminder';
export type AssetKind = 'asset' | 'liability';
export type AssetCategory =
  | 'cash'
  | 'bank'
  | 'savings'
  | 'investment'
  | 'property'
  | 'other'
  | 'loan'
  | 'credit_card';

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  language: LanguageCode;
  currency: CurrencyCode;
  dailySpendingLimit: number;
  monthlyBudgetLimit: number;
  emergencyFundTarget: number;
  emergencyFundCurrent: number;
  monthlyEssentialExpense: number;
  aiConsent: boolean;
  onboardingCompleted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FinancialAccount {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  color?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  notes?: string;
  date: string; // YYYY-MM-DD
  accountId: string;
  toAccountId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Budget {
  id: string;
  userId: string;
  name: string;
  period: BudgetPeriod;
  category: string; // 'All' or category key
  limitAmount: number;
  alertThreshold: number; // percentage 10-100
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  icon: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GoalEntry {
  id: string;
  userId: string;
  scope: GoalScope;
  goalId?: string;
  type: EntryType;
  amount: number;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt?: unknown;
}

export interface DebtRecord {
  id: string;
  userId: string;
  direction: DebtDirection;
  personOrEntity: string;
  description: string;
  totalAmount: number;
  remainingAmount: number;
  installmentAmount: number;
  dueDate: string; // YYYY-MM-DD
  status: DebtStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DebtPayment {
  id: string;
  userId: string;
  debtId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt?: unknown;
}

export interface FinancialReminder {
  id: string;
  userId: string;
  title: string;
  type: ReminderType;
  date: string; // YYYY-MM-DD
  amount?: number;
  completed: boolean;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AssetItem {
  id: string;
  userId: string;
  kind: AssetKind;
  category: AssetCategory;
  name: string;
  value: number;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FinoraNotification {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'success' | 'danger';
  date: string;
  targetPage: NavPage;
}

export const INCOME_CATEGORIES = ['Salary', 'Allowance', 'Business', 'Gifts', 'Other'] as const;

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transportation',
  'Shopping',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills',
  'Housing',
  'Other',
] as const;

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; locale: string; name: string; decimals: number }
> = {
  USD: { symbol: '$', locale: 'en-US', name: 'US Dollar (USD)', decimals: 2 },
  IDR: { symbol: 'Rp', locale: 'id-ID', name: 'Indonesian Rupiah (IDR)', decimals: 0 },
  EUR: { symbol: '€', locale: 'de-DE', name: 'Euro (EUR)', decimals: 2 },
  GBP: { symbol: '£', locale: 'en-GB', name: 'British Pound (GBP)', decimals: 2 },
  JPY: { symbol: '¥', locale: 'ja-JP', name: 'Japanese Yen (JPY)', decimals: 0 },
  SGD: { symbol: 'S$', locale: 'en-SG', name: 'Singapore Dollar (SGD)', decimals: 2 },
  AUD: { symbol: 'A$', locale: 'en-AU', name: 'Australian Dollar (AUD)', decimals: 2 },
};
