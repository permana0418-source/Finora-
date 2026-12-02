import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  CreditCard,
  Info,
  Landmark,
  Lightbulb,
  Lock,
  Mail,
  Plus,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  User as UserIcon,
  Wallet,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  AccountType,
  CURRENCY_CONFIG,
  CurrencyCode,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  LanguageCode,
  TransactionType,
} from '../types/finance';
import { formatCurrency, getTodayISO, translateCategory } from '../lib/i18n';

export const QuickTransactionModal: React.FC = () => {
  const {
    quickModal,
    closeQuickTransaction,
    accounts,
    profile,
    saveTransactionAction,
    deleteTransactionAction,
    notify,
  } = useFinance();

  const isId = profile.language === 'id';
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!quickModal.open) return;
    const edit = quickModal.editTx;
    if (edit) {
      setTxType(edit.type);
      setAmount(String(edit.amount));
      setCategory(edit.category);
      setDescription(edit.description);
      setNotes(edit.notes || '');
      setDate(edit.date);
      setAccountId(edit.accountId);
      setToAccountId(edit.toAccountId || '');
    } else {
      const t = quickModal.type || 'expense';
      setTxType(t);
      setAmount('');
      setCategory(t === 'income' ? 'Salary' : t === 'transfer' ? 'Transfer' : 'Food');
      setDescription('');
      setNotes('');
      setDate(getTodayISO());
      setAccountId(accounts[0]?.id || '');
      setToAccountId(accounts[1]?.id || accounts[0]?.id || '');
    }
  }, [quickModal, accounts]);

  if (!quickModal.open) return null;

  const handleTypeSwitch = (next: TransactionType) => {
    setTxType(next);
    if (next === 'income') setCategory('Salary');
    else if (next === 'expense') setCategory('Food');
    else setCategory('Transfer');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      notify(isId ? 'Masukkan nominal lebih dari 0.' : 'Enter an amount greater than 0.', 'error');
      return;
    }
    if (!accountId) {
      notify(isId ? 'Pilih akun keuangan terlebih dahulu.' : 'Please select an account.', 'error');
      return;
    }
    if (txType === 'transfer' && (!toAccountId || toAccountId === accountId)) {
      notify(
        isId ? 'Akun tujuan harus berbeda dari akun asal.' : 'Destination account must differ from source account.',
        'error'
      );
      return;
    }
    if (!description.trim()) {
      notify(isId ? 'Deskripsi wajib diisi.' : 'Description is required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await saveTransactionAction(
        {
          type: txType,
          amount: num,
          category: txType === 'transfer' ? 'Transfer' : category,
          description: description.trim(),
          notes: notes.trim() || undefined,
          date,
          accountId,
          toAccountId: txType === 'transfer' ? toAccountId : undefined,
        },
        quickModal.editTx?.id
      );
      closeQuickTransaction();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to save transaction', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-blue-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-[#14213D]">
            {quickModal.editTx
              ? isId
                ? 'Edit Transaksi'
                : 'Edit Transaction'
              : isId
                ? 'Catat Transaksi Manual'
                : 'Record Manual Transaction'}
          </h3>
          <button
            type="button"
            onClick={closeQuickTransaction}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#14213D] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-2 p-1 bg-[#F5F8FF] rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                txType === 'expense'
                  ? 'bg-white text-[#EF4444] shadow-xs'
                  : 'text-[#64748B] hover:text-[#14213D]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              {isId ? 'Pengeluaran' : 'Expense'}
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                txType === 'income'
                  ? 'bg-white text-[#16A36A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#14213D]'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              {isId ? 'Pemasukan' : 'Income'}
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('transfer')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                txType === 'transfer'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-[#64748B] hover:text-[#14213D]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {isId ? 'Transfer' : 'Transfer'}
            </button>
          </div>

          {txType === 'transfer' && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#EEF4FF] text-[#172554] text-xs">
              <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <span>
                {isId
                  ? 'Transfer internal memindahkan saldo antar akun yang dicatat tanpa dihitung sebagai pemasukan atau pengeluaran.'
                  : 'Internal transfers move balances between your tracked accounts without counting as income or expenses.'}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                {isId ? 'Nominal' : 'Amount'} ({CURRENCY_CONFIG[profile.currency].symbol})
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={profile.currency === 'IDR' ? '0' : '0.00'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-[#14213D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                {isId ? 'Tanggal' : 'Date'}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                {txType === 'transfer' ? (isId ? 'Dari Akun' : 'From Account') : isId ? 'Akun' : 'Account'}
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>

            {txType === 'transfer' ? (
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                  {isId ? 'Ke Akun' : 'To Account'}
                </label>
                <select
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                  {isId ? 'Kategori' : 'Category'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {translateCategory(cat, profile.language)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {isId ? 'Deskripsi' : 'Description'}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                txType === 'transfer'
                  ? isId
                    ? 'Contoh: Tarik tunai dari bank'
                    : 'e.g. Move cash from bank to wallet'
                  : isId
                    ? 'Contoh: Makan siang, Gaji bulanan'
                    : 'e.g. Lunch, Monthly salary, Grocery run'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {isId ? 'Catatan (opsional)' : 'Notes (optional)'}
            </label>
            <textarea
              rows={2}
              maxLength={400}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isId ? 'Tambahkan detail atau referensi...' : 'Add optional details...'}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] resize-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {quickModal.editTx ? (
              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  if (!quickModal.editTx) return;
                  setSubmitting(true);
                  try {
                    await deleteTransactionAction(quickModal.editTx.id);
                    closeQuickTransaction();
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-50 text-[#EF4444] text-sm font-semibold hover:bg-red-100 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                {isId ? 'Hapus' : 'Delete'}
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeQuickTransaction}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? isId
                    ? 'Menyimpan...'
                    : 'Saving...'
                  : isId
                    ? 'Simpan Transaksi'
                    : 'Save Transaction'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AuthModal: React.FC = () => {
  const {
    authModal,
    closeAuthModal,
    openAuthModal,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendResetPassword,
    profile,
  } = useFinance();

  const isId = profile.language === 'id';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (!authModal.open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      if (authModal.mode === 'login') {
        await loginWithEmail(email, password);
      } else if (authModal.mode === 'register') {
        await registerWithEmail(name, email, password);
      } else {
        await sendResetPassword(email);
        setInfoMsg(
          isId
            ? 'Email reset kata sandi telah dikirim. Periksa kotak masuk Anda.'
            : 'Password reset email sent. Check your inbox.'
        );
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/45 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-[#14213D]">
            {authModal.mode === 'login'
              ? isId
                ? 'Masuk ke FINORA'
                : 'Sign In to FINORA'
              : authModal.mode === 'register'
                ? isId
                  ? 'Buat Akun Gratis'
                  : 'Create Free Account'
                : isId
                  ? 'Reset Kata Sandi'
                  : 'Reset Password'}
          </h3>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {authModal.mode !== 'reset' && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-[#F5F8FF] text-sm font-semibold text-[#14213D] transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                {isId ? 'Lanjutkan dengan Google' : 'Continue with Google'}
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-xs text-[#64748B]">
                  {isId ? 'atau dengan email' : 'or with email'}
                </span>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#EF4444]">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#16A36A]">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {authModal.mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nama Lengkap' : 'Full Name'}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />
              </div>
            </div>

            {authModal.mode !== 'reset' && (
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Kata Sandi' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {busy
                ? isId
                  ? 'Memproses...'
                  : 'Processing...'
                : authModal.mode === 'login'
                  ? isId
                    ? 'Masuk'
                    : 'Sign In'
                  : authModal.mode === 'register'
                    ? isId
                      ? 'Daftar Gratis'
                      : 'Create Free Account'
                    : isId
                      ? 'Kirim Tautan Reset'
                      : 'Send Reset Link'}
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] pt-1">
            {authModal.mode === 'login' ? (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('reset')}
                  className="hover:text-[#2563EB] cursor-pointer"
                >
                  {isId ? 'Lupa kata sandi?' : 'Forgot password?'}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                >
                  {isId ? 'Buat akun baru' : 'Create account'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
              >
                {isId ? 'Sudah punya akun? Masuk' : 'Already have an account? Sign In'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const OnboardingModal: React.FC = () => {
  const {
    onboardingOpen,
    setOnboardingOpen,
    profile,
    completeManualOnboarding,
    loadDemoDataAction,
  } = useFinance();

  const [language, setLanguage] = useState<LanguageCode>(profile.language);
  const [currency, setCurrency] = useState<CurrencyCode>(profile.currency);
  const [cash, setCash] = useState('0');
  const [bank, setBank] = useState('0');
  const [ewallet, setEwallet] = useState('0');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (onboardingOpen) {
      setLanguage(profile.language);
      setCurrency(profile.currency);
    }
  }, [onboardingOpen, profile.language, profile.currency]);

  if (!onboardingOpen) return null;
  const isId = language === 'id';

  const handleSaveManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await completeManualOnboarding(
        [
          { name: isId ? 'Uang Tunai' : 'Cash Wallet', type: 'cash', balance: Number(cash) || 0 },
          { name: isId ? 'Rekening Bank' : 'Bank Account', type: 'bank', balance: Number(bank) || 0 },
          { name: isId ? 'Dompet Digital' : 'E-Wallet', type: 'ewallet', balance: Number(ewallet) || 0 },
        ],
        currency,
        language
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-blue-100 overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">
              {isId ? 'Atur Saldo Awal Manual Anda' : 'Set Your Starting Balances Manually'}
            </h3>
            <button
              type="button"
              onClick={() => setOnboardingOpen(false)}
              className="p-1 rounded-lg text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-blue-100 mt-1">
            {isId
              ? 'FINORA tidak menyimpan uang atau terhubung ke bank. Masukkan saldo yang sudah Anda miliki saat ini, atau mulai dari 0.'
              : 'FINORA never holds funds or connects to banks. Optionally enter your existing balances or begin at zero.'}
          </p>
        </div>

        <form onSubmit={handleSaveManual} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                {isId ? 'Bahasa' : 'Language'}
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-[#14213D] bg-white"
              >
                <option value="en">English</option>
                <option value="id">Bahasa Indonesia</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                {isId ? 'Mata Uang' : 'Currency'}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-[#14213D] bg-white"
              >
                {Object.keys(CURRENCY_CONFIG).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_CONFIG[code as CurrencyCode].name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F8FF] border border-blue-100/70">
              <Wallet className="w-5 h-5 text-[#16A36A] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-[#14213D]">
                  {isId ? 'Uang Tunai (Cash)' : 'Cash on Hand'}
                </div>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                value={cash}
                onChange={(e) => setCash(e.target.value)}
                className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-right text-sm font-bold tabular-nums"
              />
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F8FF] border border-blue-100/70">
              <Landmark className="w-5 h-5 text-[#2563EB] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-[#14213D]">
                  {isId ? 'Rekening Bank' : 'Bank Account'}
                </div>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-right text-sm font-bold tabular-nums"
              />
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F8FF] border border-blue-100/70">
              <CreditCard className="w-5 h-5 text-violet-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-[#14213D]">
                  {isId ? 'Dompet Digital (E-Wallet)' : 'E-Wallet Balance'}
                </div>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                value={ewallet}
                onChange={(e) => setEwallet(e.target.value)}
                className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-right text-sm font-bold tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => loadDemoDataAction()}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              {isId ? 'Isi contoh data demo' : 'Load realistic demo data'}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                {saving ? (isId ? 'Menyimpan...' : 'Saving...') : isId ? 'Mulai Sekarang' : 'Start Tracking'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

interface BalanceDraftRow {
  id: string;
  name: string;
  type: AccountType;
  color: string;
  txDelta: number;
  targetBalance: string;
}

export const EditBalancesModal: React.FC = () => {
  const {
    balanceModalOpen,
    setBalanceModalOpen,
    summary,
    profile,
    saveAccountAction,
    deleteAccountAction,
    notify,
  } = useFinance();

  const isId = profile.language === 'id';
  const cur = profile.currency;
  const [rows, setRows] = useState<BalanceDraftRow[]>([]);
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState<AccountType>('ewallet');
  const [newAccBal, setNewAccBal] = useState('0');
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!balanceModalOpen) return;
    setRows(
      summary.accountBalances.map(({ account, balance }) => ({
        id: account.id,
        name: account.name,
        type: account.type,
        color: account.color || '#2563EB',
        txDelta: balance - account.initialBalance,
        targetBalance: String(Math.round(balance * 100) / 100),
      }))
    );
    setShowAddForm(false);
    setNewAccName('');
    setNewAccBal('0');
  }, [balanceModalOpen, summary.accountBalances]);

  if (!balanceModalOpen) return null;

  const previewTotal = rows.reduce((sum, r) => {
    const val = Number(r.targetBalance);
    return sum + (Number.isFinite(val) ? val : 0);
  }, 0);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let clampedAny = false;
      for (const row of rows) {
        const target = Number(row.targetBalance);
        if (!Number.isFinite(target) || target < 0) {
          notify(isId ? 'Saldo tidak boleh negatif.' : 'Balances cannot be negative.', 'error');
          setSaving(false);
          return;
        }
        let nextInitial = target - row.txDelta;
        if (nextInitial < 0) {
          nextInitial = 0;
          clampedAny = true;
        }
        await saveAccountAction(
          {
            name: row.name.trim() || row.type.toUpperCase(),
            type: row.type,
            initialBalance: Math.round(nextInitial * 100) / 100,
            color: row.color,
          },
          row.id
        );
      }
      if (clampedAny) {
        notify(
          isId
            ? 'Sebagian saldo awal disesuaikan ke 0. Edit transaksi pemasukan jika ingin menurunkan saldo bersih lebih jauh.'
            : 'Some initial balances were floored at 0. Edit income transactions to reduce balance below net income.',
          'info'
        );
      }
      setBalanceModalOpen(false);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to update balances', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAccount = async () => {
    if (!newAccName.trim()) {
      notify(isId ? 'Masukkan nama akun baru.' : 'Enter a name for the new account.', 'error');
      return;
    }
    const bal = Math.max(0, Number(newAccBal) || 0);
    const colors: Record<AccountType, string> = {
      cash: '#16A36A',
      bank: '#2563EB',
      ewallet: '#8B5CF6',
      other: '#0EA5E9',
    };
    setSaving(true);
    try {
      await saveAccountAction({
        name: newAccName.trim(),
        type: newAccType,
        initialBalance: bal,
        color: colors[newAccType],
      });
      setShowAddForm(false);
      setNewAccName('');
      setNewAccBal('0');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/45 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-blue-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-[#14213D]">
              {isId ? 'Edit Saldo & Total Uang' : 'Edit Account & Total Balances'}
            </h3>
            <p className="text-xs text-[#64748B]">
              {isId
                ? 'Ubah saldo tiap akun secara manual. Total Saldo Saat Ini diperbarui otomatis.'
                : 'Adjust each tracked account balance manually. Current total updates automatically.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBalanceModalOpen(false)}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveAll} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-between">
            <div>
              <div className="text-xs text-blue-100 font-medium">
                {isId ? 'Pratinjau Total Uang' : 'Total Balance Preview'}
              </div>
              <div className="text-xl font-extrabold tabular-nums font-display mt-0.5">
                {formatCurrency(previewTotal, cur, profile.language)}
              </div>
            </div>
            <Wallet className="w-7 h-7 text-blue-100" />
          </div>

          <div className="space-y-3">
            {rows.map((row, idx) => {
              const targetNum = Number(row.targetBalance) || 0;
              const computedInit = targetNum - row.txDelta;
              return (
                <div key={row.id} className="p-3.5 rounded-xl bg-[#F5F8FF] border border-blue-100/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={row.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, name: val } : r)));
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#14213D]"
                    />
                    <span className="px-2 py-1 rounded-md bg-white border border-blue-100 text-[10px] font-bold text-[#2563EB] uppercase shrink-0">
                      {row.type}
                    </span>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteAccountAction(row.id)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 cursor-pointer"
                        aria-label="Delete account"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="text-[11px] text-[#64748B]">
                      {isId ? 'Saldo Akun' : 'Account Balance'} ({CURRENCY_CONFIG[cur].symbol})
                      {row.txDelta !== 0 && (
                        <div className="text-[10px] text-[#64748B]/80 tabular-nums">
                          {isId ? 'Selisih transaksi:' : 'Net tx:'}{' '}
                          {row.txDelta >= 0 ? '+' : ''}
                          {formatCurrency(row.txDelta, cur, profile.language, true)}
                        </div>
                      )}
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={row.targetBalance}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, targetBalance: val } : r)));
                      }}
                      className="w-40 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-right text-sm font-bold text-[#14213D] tabular-nums"
                    />
                  </div>
                  {computedInit < 0 && (
                    <div className="text-[11px] text-[#EF4444]">
                      {isId
                        ? 'Nominal lebih kecil dari pemasukan bersih akun ini; saldo awal akan diset ke 0.'
                        : 'Target is below net recorded income; initial balance will floor at 0.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!showAddForm ? (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="w-full py-2 rounded-xl border border-dashed border-blue-300 text-xs font-semibold text-[#2563EB] hover:bg-[#EEF4FF] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {isId ? 'Tambah Akun Baru (Bank / E-Wallet / Tunai)' : 'Add Another Account (Bank / E-Wallet / Cash)'}
            </button>
          ) : (
            <div className="p-3.5 rounded-xl bg-[#EEF4FF] border border-blue-200 space-y-2.5">
              <div className="text-xs font-bold text-[#14213D]">
                {isId ? 'Akun Baru' : 'New Account'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  placeholder={isId ? 'Contoh: GoPay, BCA' : 'e.g. Savings Bank'}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <select
                  value={newAccType}
                  onChange={(e) => setNewAccType(e.target.value as AccountType)}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  <option value="cash">{isId ? 'Tunai' : 'Cash'}</option>
                  <option value="bank">{isId ? 'Bank' : 'Bank'}</option>
                  <option value="ewallet">{isId ? 'E-Wallet' : 'E-Wallet'}</option>
                  <option value="other">{isId ? 'Lainnya' : 'Other'}</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={newAccBal}
                  onChange={(e) => setNewAccBal(e.target.value)}
                  placeholder="0"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-right font-bold tabular-nums"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#64748B] hover:bg-white cursor-pointer"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleAddAccount}
                  className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                >
                  {isId ? 'Tambahkan' : 'Add'}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setBalanceModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
            >
              {isId ? 'Batal' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? (isId ? 'Menyimpan...' : 'Saving...') : isId ? 'Simpan Saldo' : 'Save Balances'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const FinancialTipsModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { profile, summary, setActivePage } = useFinance();
  if (!open) return null;
  const isId = profile.language === 'id';

  const tips = isId
    ? [
        {
          title: 'Catat pengeluaran kecil setiap hari',
          body: 'Kopi harian, ongkos parkir, dan jajan kecil sering menyumbang 15–25% kebocoran anggaran bulanan.',
        },
        {
          title: 'Gunakan aturan 50 / 30 / 20',
          body: 'Alokasikan sekitar 50% untuk kebutuhan pokok, 30% keinginan, dan minimal 20% untuk tabungan serta dana darurat.',
        },
        {
          title: 'Bangun dana darurat 3–6 bulan pengeluaran pokok',
          body: `Berdasarkan pengeluaran pokok bulanan Anda (${formatCurrency(profile.monthlyEssentialExpense, profile.currency, 'id')}), target ideal berkisar ${formatCurrency(profile.monthlyEssentialExpense * 3, profile.currency, 'id')} – ${formatCurrency(profile.monthlyEssentialExpense * 6, profile.currency, 'id')}.`,
        },
        {
          title: 'Pisahkan transfer internal dari pengeluaran',
          body: 'Memindahkan uang dari rekening bank ke dompet tunai tidak mengurangi kekayaan Anda—gunakan fitur Transfer Internal di FINORA.',
        },
      ]
    : [
        {
          title: 'Record small daily expenses',
          body: 'Daily coffees, snacks, and transit fees quietly account for 15–25% of monthly budget drift when untracked.',
        },
        {
          title: 'Apply the 50 / 30 / 20 guideline',
          body: 'Aim to keep essentials near 50% of income, flexible lifestyle spending near 30%, and at least 20% toward savings and debt payoff.',
        },
        {
          title: 'Target 3–6 months of essential expenses for emergencies',
          body: `With your recorded essential monthly baseline (${formatCurrency(profile.monthlyEssentialExpense, profile.currency, 'en')}), a 3–6 month reserve is ${formatCurrency(profile.monthlyEssentialExpense * 3, profile.currency, 'en')} – ${formatCurrency(profile.monthlyEssentialExpense * 6, profile.currency, 'en')}.`,
        },
        {
          title: 'Never double-count internal transfers',
          body: 'Moving cash between your bank and wallet does not change your net balance. Always record those as Internal Transfers.',
        },
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/45 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-blue-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-[#14213D]">
              {isId ? 'Panduan & Tips Finansial FINORA' : 'FINORA Smart Financial Habits'}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          {tips.map((t) => (
            <div key={t.title} className="p-4 rounded-xl bg-[#F5F8FF] border border-blue-100/70">
              <div className="text-sm font-bold text-[#14213D] mb-1">{t.title}</div>
              <p className="text-xs text-[#64748B] leading-relaxed">{t.body}</p>
            </div>
          ))}
          <div className="p-4 rounded-xl bg-[#EEF4FF] flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#14213D]">
                {isId ? 'Ingin analisis pribadi?' : 'Want personalized insights?'}
              </div>
              <div className="text-xs text-[#64748B]">
                {isId
                  ? `Saldo saat ini: ${formatCurrency(summary.currentBalance, profile.currency, 'id')}`
                  : `Current balance: ${formatCurrency(summary.currentBalance, profile.currency, 'en')}`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                setActivePage('ai');
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isId ? 'Tanya FINORA AI' : 'Ask FINORA AI'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts } = useFinance();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
            t.type === 'error'
              ? 'bg-red-50 border-red-200 text-[#EF4444]'
              : t.type === 'info'
                ? 'bg-white border-blue-200 text-[#14213D]'
                : 'bg-white border-emerald-200 text-[#16A36A]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};
