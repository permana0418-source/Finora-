import React, { useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Calculator, Lightbulb, Shield } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDateLocalized, getTodayISO } from '../lib/i18n';
import { RingGauge } from '../components/Charts';

export const EmergencyFundPage: React.FC = () => {
  const { profile, goalEntries, summary, updatePreferences, recordGoalEntryAction, notify } = useFinance();
  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [essentialExpense, setEssentialExpense] = useState(String(profile.monthlyEssentialExpense || 1000));
  const [monthsTarget, setMonthsTarget] = useState(6);
  const [customTarget, setCustomTarget] = useState(String(profile.emergencyFundTarget || 0));

  const [entryModal, setEntryModal] = useState<{ open: boolean; type: 'deposit' | 'withdrawal' }>({
    open: false,
    type: 'deposit',
  });
  const [entryAmount, setEntryAmount] = useState('');
  const [entryDate, setEntryDate] = useState(getTodayISO());
  const [entryNotes, setEntryNotes] = useState('');

  const emergencyEntries = goalEntries.filter((e) => e.scope === 'emergency');
  const suggestedTarget = (Number(essentialExpense) || 0) * monthsTarget;

  const handleApplyCalculator = async (e: React.FormEvent) => {
    e.preventDefault();
    const monthly = Math.max(0, Number(essentialExpense) || 0);
    const target = Math.max(0, Number(customTarget) || 0);
    await updatePreferences({
      monthlyEssentialExpense: monthly,
      emergencyFundTarget: target,
    });
    notify(isId ? 'Target dana darurat diperbarui.' : 'Emergency fund target updated.', 'success');
  };

  const handleRecordEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(entryAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      notify(isId ? 'Nominal harus lebih dari 0.' : 'Amount must be greater than 0.', 'error');
      return;
    }
    if (entryModal.type === 'withdrawal' && amt > summary.emergencyCurrent) {
      notify(isId ? 'Penarikan melebihi dana darurat tercatat.' : 'Withdrawal exceeds recorded emergency fund.', 'error');
      return;
    }
    await recordGoalEntryAction({
      scope: 'emergency',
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
            {isId ? 'Dana Darurat' : 'Emergency Fund'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Hitung kebutuhan dana darurat 3–6 bulan pengeluaran pokok dan catat kontribusi secara manual.'
              : 'Calculate 3–6 months of essential expenses and track your emergency reserve manually.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEntryDate(getTodayISO());
              setEntryModal({ open: true, type: 'withdrawal' });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#64748B] hover:bg-slate-50 cursor-pointer"
          >
            <ArrowUpCircle className="w-4 h-4" />
            {isId ? 'Catat Penarikan' : 'Record Withdrawal'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEntryDate(getTodayISO());
              setEntryModal({ open: true, type: 'deposit' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16A36A] text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
          >
            <ArrowDownCircle className="w-4 h-4" />
            {isId ? 'Tambah Kontribusi' : 'Record Contribution'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Progress Gauge & Summary */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.04)] flex flex-col justify-between space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#14213D]">
                {isId ? 'Status Dana Darurat' : 'Emergency Reserve Status'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {isId ? 'Tercatat secara manual' : 'Manually recorded reserve'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 py-2">
            <RingGauge percentage={summary.emergencyPct} />
            <div>
              <div className="text-2xl font-extrabold text-[#14213D] tabular-nums font-display">
                {formatCurrency(summary.emergencyCurrent, cur, lang)}
              </div>
              <div className="text-xs text-[#64748B] mt-1 tabular-nums">
                {isId ? 'dari target' : 'of target'}{' '}
                <strong className="text-[#14213D]">{formatCurrency(summary.emergencyTarget, cur, lang)}</strong>
              </div>
              <div className="text-xs text-[#2563EB] font-semibold mt-2">
                {summary.emergencyCurrent >= summary.emergencyTarget && summary.emergencyTarget > 0
                  ? isId
                    ? 'Target dana darurat tercapai!'
                    : 'Emergency fund target achieved!'
                  : summary.estimatedCompletionDate
                    ? `${isId ? 'Perkiraan selesai:' : 'Est. completion:'} ${formatDateLocalized(
                        summary.estimatedCompletionDate,
                        lang
                      )}`
                    : isId
                      ? 'Catat kontribusi rutin untuk estimasi tanggal selesai'
                      : 'Record contributions to estimate completion date'}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FEF9E7] border border-amber-200/70 flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-[#172554] leading-relaxed">
              <strong>{isId ? 'Edukasi Dana Darurat:' : 'Why 3–6 Months?'}</strong>{' '}
              {isId
                ? 'Dana darurat melindungi Anda dari pengeluaran tak terduga seperti biaya medis, perbaikan darurat, atau masa transisi kerja tanpa harus berutang.'
                : 'An emergency fund cushions unexpected medical bills, urgent repairs, or income gaps without forcing you into high-interest debt.'}
            </div>
          </div>
        </div>

        {/* Essential Expense Calculator */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.04)]">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#14213D]">
                {isId ? 'Kalkulator Pengeluaran Pokok Bulanan' : 'Monthly Essential Expense Calculator'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {isId
                  ? 'Hitung kebutuhan pokok (sewa, makan, tagihan, kesehatan) untuk menentukan target.'
                  : 'Include housing, food, utilities, transport, and healthcare to size your target.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleApplyCalculator} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                  {isId ? 'Pengeluaran Pokok / Bulan' : 'Monthly Essential Expenses'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={essentialExpense}
                  onChange={(e) => {
                    setEssentialExpense(e.target.value);
                    setCustomTarget(String((Number(e.target.value) || 0) * monthsTarget));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                  {isId ? 'Cakupan Bulan' : 'Coverage Months'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[3, 6, 9].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMonthsTarget(m);
                        setCustomTarget(String((Number(essentialExpense) || 0) * m));
                      }}
                      className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        monthsTarget === m
                          ? 'bg-[#EEF4FF] border-[#2563EB] text-[#2563EB]'
                          : 'border-slate-200 text-[#64748B]'
                      }`}
                    >
                      {m} {isId ? 'Bln' : 'Mo'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F8FF] border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#64748B]">
                  {isId ? `Rekomendasi (${monthsTarget} bulan):` : `Recommended (${monthsTarget} months):`}
                </div>
                <div className="text-lg font-extrabold text-[#2563EB] tabular-nums">
                  {formatCurrency(suggestedTarget, cur, lang)}
                </div>
              </div>
              <div className="sm:w-52">
                <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                  {isId ? 'Target Dana Darurat Anda' : 'Your Emergency Target'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
              >
                {isId ? 'Simpan Target Dana Darurat' : 'Save Emergency Target'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
        <h2 className="text-base font-bold text-[#14213D] mb-4">
          {isId ? 'Riwayat Kontribusi & Penarikan Dana Darurat' : 'Contribution & Withdrawal History'}
        </h2>
        {emergencyEntries.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            {isId ? 'Belum ada catatan riwayat dana darurat.' : 'No emergency fund entries recorded yet.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {emergencyEntries.map((entry) => {
              const isDep = entry.type === 'deposit';
              return (
                <div key={entry.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-semibold text-[#14213D]">
                      {isDep
                        ? isId
                          ? 'Kontribusi Dana Darurat'
                          : 'Emergency Contribution'
                        : isId
                          ? 'Penarikan Dana Darurat'
                          : 'Emergency Withdrawal'}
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

      {entryModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-4">
              {entryModal.type === 'deposit'
                ? isId
                  ? 'Catat Kontribusi Dana Darurat'
                  : 'Record Emergency Contribution'
                : isId
                  ? 'Catat Penarikan Dana Darurat'
                  : 'Record Emergency Withdrawal'}
            </h3>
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
                  {isId ? 'Simpan' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
