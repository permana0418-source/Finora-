import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Edit2, Plus, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDateLocalized, getTodayISO } from '../lib/i18n';
import { FinancialReminder, ReminderType } from '../types/finance';

export const CalendarPage: React.FC = () => {
  const {
    profile,
    reminders,
    debts,
    savingsGoals,
    saveReminderAction,
    toggleReminderAction,
    deleteReminderAction,
    notify,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-indexed

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FinancialReminder | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ReminderType>('bill');
  const [date, setDate] = useState(getTodayISO());
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');

  const monthLabel = new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(viewYear, viewMonth, 1));

  const ymPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  // Combine custom reminders + debt deadlines + savings goal deadlines
  const calendarEvents = useMemo(() => {
    const events: Array<{
      id: string;
      date: string;
      title: string;
      kind: string;
      completed?: boolean;
      amount?: number;
      source?: FinancialReminder;
    }> = [];

    for (const r of reminders) {
      events.push({
        id: r.id,
        date: r.date,
        title: r.title,
        kind: r.type,
        completed: r.completed,
        amount: r.amount,
        source: r,
      });
    }
    for (const d of debts) {
      if (d.status === 'active') {
        events.push({
          id: `debt-${d.id}`,
          date: d.dueDate,
          title: `${isId ? 'Jatuh Tempo:' : 'Due:'} ${d.personOrEntity}`,
          kind: 'deadline',
          amount: d.installmentAmount || d.remainingAmount,
        });
      }
    }
    for (const g of savingsGoals) {
      events.push({
        id: `goal-${g.id}`,
        date: g.deadline,
        title: `${isId ? 'Target:' : 'Goal:'} ${g.name}`,
        kind: 'milestone',
        amount: g.targetAmount,
      });
    }

    return events.sort((a, b) => a.date.localeCompare(b.date));
  }, [reminders, debts, savingsGoals, isId]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: '' });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        iso: `${ymPrefix}-${String(d).padStart(2, '0')}`,
      });
    }
    return cells;
  }, [viewYear, viewMonth, ymPrefix]);

  const openNew = (presetDate?: string) => {
    setEditing(null);
    setTitle('');
    setType('bill');
    setDate(presetDate || getTodayISO());
    setAmount('');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (r: FinancialReminder) => {
    setEditing(r);
    setTitle(r.title);
    setType(r.type);
    setDate(r.date);
    setAmount(r.amount !== undefined ? String(r.amount) : '');
    setNotes(r.notes || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notify(isId ? 'Judul pengingat wajib diisi.' : 'Reminder title is required.', 'error');
      return;
    }
    await saveReminderAction(
      {
        title: title.trim(),
        type,
        date,
        amount: amount ? Math.max(0, Number(amount)) : undefined,
        completed: editing ? editing.completed : false,
        notes: notes.trim() || undefined,
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else setViewMonth((m) => m + 1);
  };

  const weekdays = isId
    ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display">
            {isId ? 'Kalender Keuangan' : 'Financial Calendar'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Pantau tagihan, jatuh tempo pembayaran, target tabungan, dan pengingat keuangan.'
              : 'Track bill reminders, payment deadlines, savings milestones, and budget cycles.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNew()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {isId ? 'Tambah Pengingat' : 'Add Reminder'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Grid */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#14213D] capitalize">{monthLabel}</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                className="p-2 rounded-xl border border-slate-200 hover:bg-[#F5F8FF] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-2 rounded-xl border border-slate-200 hover:bg-[#F5F8FF] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#64748B] mb-2">
            {weekdays.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.day) return <div key={idx} className="min-h-[72px] rounded-xl bg-slate-50/50" />;
              const dayEvents = calendarEvents.filter((e) => e.date === cell.iso);
              const isToday = cell.iso === getTodayISO();

              return (
                <div
                  key={cell.iso}
                  onClick={() => openNew(cell.iso)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openNew(cell.iso)}
                  className={`min-h-[76px] p-1.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isToday
                      ? 'bg-[#EEF4FF] border-[#2563EB]'
                      : 'bg-white border-slate-100 hover:border-blue-200'
                  }`}
                >
                  <div
                    className={`text-xs font-bold mb-1 tabular-nums ${
                      isToday ? 'text-[#2563EB]' : 'text-[#14213D]'
                    }`}
                  >
                    {cell.day}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate ${
                          ev.completed
                            ? 'bg-slate-100 text-slate-400 line-through'
                            : ev.kind === 'bill' || ev.kind === 'deadline'
                              ? 'bg-rose-50 text-[#EF4444]'
                              : ev.kind === 'milestone'
                                ? 'bg-emerald-50 text-[#16A36A]'
                                : 'bg-blue-50 text-[#2563EB]'
                        }`}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[10px] text-[#64748B] font-semibold pl-1">
                        +{dayEvents.length - 2}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Reminders List */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-4">
          <h2 className="text-base font-bold text-[#14213D]">
            {isId ? 'Daftar Pengingat & Tagihan' : 'Reminders & Deadlines'}
          </h2>
          {calendarEvents.length === 0 ? (
            <p className="text-xs text-[#64748B]">
              {isId ? 'Belum ada pengingat.' : 'No reminders scheduled.'}
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
              {calendarEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#F5F8FF] border border-blue-100/70 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {ev.source && (
                      <button
                        type="button"
                        onClick={() => toggleReminderAction(ev.source!.id, !ev.source!.completed)}
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 cursor-pointer ${
                          ev.completed
                            ? 'bg-[#16A36A] border-[#16A36A] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {ev.completed && <Check className="w-3 h-3" />}
                      </button>
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-bold truncate ${
                          ev.completed ? 'line-through text-[#64748B]' : 'text-[#14213D]'
                        }`}
                      >
                        {ev.title}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">
                        {formatDateLocalized(ev.date, lang)}
                        {ev.amount !== undefined
                          ? ` · ${formatCurrency(ev.amount, cur, lang, true)}`
                          : ''}
                      </div>
                    </div>
                  </div>
                  {ev.source && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(ev.source!)}
                        className="p-1 rounded text-[#64748B] hover:text-[#2563EB] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReminderAction(ev.source!.id)}
                        className="p-1 rounded text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reminder Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-blue-100 p-6">
            <h3 className="text-lg font-bold text-[#14213D] mb-4">
              {editing ? (isId ? 'Edit Pengingat' : 'Edit Reminder') : isId ? 'Pengingat Baru' : 'New Reminder'}
            </h3>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Judul' : 'Title'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Tipe' : 'Type'}
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ReminderType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="bill">{isId ? 'Tagihan' : 'Bill'}</option>
                    <option value="deadline">{isId ? 'Jatuh Tempo' : 'Payment Deadline'}</option>
                    <option value="milestone">{isId ? 'Target Tabungan' : 'Savings Milestone'}</option>
                    <option value="budget">{isId ? 'Periode Anggaran' : 'Budget Period'}</option>
                    <option value="reminder">{isId ? 'Pengingat Umum' : 'General Reminder'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    {isId ? 'Tanggal' : 'Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">
                  {isId ? 'Nominal (opsional)' : 'Amount (optional)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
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
