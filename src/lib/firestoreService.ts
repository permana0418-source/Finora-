import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AssetItem,
  Budget,
  DebtPayment,
  DebtRecord,
  FinancialAccount,
  FinancialReminder,
  GoalEntry,
  SavingsGoal,
  Transaction,
  UserProfile,
} from '../types/finance';
import { FinanceDataset } from './demoData';

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function cleanStr(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

export function subscribeUserFinanceData(
  uid: string,
  callbacks: {
    onProfile: (profile: UserProfile | null) => void;
    onAccounts: (accounts: FinancialAccount[]) => void;
    onTransactions: (txs: Transaction[]) => void;
    onBudgets: (budgets: Budget[]) => void;
    onSavingsGoals: (goals: SavingsGoal[]) => void;
    onGoalEntries: (entries: GoalEntry[]) => void;
    onDebts: (debts: DebtRecord[]) => void;
    onDebtPayments: (payments: DebtPayment[]) => void;
    onReminders: (reminders: FinancialReminder[]) => void;
    onAssets: (assets: AssetItem[]) => void;
  }
): () => void {
  const unsubs: Array<() => void> = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        callbacks.onProfile(snap.exists() ? (snap.data() as UserProfile) : null);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    )
  );

  const subWatch = <T>(
    colName: string,
    handler: (items: T[]) => void
  ) => {
    const colPath = `users/${uid}/${colName}`;
    const q = query(collection(db, 'users', uid, colName), where('userId', '==', uid));
    unsubs.push(
      onSnapshot(
        q,
        (snap) => {
          const items = snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
          handler(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, colPath)
      )
    );
  };

  subWatch<FinancialAccount>('accounts', callbacks.onAccounts);
  subWatch<Transaction>('transactions', callbacks.onTransactions);
  subWatch<Budget>('budgets', callbacks.onBudgets);
  subWatch<SavingsGoal>('savingsGoals', callbacks.onSavingsGoals);
  subWatch<GoalEntry>('goalEntries', callbacks.onGoalEntries);
  subWatch<DebtRecord>('debts', callbacks.onDebts);
  subWatch<DebtPayment>('debtPayments', callbacks.onDebtPayments);
  subWatch<FinancialReminder>('reminders', callbacks.onReminders);
  subWatch<AssetItem>('assets', callbacks.onAssets);

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function createOrEnsureUserProfile(profile: UserProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    const payload: Record<string, unknown> = {
      uid: profile.uid,
      displayName: cleanStr(profile.displayName || 'FINORA User', 80) || 'FINORA User',
      language: profile.language,
      currency: profile.currency,
      dailySpendingLimit: Math.max(0, Number(profile.dailySpendingLimit) || 0),
      monthlyBudgetLimit: Math.max(0, Number(profile.monthlyBudgetLimit) || 0),
      emergencyFundTarget: Math.max(0, Number(profile.emergencyFundTarget) || 0),
      emergencyFundCurrent: Math.max(0, Number(profile.emergencyFundCurrent) || 0),
      monthlyEssentialExpense: Math.max(0, Number(profile.monthlyEssentialExpense) || 0),
      aiConsent: Boolean(profile.aiConsent),
      onboardingCompleted: Boolean(profile.onboardingCompleted),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (profile.email && profile.email.trim()) {
      payload.email = cleanStr(profile.email, 160);
    }
    await setDoc(doc(db, 'users', profile.uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: Partial<Omit<UserProfile, 'uid' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName !== undefined) payload.displayName = cleanStr(updates.displayName, 80) || 'User';
    if (updates.email !== undefined && updates.email) payload.email = cleanStr(updates.email, 160);
    if (updates.language !== undefined) payload.language = updates.language;
    if (updates.currency !== undefined) payload.currency = updates.currency;
    if (updates.dailySpendingLimit !== undefined) payload.dailySpendingLimit = Math.max(0, Number(updates.dailySpendingLimit) || 0);
    if (updates.monthlyBudgetLimit !== undefined) payload.monthlyBudgetLimit = Math.max(0, Number(updates.monthlyBudgetLimit) || 0);
    if (updates.emergencyFundTarget !== undefined) payload.emergencyFundTarget = Math.max(0, Number(updates.emergencyFundTarget) || 0);
    if (updates.emergencyFundCurrent !== undefined) payload.emergencyFundCurrent = Math.max(0, Number(updates.emergencyFundCurrent) || 0);
    if (updates.monthlyEssentialExpense !== undefined) payload.monthlyEssentialExpense = Math.max(0, Number(updates.monthlyEssentialExpense) || 0);
    if (updates.aiConsent !== undefined) payload.aiConsent = Boolean(updates.aiConsent);
    if (updates.onboardingCompleted !== undefined) payload.onboardingCompleted = Boolean(updates.onboardingCompleted);

    await updateDoc(doc(db, 'users', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveAccount(
  uid: string,
  data: Omit<FinancialAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateId('acc');
  const path = `users/${uid}/accounts/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'accounts', id), {
        name: cleanStr(data.name, 60),
        type: data.type,
        initialBalance: Math.max(0, Number(data.initialBalance) || 0),
        color: cleanStr(data.color || '#2563EB', 24),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'accounts', id), {
        userId: uid,
        name: cleanStr(data.name, 60),
        type: data.type,
        initialBalance: Math.max(0, Number(data.initialBalance) || 0),
        color: cleanStr(data.color || '#2563EB', 24),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeAccount(uid: string, accountId: string): Promise<void> {
  const path = `users/${uid}/accounts/${accountId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'accounts', accountId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveTransaction(
  uid: string,
  data: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateId('tx');
  const path = `users/${uid}/transactions/${id}`;
  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Transaction amount must be greater than zero.');
  }
  try {
    const payload: Record<string, unknown> = {
      type: data.type,
      amount,
      category: cleanStr(data.category, 40) || 'Other',
      description: cleanStr(data.description, 120),
      notes: cleanStr(data.notes, 400),
      date: data.date,
      accountId: data.accountId,
      updatedAt: serverTimestamp(),
    };
    if (data.type === 'transfer' && data.toAccountId) {
      payload.toAccountId = data.toAccountId;
    } else if (existingId) {
      payload.toAccountId = '';
    }

    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'transactions', id), payload);
    } else {
      await setDoc(doc(db, 'users', uid, 'transactions', id), {
        ...payload,
        userId: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeTransaction(uid: string, txId: string): Promise<void> {
  const path = `users/${uid}/transactions/${txId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'transactions', txId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveBudget(
  uid: string,
  data: Omit<Budget, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateId('bud');
  const path = `users/${uid}/budgets/${id}`;
  try {
    const payload = {
      name: cleanStr(data.name, 60),
      period: data.period,
      category: cleanStr(data.category, 40),
      limitAmount: Math.max(1, Number(data.limitAmount) || 1),
      alertThreshold: Math.min(100, Math.max(10, Number(data.alertThreshold) || 80)),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'budgets', id), payload);
    } else {
      await setDoc(doc(db, 'users', uid, 'budgets', id), {
        ...payload,
        userId: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeBudget(uid: string, budgetId: string): Promise<void> {
  const path = `users/${uid}/budgets/${budgetId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'budgets', budgetId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveSavingsGoal(
  uid: string,
  data: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateId('goal');
  const path = `users/${uid}/savingsGoals/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'savingsGoals', id), {
        name: cleanStr(data.name, 80),
        icon: cleanStr(data.icon, 32) || 'target',
        targetAmount: Math.max(1, Number(data.targetAmount) || 1),
        deadline: data.deadline,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'savingsGoals', id), {
        userId: uid,
        name: cleanStr(data.name, 80),
        icon: cleanStr(data.icon, 32) || 'target',
        targetAmount: Math.max(1, Number(data.targetAmount) || 1),
        currentAmount: Math.max(0, Number(data.currentAmount) || 0),
        deadline: data.deadline,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeSavingsGoal(uid: string, goalId: string): Promise<void> {
  const path = `users/${uid}/savingsGoals/${goalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savingsGoals', goalId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function recordGoalEntryInFirestore(
  uid: string,
  params: {
    scope: 'savings' | 'emergency';
    goalId?: string;
    type: 'deposit' | 'withdrawal';
    amount: number;
    date: string;
    notes?: string;
    newBalance: number;
  }
): Promise<void> {
  const entryId = generateId('ge');
  const batch = writeBatch(db);
  const entryRef = doc(db, 'users', uid, 'goalEntries', entryId);

  const entryPayload: Record<string, unknown> = {
    userId: uid,
    scope: params.scope,
    type: params.type,
    amount: Math.max(0.01, Number(params.amount)),
    date: params.date,
    createdAt: serverTimestamp(),
  };
  if (params.goalId) entryPayload.goalId = params.goalId;
  if (params.notes && params.notes.trim()) entryPayload.notes = cleanStr(params.notes, 240);

  batch.set(entryRef, entryPayload);

  if (params.scope === 'savings' && params.goalId) {
    batch.update(doc(db, 'users', uid, 'savingsGoals', params.goalId), {
      currentAmount: Math.max(0, params.newBalance),
      updatedAt: serverTimestamp(),
    });
  } else if (params.scope === 'emergency') {
    batch.update(doc(db, 'users', uid), {
      emergencyFundCurrent: Math.max(0, params.newBalance),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/goalEntries/${entryId}`);
  }
}

export async function saveDebtRecord(
  uid: string,
  data: Omit<DebtRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateId('debt');
  const path = `users/${uid}/debts/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'debts', id), {
        direction: data.direction,
        personOrEntity: cleanStr(data.personOrEntity, 80),
        description: cleanStr(data.description, 120),
        totalAmount: Math.max(1, Number(data.totalAmount) || 1),
        installmentAmount: Math.max(0, Number(data.installmentAmount) || 0),
        dueDate: data.dueDate,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'debts', id), {
        userId: uid,
        direction: data.direction,
        personOrEntity: cleanStr(data.personOrEntity, 80),
        description: cleanStr(data.description, 120),
        totalAmount: Math.max(1, Number(data.totalAmount) || 1),
        remainingAmount: Math.max(0, Number(data.remainingAmount)),
        installmentAmount: Math.max(0, Number(data.installmentAmount) || 0),
        dueDate: data.dueDate,
        status: data.remainingAmount <= 0 ? 'paid' : 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function recordDebtPaymentInFirestore(
  uid: string,
  debt: DebtRecord,
  amount: number,
  date: string,
  notes?: string
): Promise<void> {
  const paymentId = generateId('dp');
  const nextRemaining = Math.max(0, debt.remainingAmount - amount);
  const batch = writeBatch(db);
  const payPayload: Record<string, unknown> = {
    userId: uid,
    debtId: debt.id,
    amount,
    date,
    createdAt: serverTimestamp(),
  };
  if (notes && notes.trim()) payPayload.notes = cleanStr(notes, 240);

  batch.set(doc(db, 'users', uid, 'debtPayments', paymentId), payPayload);
  batch.update(doc(db, 'users', uid, 'debts', debt.id), {
    remainingAmount: nextRemaining,
    status: nextRemaining <= 0 ? 'paid' : 'active',
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/debtPayments/${paymentId}`);
  }
}

export async function removeDebtRecord(uid: string, debtId: string): Promise<void> {
  const path = `users/${uid}/debts/${debtId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'debts', debtId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveReminder(
  uid: string,
  data: Omit<FinancialReminder, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateId('rem');
  const path = `users/${uid}/reminders/${id}`;
  try {
    const base: Record<string, unknown> = {
      title: cleanStr(data.title, 100),
      type: data.type,
      date: data.date,
      updatedAt: serverTimestamp(),
    };
    if (data.amount !== undefined && !isNaN(Number(data.amount)) && Number(data.amount) >= 0) {
      base.amount = Number(data.amount);
    }
    if (data.notes && data.notes.trim()) {
      base.notes = cleanStr(data.notes, 240);
    }
    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'reminders', id), base);
    } else {
      await setDoc(doc(db, 'users', uid, 'reminders', id), {
        ...base,
        userId: uid,
        completed: Boolean(data.completed),
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleReminderCompleted(uid: string, reminderId: string, completed: boolean): Promise<void> {
  const path = `users/${uid}/reminders/${reminderId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'reminders', reminderId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeReminder(uid: string, reminderId: string): Promise<void> {
  const path = `users/${uid}/reminders/${reminderId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reminders', reminderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveAssetItem(
  uid: string,
  data: Omit<AssetItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateId('ast');
  const path = `users/${uid}/assets/${id}`;
  try {
    const base: Record<string, unknown> = {
      kind: data.kind,
      category: data.category,
      name: cleanStr(data.name, 80),
      value: Math.max(0, Number(data.value) || 0),
      updatedAt: serverTimestamp(),
    };
    if (data.notes && data.notes.trim()) {
      base.notes = cleanStr(data.notes, 240);
    }
    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'assets', id), base);
    } else {
      await setDoc(doc(db, 'users', uid, 'assets', id), {
        ...base,
        userId: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeAssetItem(uid: string, assetId: string): Promise<void> {
  const path = `users/${uid}/assets/${assetId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'assets', assetId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function seedDatasetToFirestore(uid: string, dataset: FinanceDataset): Promise<void> {
  const batch = writeBatch(db);

  const profilePayload: Record<string, unknown> = {
    uid,
    displayName: cleanStr(dataset.profile.displayName, 80) || 'FINORA User',
    language: dataset.profile.language,
    currency: dataset.profile.currency,
    dailySpendingLimit: Math.max(0, dataset.profile.dailySpendingLimit),
    monthlyBudgetLimit: Math.max(0, dataset.profile.monthlyBudgetLimit),
    emergencyFundTarget: Math.max(0, dataset.profile.emergencyFundTarget),
    emergencyFundCurrent: Math.max(0, dataset.profile.emergencyFundCurrent),
    monthlyEssentialExpense: Math.max(0, dataset.profile.monthlyEssentialExpense),
    aiConsent: dataset.profile.aiConsent,
    onboardingCompleted: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (dataset.profile.email) profilePayload.email = cleanStr(dataset.profile.email, 160);
  batch.set(doc(db, 'users', uid), profilePayload);

  for (const a of dataset.accounts) {
    batch.set(doc(db, 'users', uid, 'accounts', a.id), {
      userId: uid,
      name: cleanStr(a.name, 60),
      type: a.type,
      initialBalance: Math.max(0, a.initialBalance),
      color: a.color || '#2563EB',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const t of dataset.transactions) {
    const p: Record<string, unknown> = {
      userId: uid,
      type: t.type,
      amount: t.amount,
      category: cleanStr(t.category, 40),
      description: cleanStr(t.description, 120),
      date: t.date,
      accountId: t.accountId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (t.notes) p.notes = cleanStr(t.notes, 400);
    if (t.type === 'transfer' && t.toAccountId) p.toAccountId = t.toAccountId;
    batch.set(doc(db, 'users', uid, 'transactions', t.id), p);
  }

  for (const b of dataset.budgets) {
    batch.set(doc(db, 'users', uid, 'budgets', b.id), {
      userId: uid,
      name: cleanStr(b.name, 60),
      period: b.period,
      category: cleanStr(b.category, 40),
      limitAmount: b.limitAmount,
      alertThreshold: b.alertThreshold,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const g of dataset.savingsGoals) {
    batch.set(doc(db, 'users', uid, 'savingsGoals', g.id), {
      userId: uid,
      name: cleanStr(g.name, 80),
      icon: g.icon,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
      deadline: g.deadline,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const ge of dataset.goalEntries) {
    const p: Record<string, unknown> = {
      userId: uid,
      scope: ge.scope,
      type: ge.type,
      amount: ge.amount,
      date: ge.date,
      createdAt: serverTimestamp(),
    };
    if (ge.goalId) p.goalId = ge.goalId;
    if (ge.notes) p.notes = cleanStr(ge.notes, 240);
    batch.set(doc(db, 'users', uid, 'goalEntries', ge.id), p);
  }

  for (const d of dataset.debts) {
    batch.set(doc(db, 'users', uid, 'debts', d.id), {
      userId: uid,
      direction: d.direction,
      personOrEntity: cleanStr(d.personOrEntity, 80),
      description: cleanStr(d.description, 120),
      totalAmount: d.totalAmount,
      remainingAmount: d.remainingAmount,
      installmentAmount: d.installmentAmount,
      dueDate: d.dueDate,
      status: d.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const dp of dataset.debtPayments) {
    const p: Record<string, unknown> = {
      userId: uid,
      debtId: dp.debtId,
      amount: dp.amount,
      date: dp.date,
      createdAt: serverTimestamp(),
    };
    if (dp.notes) p.notes = cleanStr(dp.notes, 240);
    batch.set(doc(db, 'users', uid, 'debtPayments', dp.id), p);
  }

  for (const r of dataset.reminders) {
    const p: Record<string, unknown> = {
      userId: uid,
      title: cleanStr(r.title, 100),
      type: r.type,
      date: r.date,
      completed: r.completed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (r.amount !== undefined) p.amount = r.amount;
    if (r.notes) p.notes = cleanStr(r.notes, 240);
    batch.set(doc(db, 'users', uid, 'reminders', r.id), p);
  }

  for (const ast of dataset.assets) {
    const p: Record<string, unknown> = {
      userId: uid,
      kind: ast.kind,
      category: ast.category,
      name: cleanStr(ast.name, 80),
      value: ast.value,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (ast.notes) p.notes = cleanStr(ast.notes, 240);
    batch.set(doc(db, 'users', uid, 'assets', ast.id), p);
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }
}

export async function clearAllUserSubcollections(uid: string): Promise<void> {
  const subCols = [
    'accounts',
    'transactions',
    'budgets',
    'savingsGoals',
    'goalEntries',
    'debts',
    'debtPayments',
    'reminders',
    'assets',
  ];

  for (const colName of subCols) {
    const q = query(collection(db, 'users', uid, colName), where('userId', '==', uid));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }
}
