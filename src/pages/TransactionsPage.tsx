import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  Edit2,
  Filter,
  Plus,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDateLocalized, translateCategory } from '../lib/i18n';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types/finance';

export const TransactionsPage: React.FC = () => {
  const {
    profile,
    accounts,
    transactions,
    summary,
    openQuickTransaction,
    deleteTransactionAction,
    exportData,
    setBalanceModalOpen,
    txTypePreset,
    setTxTypePreset,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [queryText, setQueryText] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [accountFilter, setAccountFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (txTypePreset !== 'all') {
      setTypeFilter(txTypePreset);
      setTxTypePreset('all');
    }
  }, [txTypePreset, setTxTypePreset]);

  const allCategories = useMemo(
    () => Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES, 'Transfer'])),
    []
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && tx.category !== categoryFilter) return false;
      if (accountFilter !== 'All' && tx.accountId !== accountFilter && tx.toAccountId !== accountFilter)
        return false;
      if (startDate && tx.date < startDate) return false;
      if (endDate && tx.date > endDate) return false;
      if (
        q &&
        !tx.description.toLowerCase().includes(q) &&
        !tx.category.toLowerCase().includes(q) &&
        !(tx.notes || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, queryText, typeFilter, categoryFilter, accountFilter, startDate, endDate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
            {isId ? 'Transaksi & Akun Manual' : 'Transactions & Manual Accounts'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Catat pemasukan, pengeluaran, dan transfer internal antar akun Anda.'
              : 'Record income, expenses, and internal transfers across your manually tracked accounts.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportData('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-[#F5F8FF] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => openQuickTransaction('transfer')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EEF4FF] text-[#2563EB] text-xs font-bold hover:bg-blue-100 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {isId ? 'Transfer Internal' : 'Internal Transfer'}
          </button>
          <button
            type="button"
            onClick={() => openQuickTransaction('expense')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {isId ? 'Tambah Transaksi' : 'Add Transaction'}
          </button>
        </div>
      </div>

      {/* Account Balances Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs text-blue-100 font-medium">
              {isId ? 'Total Saldo Saat Ini' : 'Total Current Balance'}
            </div>
            <button
              type="button"
              onClick={() => setBalanceModalOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-[10.5px] font-bold text-white cursor-pointer"
            >
              <Edit2 className="w-2.5 h-2.5" />
              {isId ? 'Edit Saldo' : 'Edit'}
            </button>
          </div>
          <div className="text-xl font-extrabold tabular-nums mt-1 font-display">
            {formatCurrency(summary.currentBalance, cur, lang)}
          </div>
          <div className="text-[11px] text-blue-100 mt-1 tabular-nums">
            {isId ? 'Saldo Awal:' : 'Initial:'} {formatCurrency(summary.initialBalance, cur, lang, true)}
          </div>
        </div>

        {summary.accountBalances.map(({ account, balance }) => (
          <div
            key={account.id}
            className="bg-white rounded-2xl p-4 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#64748B] truncate">{account.name}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setBalanceModalOpen(true)}
                  className="p-1 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EEF4FF] cursor-pointer"
                  aria-label={isId ? 'Edit saldo akun' : 'Edit account balance'}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <Wallet className="w-4 h-4 text-[#2563EB]" />
              </div>
            </div>
            <div className="text-lg font-extrabold text-[#14213D] tabular-nums mt-1 font-display">
              {formatCurrency(balance, cur, lang)}
            </div>
            <div className="text-[11px] text-[#64748B] mt-1 tabular-nums">
              {account.type.toUpperCase()} · {isId ? 'Awal:' : 'Start:'}{' '}
              {formatCurrency(account.initialBalance, cur, lang, true)}
            </div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={isId ? 'Cari deskripsi atau catatan...' : 'Search description or notes...'}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'income' | 'expense' | 'transfer')}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="all">{isId ? 'Semua Tipe' : 'All Types'}</option>
            <option value="income">{isId ? 'Pemasukan' : 'Income'}</option>
            <option value="expense">{isId ? 'Pengeluaran' : 'Expense'}</option>
            <option value="transfer">{isId ? 'Transfer Internal' : 'Internal Transfer'}</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="All">{isId ? 'Semua Kategori' : 'All Categories'}</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>
                {translateCategory(c, lang)}
              </option>
            ))}
          </select>

          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="All">{isId ? 'Semua Akun' : 'All Accounts'}</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            <span>{isId ? 'Rentang Tanggal:' : 'Date Range:'}</span>
          </div>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-[#172554]"
          />
          <span>—</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-[#172554]"
          />
          {(queryText || typeFilter !== 'all' || categoryFilter !== 'All' || accountFilter !== 'All' || startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setTypeFilter('all');
                setCategoryFilter('All');
                setAccountFilter('All');
                setStartDate('');
                setEndDate('');
              }}
              className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
            >
              {isId ? 'Reset Filter' : 'Reset Filters'}
            </button>
          )}
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-2xl border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-[#64748B] mb-4">
              {isId
                ? 'Tidak ada transaksi yang cocok dengan filter.'
                : 'No transactions match your current view.'}
            </p>
            <button
              type="button"
              onClick={() => openQuickTransaction('expense')}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
            >
              + {isId ? 'Catat Transaksi Pertama' : 'Record First Transaction'}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-[#64748B] bg-[#F5F8FF]/60">
                  <th className="py-3 px-4">{isId ? 'Tanggal' : 'Date'}</th>
                  <th className="py-3 px-4">{isId ? 'Deskripsi' : 'Description'}</th>
                  <th className="py-3 px-4">{isId ? 'Kategori' : 'Category'}</th>
                  <th className="py-3 px-4">{isId ? 'Akun' : 'Account'}</th>
                  <th className="py-3 px-4 text-right">{isId ? 'Nominal' : 'Amount'}</th>
                  <th className="py-3 px-4 text-right">{isId ? 'Aksi' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((tx) => {
                  const accName = accounts.find((a) => a.id === tx.accountId)?.name || tx.accountId;
                  const toAccName = tx.toAccountId
                    ? accounts.find((a) => a.id === tx.toAccountId)?.name || tx.toAccountId
                    : '';
                  const isInc = tx.type === 'income';
                  const isTransfer = tx.type === 'transfer';

                  return (
                    <tr key={tx.id} className="hover:bg-[#F5F8FF]/60 transition-colors">
                      <td className="py-3.5 px-4 text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                        {formatDateLocalized(tx.date, lang)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isInc
                                ? 'bg-emerald-50 text-[#16A36A]'
                                : isTransfer
                                  ? 'bg-blue-50 text-[#2563EB]'
                                  : 'bg-rose-50 text-[#EF4444]'
                            }`}
                          >
                            {isInc ? (
                              <TrendingDown className="w-4 h-4" />
                            ) : isTransfer ? (
                              <ArrowLeftRight className="w-4 h-4" />
                            ) : (
                              <TrendingUp className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#14213D] truncate max-w-[240px]">
                              {tx.description}
                            </div>
                            {tx.notes && (
                              <div className="text-xs text-[#64748B] truncate max-w-[240px]">
                                {tx.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#172554]">
                        {translateCategory(tx.category, lang)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#64748B] whitespace-nowrap">
                        {isTransfer ? `${accName} → ${toAccName}` : accName}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-bold tabular-nums whitespace-nowrap ${
                          isInc ? 'text-[#16A36A]' : isTransfer ? 'text-[#2563EB]' : 'text-[#EF4444]'
                        }`}
                      >
                        {isInc ? '+ ' : isTransfer ? '⇄ ' : '- '}
                        {formatCurrency(tx.amount, cur, lang)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openQuickTransaction(tx.type, tx)}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EEF4FF] cursor-pointer"
                            aria-label="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTransactionAction(tx.id)}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 cursor-pointer"
                            aria-label="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
