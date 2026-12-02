import React, { useState } from 'react';
import { CheckCircle2, Edit2, Plus, Receipt, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDateLocalized, getTodayISO } from '../lib/i18n';
import { DebtDirection, DebtRecord } from '../types/finance';

export const DebtManagerPage: React.FC = () => {
  const {
    profile,
    debts,
    debtPayments,
    summary,
    saveDebtAction,
    recordDebtPaymentAction,
    deleteDebtAction,
    notify,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [tab, setTab] = useState<'all' | 'borrowed' | 'lent'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DebtRecord | null>(null);
  const [direction, setDirection] = useState<DebtDirection>('borrowed');
  const [personOrEntity, setPersonOrEntity] = useState('');
  const [description, setDescription] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [installmentAmount, setInstallmentAmount] = useState('');
  const [dueDate, setDueDate] = useState(getTodayISO());

  const [payModal, setPayModal] = useState<{ open: boolean; debt?: DebtRecord }>({ open: false });
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(getTodayISO());
  const [payNotes, setPayNotes] = useState('');

  const filtered = debts.filter((d) => tab === 'all' || d.direction === tab);

  const openNew = () => {
    setEditing(null);
    setDirection('borrowed');
    setPersonOrEntity('');
    setDescription('');
    setTotalAmount('');
    setInstallmentAmount('');
    setDueDate(getTodayISO());
    setFormOpen(true);
  };

  const openEdit = (d: DebtRecord) => {
    setEditing(d);
    setDirection(d.direction);
    setPersonOrEntity(d.personOrEntity);
    setDescription(d.description);
    setTotalAmount(String(d.totalAmount));
    setInstallmentAmount(String(d.installmentAmount));
    setDueDate(d.dueDate);
    setFormOpen(true);
  };

  const handleSaveDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(totalAmount);
    const inst = Math.max(0, Number(installmentAmount) || 0);
    if (!personOrEntity.trim() || !description.trim() || !Number.isFinite(total) || total <= 0) {
      notify(isId ? 'Isi semua data utang dengan benar.' : 'Please enter valid debt details.', 'error');
      return;
    }
    await saveDebtAction(
      {
        direction,
        personOrEntity: personOrEntity.trim(),
        description: description.trim(),
        totalAmount: total,
        remainingAmount: editing ? Math.min(total, editing.remainingAmount) : total,
        installmentAmount: inst,
        dueDate,
        status: editing ? editing.status : 'active',
      },
      editing?.id
    );
    setFormOpen(false);
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModal.debt) return;
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      notify(isId ? 'Nominal pembayaran harus lebih dari 0.' : 'Payment must be greater than 0.', 'error');
      return;
    }
    await recordDebtPaymentAction(payModal.debt, amt, payDate, payNotes.trim() || undefined);
    setPayModal({ open: false });
    setPayAmount('');
    setPayNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
            {isId ? 'Manajer Utang & Piutang' : 'Debt Manager'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Catat uang yang dipinjam, dipinjamkan, cicilan, jatuh tempo, dan riwayat pelunasan.'
              : 'Track money borrowed, money lent, installments, deadlines, and repayment history.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {isId ? 'Catat Utang / Piutang' : 'Record Debt / Loan'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-rose-100 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <div className="text-xs font-semibold text-[#64748B]">
            {isId ? 'Sisa Utang (Uang Dipinjam)' : 'Remaining Debt (Money Borrowed)'}
          </div>
          <div className="text-2xl font-extrabold text-[#EF4444] tabular-nums mt-1 font-display">
            {formatCurrency(summary.totalBorrowedRemaining, cur, lang)}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <div className="text-xs font-semibold text-[#64748B]">
            {isId ? 'Piutang Aktif (Uang Dipinjamkan)' : 'Active Receivables (Money Lent)'}
          </div>
          <div className="text-2xl font-extrabold text-[#16A36A] tabular-nums mt-1 font-display">
            {formatCurrency(summary.totalLentRemaining, cur, lang)}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex p-1 bg-white rounded-xl border border-blue-100 gap-1">
        {(['all', 'borrowed', 'lent'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              tab === key ? 'bg-[#EEF4FF] text-[#2563EB]' : 'text-[#64748B] hover:text-[#14213D]'
            }`}
          >
            {key === 'all'
              ? isId
                ? 'Semua'
                : 'All'
              : key === 'borrowed'
                ? isId
                  ? 'Utang (Dipinjam)'
                  : 'Borrowed'
                : isId
                  ? 'Piutang (Dipinjamkan)'
                  : 'Lent'}
          </button>
        ))}
      </div>

      {/* Debt Records */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-blue-100 text-center text-sm text-[#64748B]">
          {isId ? 'Belum ada catatan utang atau piutang.' : 'No debt or lending records yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((d) => {
            const paidAmt = Math.max(0, d.totalAmount - d.remainingAmount);
            const pct = d.totalAmount > 0 ? Math.min(100, Math.round((paidAmt / d.totalAmount) * 100)) : 100;
            const isPaid = d.status === 'paid' || d.remainingAmount <= 0;

            return (
              <div
                key={d.id}
                className="bg-white rounded-2xl p-5 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#2563EB]">
                      {d.direction === 'borrowed'
                        ? isId
                          ? 'Utang Saya'
                          : 'Money Borrowed'
                        : isId
                          ? 'Piutang Saya'
                          : 'Money Lent'}
                    </div>
                    <div className="text-base font-extrabold text-[#14213D] mt-0.5">
                      {d.personOrEntity}
                    </div>
                    <div className="text-xs text-[#64748B]">{d.description}</div>
                  </div>

                  <div className="flex items-center gap-1">
                    {!isPaid && (
                      <button
                        type="button"
                        onClick={() => openEdit(d)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EEF4FF] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteDebtAction(d.id)}
                      className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs bg-[#F5F8FF] p-3 rounded-xl">
                  <div>
                    <div className="text-[#64748B]">{isId ? 'Total' : 'Total'}</div>
                    <div className="font-bold text-[#14213D] tabular-nums mt-0.5">
                      {formatCurrency(d.totalAmount, cur, lang, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">{isId ? 'Sisa' : 'Remaining'}</div>
                    <div className="font-bold text-[#EF4444] tabular-nums mt-0.5">
                      {formatCurrency(d.remainingAmount, cur, lang, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">{isId ? 'Cicilan' : 'Installment'}</div>
                    <div className="font-bold text-[#14213D] tabular-nums mt-0.5">
                      {formatCurrency(d.installmentAmount, cur, lang, true)}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[#64748B] mb-1.5 tabular-nums">
                    <span>
                      {pct}% {isId ? 'terbayar' : 'repaid'}
                    </span>
                    <span>
                      {isId ? 'Jatuh tempo:' : 'Due:'} {formatDateLocalized(d.dueDate, lang)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEF4FF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#16A36A]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  {isPaid ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A36A]">
                      <CheckCircle2 className="w-4 h-4" />
                      {isId ? 'Lunas' : 'Paid Off'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPayAmount(String(Math.min(d.remainingAmount, d.installmentAmount || d.remainingAmount)));
                        setPayDate(getTodayISO());
                        setPayModal({ open: true, debt: d });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      {isId ? 'Catat Pembayaran' : 'Record Repayment'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Repayment History */}
      <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
        <h2 className="text-base font-bold text-[#14213D] mb-4">
          {isId ? 'Riwayat Pembayaran Cicilan' : 'Repayment History'}
        </h2>
        {debtPayments.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            {isId ? 'Belum ada pembayaran tercatat.' : 'No repayments recorded yet.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {debtPayments.map((p) => {
              const debt = debts.find((d) => d.id === p.debtId);
              return (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-semibold text-[#14213D]">
                      {debt ? debt.personOrEntity : 'Debt'} · {debt?.description || ''}
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {formatDateLocalized(p.date, lang)}
                      {p.notes ? ` · ${p.notes}` : ''}
                    </div>
                  </div>
                  <div className="font-bold text-[#16A36A] tabular-nums">
                    {formatCurrency(p.amount, cur, lang)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Debt Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-4">
              {editing ? (isId ? 'Edit Catatan' : 'Edit Debt Record') : isId ? 'Catat Utang / Piutang' : 'New Debt Record'}
            </h3>
            <form onSubmit={handleSaveDebt} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5F8FF] rounded-xl">
                <button
                  type="button"
                  onClick={() => setDirection('borrowed')}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    direction === 'borrowed' ? 'bg-white text-[#EF4444] shadow-xs' : 'text-[#64748B]'
                  }`}
                >
                  {isId ? 'Saya Meminjam (Utang)' : 'Money Borrowed'}
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('lent')}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    direction === 'lent' ? 'bg-white text-[#16A36A] shadow-xs' : 'text-[#64748B]'
                  }`}
                >
                  {isId ? 'Saya Meminjamkan' : 'Money Lent'}
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Pihak / Nama' : 'Person or Institution'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={personOrEntity}
                  onChange={(e) => setPersonOrEntity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Keterangan' : 'Description'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Total Nominal' : 'Total Amount'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Cicilan / Bulan' : 'Installment'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={installmentAmount}
                    onChange={(e) => setInstallmentAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Tanggal Jatuh Tempo' : 'Due Date'}
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                >
                  {isId ? 'Simpan' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {payModal.open && payModal.debt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-1">
              {isId ? 'Catat Pembayaran' : 'Record Repayment'}
            </h3>
            <p className="text-xs text-[#64748B] mb-4">{payModal.debt.personOrEntity}</p>
            <form onSubmit={handlePay} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nominal Bayar' : 'Payment Amount'}
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={payModal.debt.remainingAmount}
                  step="any"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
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
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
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
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayModal({ open: false })}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#16A36A] text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                >
                  {isId ? 'Simpan Pembayaran' : 'Save Repayment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
