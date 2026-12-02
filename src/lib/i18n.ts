import { CURRENCY_CONFIG, CurrencyCode, LanguageCode } from '../types/finance';

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  language: LanguageCode,
  compact = false
): string {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.USD;
  const safeVal = Number.isFinite(amount) ? amount : 0;

  if (currency === 'IDR') {
    const abs = Math.abs(Math.round(safeVal));
    const formatted = new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 0,
    }).format(abs);
    return `${safeVal < 0 ? '-' : ''}Rp ${formatted}`;
  }

  try {
    return new Intl.NumberFormat(language === 'id' ? 'id-ID' : cfg.locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: compact ? 0 : cfg.decimals,
      maximumFractionDigits: cfg.decimals,
    }).format(safeVal);
  } catch {
    return `${cfg.symbol}${safeVal.toFixed(cfg.decimals)}`;
  }
}

export function formatDateLocalized(dateStr: string, language: LanguageCode, includeWeekday = false): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-US', {
    weekday: includeWeekday ? 'long' : undefined,
    day: 'numeric',
    month: includeWeekday ? 'long' : 'short',
    year: 'numeric',
  }).format(d);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const CATEGORY_LABELS: Record<LanguageCode, Record<string, string>> = {
  en: {
    Salary: 'Salary',
    Allowance: 'Allowance',
    Business: 'Business',
    Gifts: 'Gifts',
    Food: 'Food & Dining',
    Transportation: 'Transportation',
    Shopping: 'Shopping',
    Education: 'Education',
    Entertainment: 'Entertainment',
    Healthcare: 'Healthcare',
    Bills: 'Bills & Utilities',
    Housing: 'Housing',
    Other: 'Other',
    Transfer: 'Internal Transfer',
    All: 'All Categories',
  },
  id: {
    Salary: 'Gaji',
    Allowance: 'Uang Saku',
    Business: 'Bisnis',
    Gifts: 'Hadiah',
    Food: 'Makanan & Minuman',
    Transportation: 'Transportasi',
    Shopping: 'Belanja',
    Education: 'Pendidikan',
    Entertainment: 'Hiburan',
    Healthcare: 'Kesehatan',
    Bills: 'Tagihan',
    Housing: 'Tempat Tinggal',
    Other: 'Lainnya',
    Transfer: 'Transfer Internal',
    All: 'Semua Kategori',
  },
};

export function translateCategory(cat: string, language: LanguageCode): string {
  return CATEGORY_LABELS[language][cat] || cat;
}

export const COPY = {
  en: {
    brandTagline: 'Personal Finance Manager',
    promoTitle: 'FINORA',
    promoSub: 'Take Control of Your Money.',
    searchPlaceholder: 'Search transactions, categories, or features...',
    greetingPrefix: 'Hello',
    greetingSub: 'Manage your money wiser today.',
    stayMotivated: 'Stay on track today!',
    nav: {
      dashboard: 'Dashboard',
      transactions: 'Transactions',
      budget: 'Budget',
      savings: 'Savings',
      emergency: 'Emergency Fund',
      debt: 'Debt Manager',
      reports: 'Reports',
      calendar: 'Calendar',
      assets: 'Assets & Net Worth',
      ai: 'FINORA AI',
      settings: 'Settings',
    },
    cards: {
      currentBalance: 'Current Balance',
      totalIncome: 'Total Income',
      totalExpenses: 'Total Expenses',
      totalSavings: 'Total Savings',
      financialOverview: 'Financial Overview',
      goalProgress: 'Savings Goals',
      emergencyFund: 'Emergency Fund',
      recentTransactions: 'Recent Transactions',
      monthlyBudget: 'Monthly Budget',
      financialTips: 'Financial Tips',
      viewAll: 'View All',
      viewDetails: 'View Details',
      thisMonth: 'This Month',
      thisWeek: 'This Week',
      thisYear: 'This Year',
      emergencyGuidance: 'Ideally, an emergency fund covers 3–6 months of essential living expenses.',
      tipHeadline: 'Record small expenses too!',
      tipBody: 'Small daily purchases add up quickly. Tracking them keeps your monthly budget accurate.',
      learnMore: 'Learn More',
      noExpensesPeriod: 'No expenses recorded in this period yet.',
      noGoalsYet: 'No savings goals yet. Create your first goal to track progress.',
      noTxYet: 'No transactions yet. Record income, expenses, or internal transfers.',
    },
    quickActions: {
      recordIncome: 'Record Income',
      recordExpense: 'Record Expense',
      internalTransfer: 'Internal Transfer',
      addGoal: 'New Savings Goal',
    },
    manualNote: 'Manual tracking only — FINORA never holds funds or connects to bank accounts.',
    demoBadge: 'Demo Preview Mode — Sign in with Google to save permanently to your private cloud.',
    signIn: 'Sign In',
    getStarted: 'Get Started Free',
  },
  id: {
    brandTagline: 'Manajer Keuangan Pribadi',
    promoTitle: 'FINORA',
    promoSub: 'Kendalikan Uangmu.',
    searchPlaceholder: 'Cari transaksi, kategori, atau fitur...',
    greetingPrefix: 'Halo',
    greetingSub: 'Kelola keuanganmu dengan lebih bijak hari ini.',
    stayMotivated: 'Semangat hari ini!',
    nav: {
      dashboard: 'Beranda',
      transactions: 'Transaksi',
      budget: 'Anggaran',
      savings: 'Tabungan',
      emergency: 'Dana Darurat',
      debt: 'Utang',
      reports: 'Laporan',
      calendar: 'Kalender',
      assets: 'Aset & Kekayaan',
      ai: 'FINORA AI',
      settings: 'Pengaturan',
    },
    cards: {
      currentBalance: 'Saldo Saat Ini',
      totalIncome: 'Total Pemasukan',
      totalExpenses: 'Total Pengeluaran',
      totalSavings: 'Tabungan',
      financialOverview: 'Ringkasan Keuangan',
      goalProgress: 'Progress Tujuan',
      emergencyFund: 'Dana Darurat',
      recentTransactions: 'Transaksi Terbaru',
      monthlyBudget: 'Anggaran Bulanan',
      financialTips: 'Tips Finansial',
      viewAll: 'Lihat Semua',
      viewDetails: 'Lihat Detail',
      thisMonth: 'Bulan Ini',
      thisWeek: 'Minggu Ini',
      thisYear: 'Tahun Ini',
      emergencyGuidance: 'Idealnya, dana darurat mencukupi 3–6 bulan pengeluaran pokok.',
      tipHeadline: 'Catat pengeluaran kecil juga!',
      tipBody: 'Pengeluaran kecil yang sering terjadi bisa berdampak besar pada keuanganmu.',
      learnMore: 'Pelajari Lebih Lanjut',
      noExpensesPeriod: 'Belum ada pengeluaran tercatat di periode ini.',
      noGoalsYet: 'Belum ada tujuan tabungan. Buat target pertamamu sekarang.',
      noTxYet: 'Belum ada transaksi. Catat pemasukan, pengeluaran, atau transfer internal.',
    },
    quickActions: {
      recordIncome: 'Catat Pemasukan',
      recordExpense: 'Catat Pengeluaran',
      internalTransfer: 'Transfer Internal',
      addGoal: 'Target Baru',
    },
    manualNote: 'Pencatatan manual — FINORA tidak menyimpan dana atau terhubung ke rekening bank.',
    demoBadge: 'Mode Pratinjau Demo — Masuk dengan Google untuk menyimpan permanen ke cloud pribadi.',
    signIn: 'Masuk',
    getStarted: 'Mulai Gratis',
  },
} as const;
