import React, { useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Car,
  Edit2,
  GraduationCap,
  Home,
  Laptop,
  Plane,
  Plus,
  Smartphone,
  Target,
  Trash2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDateLocalized, getTodayISO } from '../lib/i18n';
import { SavingsGoal } from '../types/finance';

const ICON_OPTIONS = [
  { id: 'smartphone', label: 'Phone', Icon: Smartphone },
  { id: 'laptop', label: 'Laptop', Icon: Laptop },
  { id: 'graduation', label: 'Education', Icon: GraduationCap },
  { id: 'car', label: 'Vehicle', Icon: Car },
  { id: 'plane', label: 'Vacation', Icon: Plane },
  { id: 'home', label: 'House', Icon: Home },
  { id: 'target', label: 'Goal', Icon: Target },
];

export const SavingsPage: React.FC = () => {
  const {
    profile,
    savingsGoals,
    goalEntries,
    summary,
    saveSavingsGoalAction,
    deleteSavingsGoalAction,
    recordGoalEntryAction,
    notify,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [goalModal, setGoalModal] = useState<{ open: boolean; edit?: SavingsGoal | null }>({ open: false });
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('smartphone');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [deadline, setDeadline] = useState(getTodayISO());

  const [entryModal, setEntryModal] = useState<{
    open: boolean;
    goal?: SavingsGoal;
    type: 'deposit' | 'withdrawal';
  }>({ open: false, type: 'deposit' });
  const [entryAmount, setEntryAmount] = useState('');
  const [entryDate, setEntryDate] = useState(getTodayISO());
  const [entryNotes, setEntryNotes] = useState('');

  const savingsEntries = goalEntries.filter((e) => e.scope === 'savings');

  const openCreate = () => {
    setName('');
    setIcon('smartphone');
    setTargetAmount('');
    setCurrentAmount('0');
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    setDeadline(d.toISOString().slice(0, 10));
    setGoalModal({ open: true, edit: null });
  };

  const openEdit = (g: SavingsGoal) => {
    setName(g.name);
    setIcon(g.icon);
    setTargetAmount(String(g.targetAmount));
    setCurrentAmount(String(g.currentAmount));
    setDeadline(g.deadline);
    setGoalModal({ open: true, edit: g });
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(targetAmount);
    const curr = Math.max(0, Number(currentAmount) || 0);
    if (!name.trim() || !Number.isFinite(target) || target <= 0) {
      notify(isId ? 'Isi nama target dan nominal valid.' : 'Provide a valid goal name and target.', 'error');
      return;
    }
    await saveSavingsGoalAction(
      {
        name: name.trim(),
        icon,
        targetAmount: target,
        currentAmount: curr,
        deadline,
      },
      goalModal.edit?.id
    );
    setGoalModal({ open: false, edit: null });
  };

  const handleRecordEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryModal.goal) return;
    const amt = Number(entryAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      notify(isId ? 'Nominal harus lebih dari 0.' : 'Amount must be greater than 0.', 'error');
      return;
    }
    if (entryModal.type === 'withdrawal' && amt > entryModal.goal.currentAmount) {
      notify(isId ? 'Penarikan melebihi saldo tujuan.' : 'Withdrawal exceeds current goal balance.', 'error');
      return;
    }
    await recordGoalEntryAction({
      scope: 'savings',
      goalId: entryModal.goal.id,
      type: entryModal.type,
      amount: amt,
      date: entryDate,
      notes: entryNotes.trim() || undefined,
    });
    setEntryModal({ open: false, type: 'deposit' });
    setEntryAmount('');
    setEntryNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
            {isId ? 'Tujuan Tabungan' : 'Savings Goals'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Buat target tabungan tanpa batas dan catat setoran atau penarikan secara manual.'
              : 'Create unlimited savings goals and manually record deposits and withdrawals.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {isId ? 'Buat Target Baru' : 'New Savings Goal'}
        </button>
      </div>

      {/* Overview Banner */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-indigo-100">
            {isId ? 'Total Tabungan Tercatat' : 'Total Recorded Savings'}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 font-display">
            {formatCurrency(summary.totalSavings, cur, lang)}
          </div>
          <div className="text-xs text-indigo-100 mt-1 tabular-nums">
            {isId ? 'Target gabungan:' : 'Combined targets:'}{' '}
            {formatCurrency(summary.totalSavingsTarget, cur, lang)} ({summary.savingsOverallPct}%)
          </div>
        </div>
        <div className="text-xs text-indigo-100 max-w-xs">
          {isId
            ? 'Semua kontribusi tabungan dicatat secara manual. FINORA tidak pernah menahan atau memotong dana Anda.'
            : 'All savings contributions are manually tracked. FINORA never requires actual deposits.'}
        </div>
      </div>

      {/* Goals Grid */}
      {savingsGoals.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-blue-100 text-center">
          <p className="text-sm text-[#64748B] mb-4">
            {isId ? 'Belum ada tujuan tabungan.' : 'No savings goals created yet.'}
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
          >
            + {isId ? 'Tambah Target Pertama' : 'Create First Goal'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savingsGoals.map((g) => {
            const IconObj = ICON_OPTIONS.find((o) => o.id === g.icon)?.Icon || Target;
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
            return (
              <div
                key={g.id}
                className="bg-white rounded-2xl p-5 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center shrink-0">
                        <IconObj className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#14213D] truncate">{g.name}</div>
                        <div className="text-xs text-[#64748B]">
                          {isId ? 'Target:' : 'Deadline:'} {formatDateLocalized(g.deadline, lang)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(g)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EEF4FF] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavingsGoalAction(g.id)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between tabular-nums">
                    <span className="text-lg font-extrabold text-[#14213D]">
                      {formatCurrency(g.currentAmount, cur, lang)}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      / {formatCurrency(g.targetAmount, cur, lang)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 mt-2">
                    <div className="flex-1 h-2.5 rounded-full bg-[#EEF4FF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#14213D] tabular-nums">{pct}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setEntryDate(getTodayISO());
                      setEntryModal({ open: true, goal: g, type: 'deposit' });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-50 text-[#16A36A] text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                  >
                    <ArrowDownCircle className="w-3.5 h-3.5" />
                    {isId ? 'Setor' : 'Deposit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEntryDate(getTodayISO());
                      setEntryModal({ open: true, goal: g, type: 'withdrawal' });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#F5F8FF] text-[#64748B] text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    {isId ? 'Tarik' : 'Withdraw'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Deposit / Withdrawal History */}
      <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
        <h2 className="text-base font-bold text-[#14213D] mb-4">
          {isId ? 'Riwayat Setoran & Penarikan Tabungan' : 'Savings Deposit & Withdrawal History'}
        </h2>
        {savingsEntries.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            {isId ? 'Belum ada riwayat setoran atau penarikan.' : 'No deposit or withdrawal records yet.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {savingsEntries.map((entry) => {
              const goalName = savingsGoals.find((g) => g.id === entry.goalId)?.name || 'Goal';
              const isDep = entry.type === 'deposit';
              return (
                <div key={entry.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-semibold text-[#14213D]">
                      {goalName} · {isDep ? (isId ? 'Setoran' : 'Deposit') : isId ? 'Penarikan' : 'Withdrawal'}
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {formatDateLocalized(entry.date, lang)}
                      {entry.notes ? ` · ${entry.notes}` : ''}
                    </div>
                  </div>
                  <div className={`font-bold tabular-nums ${isDep ? 'text-[#16A36A]' : 'text-[#EF4444]'}`}>
                    {isDep ? '+' : '-'} {formatCurrency(entry.amount, cur, lang)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create/Edit Goal Modal */}
      {goalModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-4">
              {goalModal.edit
                ? isId
                  ? 'Edit Target Tabungan'
                  : 'Edit Savings Goal'
                : isId
                  ? 'Target Tabungan Baru'
                  : 'New Savings Goal'}
            </h3>
            <form onSubmit={handleSaveGoal} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nama Target' : 'Goal Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isId ? 'Contoh: Laptop Baru, Rumah, Liburan' : 'e.g. New Laptop, Vacation'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Ikon' : 'Icon'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map(({ id, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setIcon(id)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border cursor-pointer ${
                        icon === id
                          ? 'bg-[#EEF4FF] border-[#2563EB] text-[#2563EB]'
                          : 'border-slate-200 text-[#64748B]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Target Nominal' : 'Target Amount'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                {!goalModal.edit && (
                  <div>
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">
                      {isId ? 'Saldo Awal' : 'Starting Amount'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={currentAmount}
                      onChange={(e) => setCurrentAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                    />
                  </div>
                )}
                <div className={goalModal.edit ? '' : 'col-span-2'}>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Batas Waktu' : 'Target Deadline'}
                  </label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGoalModal({ open: false, edit: null })}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                >
                  {isId ? 'Simpan Target' : 'Save Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deposit / Withdrawal Modal */}
      {entryModal.open && entryModal.goal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-1">
              {entryModal.type === 'deposit'
                ? isId
                  ? 'Catat Setoran Tabungan'
                  : 'Record Savings Deposit'
                : isId
                  ? 'Catat Penarikan Tabungan'
                  : 'Record Savings Withdrawal'}
            </h3>
            <p className="text-xs text-[#64748B] mb-4">{entryModal.goal.name}</p>
            <form onSubmit={handleRecordEntry} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nominal' : 'Amount'}
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  required
                  value={entryAmount}
                  onChange={(e) => setEntryAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Tanggal' : 'Date'}
                </label>
                <input
                  type="date"
                  required
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Catatan (opsional)' : 'Notes (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={entryNotes}
                  onChange={(e) => setEntryNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEntryModal({ open: false, type: 'deposit' })}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                >
                  {isId ? 'Simpan Catatan' : 'Record Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
