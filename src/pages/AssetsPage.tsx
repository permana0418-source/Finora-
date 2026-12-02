import React, { useState } from 'react';
import { Briefcase, Edit2, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../lib/i18n';
import { AssetCategory, AssetItem, AssetKind } from '../types/finance';

export const AssetsPage: React.FC = () => {
  const {
    profile,
    assets,
    summary,
    saveAssetAction,
    deleteAssetAction,
    notify,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AssetItem | null>(null);
  const [kind, setKind] = useState<AssetKind>('asset');
  const [category, setCategory] = useState<AssetCategory>('bank');
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [notes, setNotes] = useState('');

  const assetList = assets.filter((a) => a.kind === 'asset');
  const liabilityList = assets.filter((a) => a.kind === 'liability');

  const openNew = (defaultKind: AssetKind) => {
    setEditing(null);
    setKind(defaultKind);
    setCategory(defaultKind === 'asset' ? 'bank' : 'loan');
    setName('');
    setValue('');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (item: AssetItem) => {
    setEditing(item);
    setKind(item.kind);
    setCategory(item.category);
    setName(item.name);
    setValue(String(item.value));
    setNotes(item.notes || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(value);
    if (!name.trim() || !Number.isFinite(num) || num < 0) {
      notify(isId ? 'Isi nama dan nilai valid (>= 0).' : 'Enter a valid name and value (>= 0).', 'error');
      return;
    }
    await saveAssetAction(
      {
        kind,
        category,
        name: name.trim(),
        value: num,
        notes: notes.trim() || undefined,
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const handleSyncBalances = async () => {
    const existingCash = assets.find((a) => a.name === 'Tracked Account Balances');
    await saveAssetAction(
      {
        kind: 'asset',
        category: 'bank',
        name: 'Tracked Account Balances',
        value: Math.max(0, summary.currentBalance),
        notes: isId ? 'Disinkronkan dari akun manual FINORA' : 'Synced from FINORA tracked accounts',
      },
      existingCash?.id
    );
  };

  const assetCats: Array<{ id: AssetCategory; label: string }> = [
    { id: 'cash', label: isId ? 'Tunai' : 'Cash' },
    { id: 'bank', label: isId ? 'Saldo Bank' : 'Bank Balance' },
    { id: 'savings', label: isId ? 'Tabungan' : 'Savings' },
    { id: 'investment', label: isId ? 'Investasi' : 'Investments' },
    { id: 'property', label: isId ? 'Properti' : 'Property' },
    { id: 'other', label: isId ? 'Aset Lainnya' : 'Other Assets' },
  ];

  const liabilityCats: Array<{ id: AssetCategory; label: string }> = [
    { id: 'loan', label: isId ? 'Pinjaman' : 'Loan' },
    { id: 'credit_card', label: isId ? 'Kartu Kredit' : 'Credit Card' },
    { id: 'other', label: isId ? 'Kewajiban Lain' : 'Other Liability' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
            {isId ? 'Aset & Kekayaan Bersih' : 'Assets & Net Worth'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Kekayaan Bersih = Total Aset - Total Kewajiban. Dicatat secara manual.'
              : 'Net Worth = Total Assets - Total Liabilities. Completely manual tracking.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncBalances}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#14213D] hover:bg-[#F5F8FF] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#2563EB]" />
            {isId ? 'Tarik Saldo Akun' : 'Import Account Balance'}
          </button>
          <button
            type="button"
            onClick={() => openNew('asset')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {isId ? 'Tambah Aset / Kewajiban' : 'Add Asset / Liability'}
          </button>
        </div>
      </div>

      {/* Net Worth Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-md">
          <div className="text-xs font-medium text-blue-100">
            {isId ? 'Kekayaan Bersih (Net Worth)' : 'Total Net Worth'}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 font-display">
            {formatCurrency(summary.netWorth, cur, lang)}
          </div>
          <div className="text-[11px] text-blue-100 mt-1">
            {isId ? 'Total Aset − Total Kewajiban' : 'Total Assets − Total Liabilities'}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <div className="text-xs font-semibold text-[#64748B]">{isId ? 'Total Aset' : 'Total Assets'}</div>
          <div className="text-2xl font-extrabold text-[#16A36A] tabular-nums mt-1 font-display">
            {formatCurrency(summary.totalAssets, cur, lang)}
          </div>
          <div className="text-xs text-[#64748B] mt-1">
            {assetList.length} {isId ? 'aset tercatat' : 'recorded assets'}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-rose-100 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <div className="text-xs font-semibold text-[#64748B]">
            {isId ? 'Total Kewajiban' : 'Total Liabilities'}
          </div>
          <div className="text-2xl font-extrabold text-[#EF4444] tabular-nums mt-1 font-display">
            {formatCurrency(summary.totalLiabilities, cur, lang)}
          </div>
          <div className="text-xs text-[#64748B] mt-1">
            {liabilityList.length} {isId ? 'kewajiban tercatat' : 'recorded liabilities'}
          </div>
        </div>
      </div>

      {/* Assets & Liabilities Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Assets */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#14213D] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#16A36A]" />
              {isId ? 'Daftar Aset' : 'Assets'}
            </h2>
            <button
              type="button"
              onClick={() => openNew('asset')}
              className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
            >
              + {isId ? 'Tambah Aset' : 'Add Asset'}
            </button>
          </div>
          {assetList.length === 0 ? (
            <p className="text-xs text-[#64748B] py-4">
              {isId ? 'Belum ada aset yang dicatat.' : 'No assets recorded yet.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {assetList.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#14213D] truncate">{item.name}</div>
                    <div className="text-xs text-[#64748B] capitalize">
                      {item.category.replace('_', ' ')}
                      {item.notes ? ` · ${item.notes}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-[#16A36A] tabular-nums">
                      {formatCurrency(item.value, cur, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-1 text-[#64748B] hover:text-[#2563EB] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAssetAction(item.id)}
                      className="p-1 text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Liabilities */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#14213D] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#EF4444]" />
              {isId ? 'Kewajiban & Utang' : 'Liabilities'}
            </h2>
            <button
              type="button"
              onClick={() => openNew('liability')}
              className="text-xs font-bold text-[#EF4444] hover:underline cursor-pointer"
            >
              + {isId ? 'Tambah Kewajiban' : 'Add Liability'}
            </button>
          </div>
          {liabilityList.length === 0 ? (
            <p className="text-xs text-[#64748B] py-4">
              {isId ? 'Tidak ada kewajiban tercatat.' : 'No liabilities recorded yet.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {liabilityList.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#14213D] truncate">{item.name}</div>
                    <div className="text-xs text-[#64748B] capitalize">
                      {item.category.replace('_', ' ')}
                      {item.notes ? ` · ${item.notes}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-[#EF4444] tabular-nums">
                      -{formatCurrency(item.value, cur, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-1 text-[#64748B] hover:text-[#2563EB] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAssetAction(item.id)}
                      className="p-1 text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-4">
              {editing ? (isId ? 'Edit Item' : 'Edit Item') : isId ? 'Tambah Aset / Kewajiban' : 'Add Asset or Liability'}
            </h3>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5F8FF] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setKind('asset');
                    setCategory('bank');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    kind === 'asset' ? 'bg-white text-[#16A36A] shadow-xs' : 'text-[#64748B]'
                  }`}
                >
                  {isId ? 'Aset' : 'Asset'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKind('liability');
                    setCategory('loan');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    kind === 'liability' ? 'bg-white text-[#EF4444] shadow-xs' : 'text-[#64748B]'
                  }`}
                >
                  {isId ? 'Kewajiban' : 'Liability'}
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Kategori' : 'Category'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AssetCategory)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {(kind === 'asset' ? assetCats : liabilityCats).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nama' : 'Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nilai' : 'Value'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Catatan (opsional)' : 'Notes (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
    </div>
  );
};
