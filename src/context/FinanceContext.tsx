import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { deleteDoc, doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from '../lib/firebase';
import {
  clearAllUserSubcollections,
  createOrEnsureUserProfile,
  recordDebtPaymentInFirestore,
  recordGoalEntryInFirestore,
  removeAccount,
  removeAssetItem,
  removeBudget,
  removeDebtRecord,
  removeReminder,
  removeSavingsGoal,
  removeTransaction,
  saveAccount,
  saveAssetItem,
  saveBudget,
  saveDebtRecord,
  saveReminder,
  saveSavingsGoal,
  saveTransaction,
  seedDatasetToFirestore,
  subscribeUserFinanceData,
  toggleReminderCompleted,
  updateUserProfileFields,
} from '../lib/firestoreService';
import { createRealisticDemoDataset, createZeroStartDataset, FinanceDataset } from '../lib/demoData';
import { computeFinancialSummary } from '../lib/financeMath';
import {
  AssetItem,
  Budget,
  CurrencyCode,
  DebtPayment,
  DebtRecord,
  FinancialAccount,
  FinancialReminder,
  GoalEntry,
  LanguageCode,
  NavPage,
  SavingsGoal,
  Transaction,
  TransactionType,
  UserProfile,
} from '../types/finance';

const DEMO_STORAGE_KEY = 'finora_demo_dataset_v2';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface FinanceContextValue {
  user: User | null;
  authReady: boolean;
  isDemoMode: boolean;
  inWorkspace: boolean;
  enterDemoWorkspace: () => void;
  exitToLanding: () => void;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  overviewPeriod: 'week' | 'month' | 'year';
  setOverviewPeriod: (p: 'week' | 'month' | 'year') => void;
  quickModal: { open: boolean; type: TransactionType; editTx?: Transaction | null };
  openQuickTransaction: (type?: TransactionType, editTx?: Transaction | null) => void;
  closeQuickTransaction: () => void;
  authModal: { open: boolean; mode: 'login' | 'register' | 'reset' };
  openAuthModal: (mode?: 'login' | 'register' | 'reset') => void;
  closeAuthModal: () => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (v: boolean) => void;
  balanceModalOpen: boolean;
  setBalanceModalOpen: (v: boolean) => void;
  txTypePreset: 'all' | 'income' | 'expense' | 'transfer';
  setTxTypePreset: (t: 'all' | 'income' | 'expense' | 'transfer') => void;

  // Data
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
  summary: ReturnType<typeof computeFinancialSummary>;
  dataLoading: boolean;

  // Notifications / Toasts
  toasts: ToastItem[];
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Auth actions
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  sendResetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteCurrentAccount: () => Promise<void>;

  // CRUD actions
  updatePreferences: (updates: Partial<Omit<UserProfile, 'uid' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  saveAccountAction: (data: Omit<FinancialAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteAccountAction: (accountId: string) => Promise<void>;
  saveTransactionAction: (data: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteTransactionAction: (txId: string) => Promise<void>;
  saveBudgetAction: (data: Omit<Budget, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteBudgetAction: (budgetId: string) => Promise<void>;
  saveSavingsGoalAction: (data: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteSavingsGoalAction: (goalId: string) => Promise<void>;
  recordGoalEntryAction: (params: {
    scope: 'savings' | 'emergency';
    goalId?: string;
    type: 'deposit' | 'withdrawal';
    amount: number;
    date: string;
    notes?: string;
  }) => Promise<void>;
  saveDebtAction: (data: Omit<DebtRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  recordDebtPaymentAction: (debt: DebtRecord, amount: number, date: string, notes?: string) => Promise<void>;
  deleteDebtAction: (debtId: string) => Promise<void>;
  saveReminderAction: (data: Omit<FinancialReminder, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  toggleReminderAction: (reminderId: string, completed: boolean) => Promise<void>;
  deleteReminderAction: (reminderId: string) => Promise<void>;
  saveAssetAction: (data: Omit<AssetItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteAssetAction: (assetId: string) => Promise<void>;
  loadDemoDataAction: () => Promise<void>;
  resetToZeroAction: () => Promise<void>;
  completeManualOnboarding: (entries: Array<{ name: string; type: 'cash' | 'bank' | 'ewallet'; balance: number }>, currency: CurrencyCode, language: LanguageCode) => Promise<void>;
  exportData: (format: 'json' | 'csv') => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function loadStoredDemo(): FinanceDataset {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FinanceDataset;
      if (parsed && parsed.profile && Array.isArray(parsed.accounts)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return createZeroStartDataset('demo-user', 'Pengguna FINORA', undefined, 'id');
}

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [inWorkspace, setInWorkspace] = useState(false);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [overviewPeriod, setOverviewPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [quickModal, setQuickModal] = useState<{ open: boolean; type: TransactionType; editTx?: Transaction | null }>({
    open: false,
    type: 'expense',
    editTx: null,
  });
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'login' | 'register' | 'reset' }>({
    open: false,
    mode: 'login',
  });
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [balanceModalOpen, setBalanceModalOpen] = useState(false);
  const [txTypePreset, setTxTypePreset] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [dataLoading, setDataLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Demo state
  const [demoData, setDemoData] = useState<FinanceDataset>(() => loadStoredDemo());

  // Live Firestore state
  const [fsProfile, setFsProfile] = useState<UserProfile | null>(null);
  const [fsAccounts, setFsAccounts] = useState<FinancialAccount[]>([]);
  const [fsTransactions, setFsTransactions] = useState<Transaction[]>([]);
  const [fsBudgets, setFsBudgets] = useState<Budget[]>([]);
  const [fsSavingsGoals, setFsSavingsGoals] = useState<SavingsGoal[]>([]);
  const [fsGoalEntries, setFsGoalEntries] = useState<GoalEntry[]>([]);
  const [fsDebts, setFsDebts] = useState<DebtRecord[]>([]);
  const [fsDebtPayments, setFsDebtPayments] = useState<DebtPayment[]>([]);
  const [fsReminders, setFsReminders] = useState<FinancialReminder[]>([]);
  const [fsAssets, setFsAssets] = useState<AssetItem[]>([]);

  const isDemoMode = !user;

  const notify = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).slice(2, 10);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Persist demo changes to localStorage
  useEffect(() => {
    if (isDemoMode) {
      try {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoData));
      } catch {
        // ignore quota errors
      }
    }
  }, [demoData, isDemoMode]);

  // Test Firestore connectivity on boot
  useEffect(() => {
    testConnection().catch(() => {});
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setInWorkspace(true);
        setDataLoading(true);
        try {
          const snap = await getDoc(doc(db, 'users', currentUser.uid));
          if (!snap.exists()) {
            const zero = createZeroStartDataset(
              currentUser.uid,
              currentUser.displayName || currentUser.email?.split('@')[0] || 'FINORA User',
              currentUser.email || undefined,
              demoData.profile.language
            );
            await seedDatasetToFirestore(currentUser.uid, {
              ...zero,
              profile: { ...zero.profile, onboardingCompleted: false },
            });
            setOnboardingOpen(true);
          } else {
            const p = snap.data() as UserProfile;
            if (!p.onboardingCompleted) {
              setOnboardingOpen(true);
            }
          }
        } catch (err) {
          console.error('Profile initialization error:', err);
        } finally {
          setDataLoading(false);
        }
      }
    });
    return () => unsub();
  }, []);

  // Firestore real-time subscriptions when authenticated
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeUserFinanceData(user.uid, {
      onProfile: (p) => setFsProfile(p),
      onAccounts: (a) => setFsAccounts(a),
      onTransactions: (t) => setFsTransactions(t),
      onBudgets: (b) => setFsBudgets(b),
      onSavingsGoals: (g) => setFsSavingsGoals(g),
      onGoalEntries: (ge) => setFsGoalEntries(ge),
      onDebts: (d) => setFsDebts(d),
      onDebtPayments: (dp) => setFsDebtPayments(dp),
      onReminders: (r) => setFsReminders(r),
      onAssets: (ast) => setFsAssets(ast),
    });
    return () => unsub();
  }, [user]);

  const profile: UserProfile = useMemo(() => {
    if (isDemoMode) return demoData.profile;
    return (
      fsProfile ||
      createZeroStartDataset(
        user?.uid || 'user',
        user?.displayName || 'FINORA User',
        user?.email || undefined,
        'id'
      ).profile
    );
  }, [isDemoMode, demoData.profile, fsProfile, user]);

  const accounts = isDemoMode ? demoData.accounts : fsAccounts;
  const transactions = useMemo(() => {
    const list = isDemoMode ? demoData.transactions : fsTransactions;
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [isDemoMode, demoData.transactions, fsTransactions]);
  const budgets = isDemoMode ? demoData.budgets : fsBudgets;
  const savingsGoals = isDemoMode ? demoData.savingsGoals : fsSavingsGoals;
  const goalEntries = useMemo(() => {
    const list = isDemoMode ? demoData.goalEntries : fsGoalEntries;
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [isDemoMode, demoData.goalEntries, fsGoalEntries]);
  const debts = isDemoMode ? demoData.debts : fsDebts;
  const debtPayments = useMemo(() => {
    const list = isDemoMode ? demoData.debtPayments : fsDebtPayments;
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [isDemoMode, demoData.debtPayments, fsDebtPayments]);
  const reminders = useMemo(() => {
    const list = isDemoMode ? demoData.reminders : fsReminders;
    return [...list].sort((a, b) => a.date.localeCompare(b.date));
  }, [isDemoMode, demoData.reminders, fsReminders]);
  const assets = isDemoMode ? demoData.assets : fsAssets;

  const summary = useMemo(
    () =>
      computeFinancialSummary({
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
        language: profile.language,
      }),
    [profile, accounts, transactions, budgets, savingsGoals, goalEntries, debts, reminders, assets, overviewPeriod]
  );

  const openQuickTransaction = useCallback((type: TransactionType = 'expense', editTx: Transaction | null = null) => {
    setQuickModal({ open: true, type, editTx });
  }, []);

  const closeQuickTransaction = useCallback(() => {
    setQuickModal((prev) => ({ ...prev, open: false, editTx: null }));
  }, []);

  const openAuthModal = useCallback((mode: 'login' | 'register' | 'reset' = 'login') => {
    setAuthModal({ open: true, mode });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const enterDemoWorkspace = useCallback(() => {
    setInWorkspace(true);
    setActivePage('dashboard');
  }, []);

  const exitToLanding = useCallback(() => {
    setInWorkspace(false);
  }, []);

  // Auth methods
  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      closeAuthModal();
      setInWorkspace(true);
      notify(profile.language === 'id' ? 'Berhasil masuk dengan Google!' : 'Signed in with Google!', 'success');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      const msg =
        code === 'auth/unauthorized-domain'
          ? profile.language === 'id'
            ? `Domain "${host}" belum ditambahkan ke Firebase Authentication → Settings → Authorized domains.`
            : `Domain "${host}" is not yet listed in Firebase Authentication → Settings → Authorized domains.`
          : err instanceof Error
            ? err.message
            : 'Google sign-in failed.';
      notify(msg, 'error');
      throw new Error(msg);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      closeAuthModal();
      setInWorkspace(true);
      notify(profile.language === 'id' ? 'Selamat datang kembali!' : 'Welcome back to FINORA!', 'success');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). Please use Google Sign-In or enable Email/Password.'
        );
      }
      throw err;
    }
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      const zero = createZeroStartDataset(cred.user.uid, name.trim() || 'FINORA User', email.trim(), profile.language);
      await createOrEnsureUserProfile({ ...zero.profile, onboardingCompleted: false });
      closeAuthModal();
      setInWorkspace(true);
      setOnboardingOpen(true);
      notify(profile.language === 'id' ? 'Akun berhasil dibuat!' : 'Account created!', 'success');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'Email/Password registration is not enabled in Firebase Console (Authentication → Sign-in method). Please use Google Sign-In or enable Email/Password.'
        );
      }
      throw err;
    }
  };

  const sendResetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
    notify(
      profile.language === 'id'
        ? 'Tautan reset kata sandi telah dikirim ke email Anda.'
        : 'Password reset link sent to your email.',
      'info'
    );
  };

  const logout = async () => {
    await signOut(auth);
    setFsProfile(null);
    setFsAccounts([]);
    setFsTransactions([]);
    setFsBudgets([]);
    setFsSavingsGoals([]);
    setFsGoalEntries([]);
    setFsDebts([]);
    setFsDebtPayments([]);
    setFsReminders([]);
    setFsAssets([]);
    setInWorkspace(false);
    notify(profile.language === 'id' ? 'Anda telah keluar.' : 'Signed out safely.', 'info');
  };

  const deleteCurrentAccount = async () => {
    if (!user) return;
    await clearAllUserSubcollections(user.uid);
    await deleteDoc(doc(db, 'users', user.uid));
    await deleteUser(user);
    setInWorkspace(false);
    notify('Your FINORA account and financial records have been deleted.', 'info');
  };

  // CRUD methods
  const updatePreferences = async (updates: Partial<Omit<UserProfile, 'uid' | 'createdAt' | 'updatedAt'>>) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updates },
      }));
      return;
    }
    if (user) {
      await updateUserProfileFields(user.uid, updates);
    }
  };

  const saveAccountAction = async (
    data: Omit<FinancialAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (isDemoMode) {
      setDemoData((prev) => {
        if (existingId) {
          return {
            ...prev,
            accounts: prev.accounts.map((a) => (a.id === existingId ? { ...a, ...data } : a)),
          };
        }
        const id = `acc_${Date.now().toString(36)}`;
        return {
          ...prev,
          accounts: [...prev.accounts, { ...data, id, userId: 'demo-user' }],
        };
      });
    } else if (user) {
      await saveAccount(user.uid, data, existingId);
    }
    notify(profile.language === 'id' ? 'Akun disimpan.' : 'Account saved.', 'success');
  };

  const deleteAccountAction = async (accountId: string) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        accounts: prev.accounts.filter((a) => a.id !== accountId),
      }));
    } else if (user) {
      await removeAccount(user.uid, accountId);
    }
    notify(profile.language === 'id' ? 'Akun dihapus.' : 'Account deleted.', 'info');
  };

  const saveTransactionAction = async (
    data: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (isDemoMode) {
      setDemoData((prev) => {
        if (existingId) {
          return {
            ...prev,
            transactions: prev.transactions.map((t) => (t.id === existingId ? { ...t, ...data } : t)),
          };
        }
        const id = `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        return {
          ...prev,
          transactions: [{ ...data, id, userId: 'demo-user' }, ...prev.transactions],
        };
      });
    } else if (user) {
      await saveTransaction(user.uid, data, existingId);
    }
    notify(
      profile.language === 'id'
        ? existingId
          ? 'Transaksi diperbarui.'
          : 'Transaksi dicatat.'
        : existingId
          ? 'Transaction updated.'
          : 'Transaction recorded.',
      'success'
    );
  };

  const deleteTransactionAction = async (txId: string) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== txId),
      }));
    } else if (user) {
      await removeTransaction(user.uid, txId);
    }
    notify(profile.language === 'id' ? 'Transaksi dihapus.' : 'Transaction deleted.', 'info');
  };

  const saveBudgetAction = async (
    data: Omit<Budget, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (isDemoMode) {
      setDemoData((prev) => {
        if (existingId) {
          return {
            ...prev,
            budgets: prev.budgets.map((b) => (b.id === existingId ? { ...b, ...data } : b)),
          };
        }
        const id = `bud_${Date.now().toString(36)}`;
        return {
          ...prev,
          budgets: [...prev.budgets, { ...data, id, userId: 'demo-user' }],
        };
      });
    } else if (user) {
      await saveBudget(user.uid, data, existingId);
    }
    notify(profile.language === 'id' ? 'Anggaran disimpan.' : 'Budget saved.', 'success');
  };

  const deleteBudgetAction = async (budgetId: string) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        budgets: prev.budgets.filter((b) => b.id !== budgetId),
      }));
    } else if (user) {
      await removeBudget(user.uid, budgetId);
    }
    notify(profile.language === 'id' ? 'Anggaran dihapus.' : 'Budget deleted.', 'info');
  };

  const saveSavingsGoalAction = async (
    data: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (isDemoMode) {
      setDemoData((prev) => {
        if (existingId) {
          return {
            ...prev,
            savingsGoals: prev.savingsGoals.map((g) => (g.id === existingId ? { ...g, ...data } : g)),
          };
        }
        const id = `goal_${Date.now().toString(36)}`;
        return {
          ...prev,
          savingsGoals: [...prev.savingsGoals, { ...data, id, userId: 'demo-user' }],
        };
      });
    } else if (user) {
      await saveSavingsGoal(user.uid, data, existingId);
    }
    notify(profile.language === 'id' ? 'Tujuan tabungan disimpan.' : 'Savings goal saved.', 'success');
  };

  const deleteSavingsGoalAction = async (goalId: string) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        savingsGoals: prev.savingsGoals.filter((g) => g.id !== goalId),
      }));
    } else if (user) {
      await removeSavingsGoal(user.uid, goalId);
    }
    notify(profile.language === 'id' ? 'Tujuan tabungan dihapus.' : 'Savings goal removed.', 'info');
  };

  const recordGoalEntryAction = async (params: {
    scope: 'savings' | 'emergency';
    goalId?: string;
    type: 'deposit' | 'withdrawal';
    amount: number;
    date: string;
    notes?: string;
  }) => {
    const delta = params.type === 'deposit' ? params.amount : -params.amount;
    if (params.scope === 'savings' && params.goalId) {
      const target = savingsGoals.find((g) => g.id === params.goalId);
      const nextVal = Math.max(0, (target?.currentAmount || 0) + delta);
      if (isDemoMode) {
        setDemoData((prev) => ({
          ...prev,
          savingsGoals: prev.savingsGoals.map((g) =>
            g.id === params.goalId ? { ...g, currentAmount: nextVal } : g
          ),
          goalEntries: [
            {
              id: `ge_${Date.now().toString(36)}`,
              userId: 'demo-user',
              ...params,
            },
            ...prev.goalEntries,
          ],
        }));
      } else if (user) {
        await recordGoalEntryInFirestore(user.uid, { ...params, newBalance: nextVal });
      }
    } else if (params.scope === 'emergency') {
      const nextVal = Math.max(0, (profile.emergencyFundCurrent || 0) + delta);
      if (isDemoMode) {
        setDemoData((prev) => ({
          ...prev,
          profile: { ...prev.profile, emergencyFundCurrent: nextVal },
          goalEntries: [
            {
              id: `ge_${Date.now().toString(36)}`,
              userId: 'demo-user',
              ...params,
            },
            ...prev.goalEntries,
          ],
        }));
      } else if (user) {
        await recordGoalEntryInFirestore(user.uid, { ...params, newBalance: nextVal });
      }
    }
    notify(
      profile.language === 'id'
        ? params.type === 'deposit'
          ? 'Setoran manual dicatat.'
          : 'Penarikan manual dicatat.'
        : params.type === 'deposit'
          ? 'Contribution recorded.'
          : 'Withdrawal recorded.',
      'success'
    );
  };

  const saveDebtAction = async (
    data: Omit<DebtRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (isDemoMode) {
      setDemoData((prev) => {
        if (existingId) {
          return {
            ...prev,
            debts: prev.debts.map((d) => (d.id === existingId ? { ...d, ...data } : d)),
          };
        }
        return {
          ...prev,
          debts: [
            { ...data, id: `debt_${Date.now().toString(36)}`, userId: 'demo-user' },
            ...prev.debts,
          ],
        };
      });
    } else if (user) {
      await saveDebtRecord(user.uid, data, existingId);
    }
    notify(profile.language === 'id' ? 'Catatan utang disimpan.' : 'Debt record saved.', 'success');
  };

  const recordDebtPaymentAction = async (debt: DebtRecord, amount: number, date: string, notes?: string) => {
    const nextRem = Math.max(0, debt.remainingAmount - amount);
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        debts: prev.debts.map((d) =>
          d.id === debt.id
            ? { ...d, remainingAmount: nextRem, status: nextRem <= 0 ? 'paid' : 'active' }
            : d
        ),
        debtPayments: [
          {
            id: `dp_${Date.now().toString(36)}`,
            userId: 'demo-user',
            debtId: debt.id,
            amount,
            date,
            notes,
          },
          ...prev.debtPayments,
        ],
      }));
    } else if (user) {
      await recordDebtPaymentInFirestore(user.uid, debt, amount, date, notes);
    }
    notify(profile.language === 'id' ? 'Pembayaran dicatat.' : 'Repayment recorded.', 'success');
  };

  const deleteDebtAction = async (debtId: string) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        debts: prev.debts.filter((d) => d.id !== debtId),
      }));
    } else if (user) {
      await removeDebtRecord(user.uid, debtId);
    }
    notify(profile.language === 'id' ? 'Catatan dihapus.' : 'Debt record deleted.', 'info');
  };

  const saveReminderAction = async (
    data: Omit<FinancialReminder, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (isDemoMode) {
      setDemoData((prev) => {
        if (existingId) {
          return {
            ...prev,
            reminders: prev.reminders.map((r) => (r.id === existingId ? { ...r, ...data } : r)),
          };
        }
        return {
          ...prev,
          reminders: [
            ...prev.reminders,
            { ...data, id: `rem_${Date.now().toString(36)}`, userId: 'demo-user' },
          ],
        };
      });
    } else if (user) {
      await saveReminder(user.uid, data, existingId);
    }
    notify(profile.language === 'id' ? 'Pengingat disimpan.' : 'Reminder saved.', 'success');
  };

  const toggleReminderAction = async (reminderId: string, completed: boolean) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) => (r.id === reminderId ? { ...r, completed } : r)),
      }));
    } else if (user) {
      await toggleReminderCompleted(user.uid, reminderId, completed);
    }
  };

  const deleteReminderAction = async (reminderId: string) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        reminders: prev.reminders.filter((r) => r.id !== reminderId),
      }));
    } else if (user) {
      await removeReminder(user.uid, reminderId);
    }
    notify(profile.language === 'id' ? 'Pengingat dihapus.' : 'Reminder deleted.', 'info');
  };

  const saveAssetAction = async (
    data: Omit<AssetItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (isDemoMode) {
      setDemoData((prev) => {
        if (existingId) {
          return {
            ...prev,
            assets: prev.assets.map((a) => (a.id === existingId ? { ...a, ...data } : a)),
          };
        }
        return {
          ...prev,
          assets: [
            ...prev.assets,
            { ...data, id: `ast_${Date.now().toString(36)}`, userId: 'demo-user' },
          ],
        };
      });
    } else if (user) {
      await saveAssetItem(user.uid, data, existingId);
    }
    notify(profile.language === 'id' ? 'Item kekayaan disimpan.' : 'Net worth item saved.', 'success');
  };

  const deleteAssetAction = async (assetId: string) => {
    if (isDemoMode) {
      setDemoData((prev) => ({
        ...prev,
        assets: prev.assets.filter((a) => a.id !== assetId),
      }));
    } else if (user) {
      await removeAssetItem(user.uid, assetId);
    }
    notify(profile.language === 'id' ? 'Item dihapus.' : 'Item deleted.', 'info');
  };

  const loadDemoDataAction = async () => {
    const fresh = createRealisticDemoDataset(user?.uid || 'demo-user', profile.language);
    fresh.profile.displayName = profile.displayName;
    fresh.profile.email = profile.email;
    fresh.profile.currency = profile.currency;
    if (isDemoMode) {
      setDemoData(fresh);
    } else if (user) {
      await clearAllUserSubcollections(user.uid);
      await seedDatasetToFirestore(user.uid, fresh);
    }
    setOnboardingOpen(false);
    notify(profile.language === 'id' ? 'Data demo realistis dimuat.' : 'Realistic demo data loaded.', 'success');
  };

  const resetToZeroAction = async () => {
    const zero = createZeroStartDataset(user?.uid || 'demo-user', profile.displayName, profile.email, profile.language);
    zero.profile.currency = profile.currency;
    zero.profile.onboardingCompleted = true;
    if (isDemoMode) {
      setDemoData(zero);
    } else if (user) {
      await clearAllUserSubcollections(user.uid);
      await seedDatasetToFirestore(user.uid, zero);
    }
    notify(profile.language === 'id' ? 'Semua saldo direset ke 0.' : 'All records reset to zero balance.', 'info');
  };

  const completeManualOnboarding = async (
    entries: Array<{ name: string; type: 'cash' | 'bank' | 'ewallet'; balance: number }>,
    currency: CurrencyCode,
    language: LanguageCode
  ) => {
    const uid = user?.uid || 'demo-user';
    const colors = { cash: '#16A36A', bank: '#2563EB', ewallet: '#8B5CF6' };
    const newAccounts: FinancialAccount[] = entries.map((e, i) => ({
      id: `acc_init_${i}_${Date.now().toString(36)}`,
      userId: uid,
      name: e.name.trim() || e.type,
      type: e.type,
      initialBalance: Math.max(0, Number(e.balance) || 0),
      color: colors[e.type],
    }));

    if (isDemoMode) {
      const zero = createZeroStartDataset('demo-user', profile.displayName, profile.email, language);
      zero.profile.currency = currency;
      zero.profile.onboardingCompleted = true;
      zero.accounts = newAccounts;
      setDemoData(zero);
    } else if (user) {
      await clearAllUserSubcollections(user.uid);
      const base = createZeroStartDataset(user.uid, profile.displayName, profile.email, language);
      base.profile.currency = currency;
      base.profile.onboardingCompleted = true;
      base.accounts = newAccounts;
      await seedDatasetToFirestore(user.uid, base);
    }
    setOnboardingOpen(false);
    notify(language === 'id' ? 'Saldo awal berhasil diatur!' : 'Starting balances saved!', 'success');
  };

  const exportData = (format: 'json' | 'csv') => {
    let content = '';
    let mime = 'application/json';
    let filename = `finora-export-${new Date().toISOString().slice(0, 10)}.json`;

    if (format === 'json') {
      content = JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          profile,
          accounts,
          transactions,
          budgets,
          savingsGoals,
          goalEntries,
          debts,
          debtPayments,
          reminders,
          assets,
        },
        null,
        2
      );
    } else {
      mime = 'text/csv;charset=utf-8;';
      filename = `finora-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
      const header = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Account', 'ToAccount', 'Notes'];
      const rows = transactions.map((t) => {
        const acc = accounts.find((a) => a.id === t.accountId)?.name || t.accountId;
        const toAcc = t.toAccountId ? accounts.find((a) => a.id === t.toAccountId)?.name || t.toAccountId : '';
        return [t.date, t.type, t.category, t.description, String(t.amount), acc, toAcc, t.notes || '']
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(',');
      });
      content = [header.join(','), ...rows].join('\n');
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify(profile.language === 'id' ? 'Data berhasil diekspor.' : 'Data exported successfully.', 'success');
  };

  return (
    <FinanceContext.Provider
      value={{
        user,
        authReady,
        isDemoMode,
        inWorkspace,
        enterDemoWorkspace,
        exitToLanding,
        activePage,
        setActivePage,
        searchQuery,
        setSearchQuery,
        overviewPeriod,
        setOverviewPeriod,
        quickModal,
        openQuickTransaction,
        closeQuickTransaction,
        authModal,
        openAuthModal,
        closeAuthModal,
        onboardingOpen,
        setOnboardingOpen,
        balanceModalOpen,
        setBalanceModalOpen,
        txTypePreset,
        setTxTypePreset,
        profile,
        accounts,
        transactions,
        budgets,
        savingsGoals,
        goalEntries,
        debts,
        debtPayments,
        reminders,
        assets,
        summary,
        dataLoading,
        toasts,
        notify,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        sendResetPassword,
        logout,
        deleteCurrentAccount,
        updatePreferences,
        saveAccountAction,
        deleteAccountAction,
        saveTransactionAction,
        deleteTransactionAction,
        saveBudgetAction,
        deleteBudgetAction,
        saveSavingsGoalAction,
        deleteSavingsGoalAction,
        recordGoalEntryAction,
        saveDebtAction,
        recordDebtPaymentAction,
        deleteDebtAction,
        saveReminderAction,
        toggleReminderAction,
        deleteReminderAction,
        saveAssetAction,
        deleteAssetAction,
        loadDemoDataAction,
        resetToZeroAction,
        completeManualOnboarding,
        exportData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
