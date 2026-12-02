import React, { useState } from 'react';
import {
  Download,
  Edit2,
  Globe,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  User as UserIcon,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../lib/i18n';
import { AccountType, CURRENCY_CONFIG, CurrencyCode, FinancialAccount, LanguageCode } from '../types/finance';

export const SettingsPage: React.FC = () => {
  const {
    user,
    isDemoMode,
    profile,
    accounts,
    updatePreferences,
    saveAccountAction,
    deleteAccountAction,
    loadDemoDataAction,
    resetToZeroAction,
    exportData,
    sendResetPassword,
    logout,
    deleteCurrentAccount,
    openAuthModal,
    notify,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [accModal, setAccModal] = useState<{ open: boolean; edit?: FinancialAccount | null }>({ open: false });
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<AccountType>('bank');
  const [accInitial, setAccInitial] = useState('0');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await updatePreferences({ displayName: displayName.trim() });
    notify(isId ? 'Profil diperbarui.' : 'Profile updated.', 'success');
  };

  const openNewAcc = () => {
    setAccName('');
    setAccType('bank');
    setAccInitial('0');
    setAccModal({ open: true, edit: null });
  };

  const openEditAcc = (a: FinancialAccount) => {
    setAccName(a.name);
    setAccType(a.type);
    setAccInitial(String(a.initialBalance));
    setAccModal({ open: true, edit: a });
  };

  const handleSaveAcc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) return;
    await saveAccountAction(
      {
        name: accName.trim(),
        type: accType,
        initialBalance: Math.max(0, Number(accInitial) || 0),
        color: accType === 'cash' ? '#16A36A' : accType === 'ewallet' ? '#8B5CF6' : '#2563EB',
      },
      accModal.edit?.id
    );
    setAccModal({ open: false, edit: null });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
          {isId ? 'Pengaturan & Akun' : 'Settings & Account'}
        </h1>
        <p className="text-sm text-[#64748B]">
          {isId
            ? 'Kelola profil, bahasa, mata uang, akun keuangan manual, privasi, dan ekspor data.'
            : 'Manage your profile, language, currency, manual accounts, privacy controls, and exports.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* User Profile */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-4">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#14213D]">{isId ? 'Profil Pengguna' : 'User Profile'}</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                {isId ? 'Nama Tampilan' : 'Display Name'}
              </label>
              <input
                type="text"
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Email</label>
              <input
                type="text"
                disabled
                value={user?.email || profile.email || 'Local Demo Mode'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#64748B]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
            >
              {isId ? 'Simpan Profil' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Language & Currency */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-4">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#14213D]">
              {isId ? 'Bahasa & Mata Uang' : 'Language & Currency'}
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                {isId ? 'Bahasa Aplikasi' : 'Application Language'}
              </label>
              <select
                value={profile.language}
                onChange={(e) => {
                  const next = e.target.value as LanguageCode;
                  updatePreferences({ language: next });
                  notify(next === 'id' ? 'Bahasa diubah ke Indonesia.' : 'Language switched to English.', 'success');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="en">English (Default)</option>
                <option value="id">Bahasa Indonesia</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                {isId ? 'Mata Uang Utama' : 'Display Currency'}
              </label>
              <select
                value={profile.currency}
                onChange={(e) => {
                  const next = e.target.value as CurrencyCode;
                  updatePreferences({ currency: next });
                  notify(isId ? `Mata uang diubah ke ${next}.` : `Currency updated to ${next}.`, 'success');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {Object.keys(CURRENCY_CONFIG).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_CONFIG[code as CurrencyCode].name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Financial Accounts */}
      <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Wallet className="w-5 h-5 text-[#2563EB]" />
            <div>
              <h2 className="text-base font-bold text-[#14213D]">
                {isId ? 'Akun Keuangan Manual & Saldo Awal' : 'Manual Accounts & Initial Balances'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {isId
                  ? 'Masukkan saldo awal Tunai, Rekening Bank, atau E-Wallet Anda (atau biarkan 0).'
                  : 'Enter starting balances for Cash, Bank, or E-Wallet accounts (or leave at 0).'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openNewAcc}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF4FF] text-[#2563EB] text-xs font-bold hover:bg-blue-100 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {isId ? 'Tambah Akun' : 'Add Account'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="p-4 rounded-xl bg-[#F5F8FF] border border-blue-100/80 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#14213D] truncate">{acc.name}</div>
                <div className="text-xs text-[#64748B] tabular-nums">
                  {acc.type.toUpperCase()} · {isId ? 'Awal:' : 'Initial:'}{' '}
                  {formatCurrency(acc.initialBalance, cur, lang)}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditAcc(acc)}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                {accounts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteAccountAction(acc.id)}
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data, Privacy & Account Security */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#14213D]">
              {isId ? 'Privasi, Ekspor & Reset Data' : 'Privacy, Data Export & Reset'}
            </h2>
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F5F8FF] cursor-pointer">
            <span className="text-xs font-semibold text-[#14213D]">
              {isId ? 'Izinkan FINORA AI membaca ringkasan catatan' : 'Allow FINORA AI to analyze recorded summary'}
            </span>
            <input
              type="checkbox"
              checked={profile.aiConsent}
              onChange={(e) => updatePreferences({ aiConsent: e.target.checked })}
              className="w-4 h-4 accent-[#2563EB]"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportData('csv')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#14213D] hover:bg-[#F5F8FF] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isId ? 'Ekspor Transaksi CSV' : 'Export Transactions CSV'}
            </button>
            <button
              type="button"
              onClick={() => exportData('json')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#14213D] hover:bg-[#F5F8FF] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isId ? 'Backup Lengkap JSON' : 'Full Backup JSON'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={loadDemoDataAction}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF4FF] text-[#2563EB] text-xs font-bold hover:bg-blue-100 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isId ? 'Muat Data Demo Realistis' : 'Load Realistic Demo Data'}
            </button>
            <button
              type="button"
              onClick={resetToZeroAction}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-[#14213D] text-xs font-bold hover:bg-slate-200 cursor-pointer"
            >
              {isId ? 'Reset Mulai dari 0' : 'Start Fresh at Zero'}
            </button>
          </div>
        </div>

        {/* Account Auth & Deletion */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#14213D]">
              {isId ? 'Keamanan Akun' : 'Account Security'}
            </h2>
          </div>

          {isDemoMode ? (
            <div className="space-y-3">
              <p className="text-xs text-[#64748B]">
                {isId
                  ? 'Anda saat ini memakai Mode Demo lokal. Masuk untuk menyinkronkan seluruh data ke akun cloud Firebase pribadi Anda.'
                  : 'You are currently in local Demo Mode. Sign in to persist your financial records securely in your private cloud account.'}
              </p>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
              >
                {isId ? 'Masuk / Daftar Akun' : 'Sign In / Create Account'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {user?.email && (
                  <button
                    type="button"
                    onClick={() => sendResetPassword(user.email!)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#14213D] hover:bg-[#F5F8FF] cursor-pointer"
                  >
                    {isId ? 'Kirim Email Reset Password' : 'Send Password Reset Email'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-[#14213D] text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {isId ? 'Keluar' : 'Sign Out'}
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-xs font-bold text-[#EF4444] hover:underline cursor-pointer"
                  >
                    {isId ? 'Hapus Akun & Seluruh Data Permanen' : 'Delete Account & All Data Permanently'}
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                    <p className="text-xs text-[#EF4444] font-semibold">
                      {isId
                        ? 'Tindakan ini permanen dan menghapus seluruh catatan Anda. Lanjutkan?'
                        : 'This permanently deletes your account and all financial records. Continue?'}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1.5 rounded-lg bg-white text-xs font-semibold text-[#64748B] cursor-pointer"
                      >
                        {isId ? 'Batal' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={deleteCurrentAccount}
                        className="px-3 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-bold cursor-pointer"
                      >
                        {isId ? 'Ya, Hapus Akun' : 'Yes, Delete Account'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Account Modal */}
      {accModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-4">
              {accModal.edit ? (isId ? 'Edit Akun' : 'Edit Account') : isId ? 'Tambah Akun Manual' : 'Add Manual Account'}
            </h3>
            <form onSubmit={handleSaveAcc} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nama Akun' : 'Account Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder={isId ? 'Contoh: Dompet Tunai, Bank BCA' : 'e.g. Cash Wallet, Checking'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Tipe Akun' : 'Account Type'}
                </label>
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value as AccountType)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="cash">{isId ? 'Tunai (Cash)' : 'Cash'}</option>
                  <option value="bank">{isId ? 'Rekening Bank' : 'Bank Account'}</option>
                  <option value="ewallet">{isId ? 'Dompet Digital (E-Wallet)' : 'E-Wallet'}</option>
                  <option value="other">{isId ? 'Lainnya' : 'Other'}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Saldo Awal Manual' : 'Manual Initial Balance'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={accInitial}
                  onChange={(e) => setAccInitial(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold tabular-nums"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAccModal({ open: false, edit: null })}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                >
                  {isId ? 'Simpan' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
