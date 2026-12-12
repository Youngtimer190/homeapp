import { useState } from 'react';
import { Cake, Check, Home, Mail, PartyPopper, Pencil, Phone, Plus, Trash2, Users } from 'lucide-react';
import { Member } from '../../types';
import ConfirmDialog from '../ConfirmDialog';
import Modal from '../Modal';

interface Props {
  members: Member[];
  setMembers: (val: Member[] | ((prev: Member[]) => Member[])) => void;
  familyName: string;
  setFamilyName: (name: string) => void;
}

const avatarOptions = ['👨', '👩', '👦', '👧', '👴', '👵', '🧑', '👮', '👷', '🧑‍💼', '🧑‍🎓', '🧑‍🍳'];

const emptyForm = (): Omit<Member, 'id'> => {
  const today = new Date().toISOString().split('T')[0];
  return {
    name: '', role: '', age: 0, email: '', phone: '',
    avatar: '🧑', birthday: today, responsibilities: '',
  };
};

export default function Members({ members, setMembers, familyName, setFamilyName }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [selected, setSelected] = useState<Member | null>(members[0] ?? null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // Family name editing
  const [editingFamilyName, setEditingFamilyName] = useState(false);
  const [familyNameDraft, setFamilyNameDraft] = useState(familyName);

  const handleSaveFamilyName = () => {
    if (familyNameDraft.trim()) {
      setFamilyName(familyNameDraft.trim());
    } else {
      setFamilyNameDraft(familyName);
    }
    setEditingFamilyName(false);
  };

  const handleAdd = () => {
    if (!form.name) return;
    const age = calculateAge(form.birthday);
    const m = { ...form, age, id: Date.now().toString() };
    setMembers(prev => [...prev, m]);
    setSelected(m);
    setForm(emptyForm());
    setShowForm(false);
  };

  const handleEdit = () => {
    if (!editingMember || !form.name) return;
    const age = calculateAge(form.birthday);
    const updated = { ...form, age, id: editingMember.id };
    setMembers(prev => prev.map(m => m.id === editingMember.id ? updated : m));
    setSelected(updated);
    setEditingMember(null);
    setForm(emptyForm());
    setShowForm(false);
  };

  const openEdit = (member: Member) => {
    setEditingMember(member);
    setForm({
      name: member.name,
      role: member.role,
      age: member.age,
      email: member.email,
      phone: member.phone,
      avatar: member.avatar,
      birthday: member.birthday,
      responsibilities: member.responsibilities,
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = (id: string) => {
    setMembers(prev => {
      const next = prev.filter(m => m.id !== id);
      setSelected(next[0] ?? null);
      return next;
    });
    setConfirmId(null);
  };

  const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString('pl-PL') : '—';

  const daysUntilBirthday = (birthday: string) => {
    if (!birthday) return null;
    const today = new Date();
    const bd = new Date(birthday);
    const next = new Date(today.getFullYear(), bd.getMonth(), bd.getDate());
    if (next < today) next.setFullYear(today.getFullYear() + 1);
    return Math.ceil((next.getTime() - today.getTime()) / 86400000);
  };

  const calculateAge = (birthday: string): number => {
    if (!birthday) return 0;
    const today = new Date();
    const birthDate = new Date(birthday);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const roleColorList = [
    'bg-blue-100 text-blue-700',
    'bg-rose-100 text-rose-700',
    'bg-indigo-100 text-indigo-700',
    'bg-pink-100 text-pink-700',
    'bg-amber-100 text-amber-700',
    'bg-purple-100 text-purple-700',
    'bg-emerald-100 text-emerald-700',
    'bg-teal-100 text-teal-700',
    'bg-orange-100 text-orange-700',
  ];
  const getRoleColor = (role: string) => {
    if (!role) return 'bg-gray-100 text-gray-500';
    let hash = 0;
    for (let i = 0; i < role.length; i++) hash = role.charCodeAt(i) + ((hash << 5) - hash);
    return roleColorList[Math.abs(hash) % roleColorList.length];
  };

  const responsibilities = (r: string) => r ? r.split(',').map(s => s.trim()).filter(Boolean) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Członkowie rodziny</h2>
          <p className="text-gray-500 text-sm mt-0.5 hidden sm:block">Zarządzaj rodziną i jej nazwą</p>
        </div>
        <button
          onClick={() => { setEditingMember(null); setForm(emptyForm()); setShowForm(true); }}
          className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-sm font-semibold shadow transition flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Dodaj członka</span>
          <span className="sm:hidden">Dodaj</span>
        </button>
      </div>

      {/* Family Name Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow flex-shrink-0">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-400 mb-0.5">Nazwa rodziny</p>
              {editingFamilyName ? (
                <input
                  type="text"
                  value={familyNameDraft}
                  onChange={e => setFamilyNameDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSaveFamilyName(); if (e.key === 'Escape') { setFamilyNameDraft(familyName); setEditingFamilyName(false); } }}
                  autoFocus
                  className="border border-indigo-300 rounded-lg px-3 py-1 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-400 w-full max-w-xs"
                />
              ) : (
                <p className="text-base font-bold text-gray-900 truncate">{familyName}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {editingFamilyName ? (
              <>
                <button
                  onClick={handleSaveFamilyName}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                >
                  <Check className="w-3.5 h-3.5 inline -mt-0.5" /> Zapisz
                </button>
                <button
                  onClick={() => { setFamilyNameDraft(familyName); setEditingFamilyName(false); }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                >
                  Anuluj
                </button>
              </>
            ) : (
              <button
                onClick={() => { setFamilyNameDraft(familyName); setEditingFamilyName(true); }}
                className="flex items-center gap-1.5 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
              >
                <Pencil className="w-3.5 h-3.5" /> Edytuj nazwę
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
          <p className="text-2xl font-bold text-rose-500">{members.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Członków</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
          <p className="text-2xl font-bold text-emerald-500">
            {members.filter(m => {
              const days = daysUntilBirthday(m.birthday);
              return days !== null && days <= 30;
            }).length}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">Urodziny w mies.</p>
        </div>
      </div>

      {/* Members grid / detail */}
      {members.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-20 text-center text-gray-400">
          <Users className="w-14 h-14 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Brak członków</p>
          <p className="text-sm mt-1">Dodaj pierwszego członka rodziny</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="space-y-3">
            {members.map(member => {
              const days = daysUntilBirthday(member.birthday);
              return (
                <button
                  key={member.id}
                  onClick={() => setSelected(member)}
                  className={`w-full text-left rounded-2xl border p-4 transition hover:shadow-md ${selected?.id === member.id ? 'border-rose-300 bg-rose-50 shadow' : 'border-gray-100 bg-white'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-3xl flex-shrink-0 shadow-sm">
                      {member.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-900 truncate">{member.name}</p>
                        {days !== null && days <= 7 && (
                          <Cake className="w-3.5 h-3.5 text-rose-500" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{member.role}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{calculateAge(member.birthday)} lat</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail */}
          {selected && (() => {
            const days = daysUntilBirthday(selected.birthday);
            const resp = responsibilities(selected.responsibilities);
            // sync selected with latest data
            const current = members.find(m => m.id === selected.id) ?? selected;
            return (
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  {/* Top banner */}
                  <div className="bg-gradient-to-br from-rose-500 to-pink-600 p-6 text-white relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white opacity-10" />
                    <div className="relative flex flex-col gap-3">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 flex items-center justify-center text-4xl sm:text-5xl shadow flex-shrink-0">
                          {current.avatar}
                        </div>
                        <div>
                          <h3 className="text-xl sm:text-2xl font-bold">{current.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-xs px-2 py-1 rounded-lg font-semibold ${getRoleColor(current.role)}`}>
                              {current.role || 'Brak typu'}
                            </span>
                            <span className="text-white/70 text-sm">{calculateAge(current.birthday)} lat</span>
                          </div>
                          {days !== null && (
                            <p className="text-white/70 text-xs mt-1">
                              {days === 0
                                ? <span className="inline-flex items-center gap-1"><PartyPopper className="w-3.5 h-3.5" /> Dziś urodziny!</span>
                                : <span className="inline-flex items-center gap-1"><Cake className="w-3.5 h-3.5" /> Urodziny za {days} {days === 1 ? 'dzień' : 'dni'}{days <= 7 ? '!' : ''}</span>}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 w-full">
                        <button
                          onClick={() => openEdit(current)}
                          className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                        ><Pencil className="w-3.5 h-3.5 inline -mt-0.5" /> Edytuj</button>
                        <button
                          onClick={() => setConfirmId(current.id)}
                          className="bg-white/20 hover:bg-red-500/70 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                        ><Trash2 className="w-3.5 h-3.5 inline -mt-0.5" /> Usuń</button>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {current.email && (
                        <div className="bg-gray-50 rounded-xl p-4">
                          <p className="text-xs text-gray-500 mb-1"><Mail className="w-3.5 h-3.5 inline -mt-0.5" /> Email</p>
                          <p className="font-semibold text-gray-900 text-sm break-all">{current.email}</p>
                        </div>
                      )}
                      {current.phone && (
                        <div className="bg-gray-50 rounded-xl p-4">
                          <p className="text-xs text-gray-500 mb-1"><Phone className="w-3.5 h-3.5 inline -mt-0.5" /> Telefon</p>
                          <p className="font-semibold text-gray-900 text-sm">{current.phone}</p>
                        </div>
                      )}
                      {current.birthday && (
                        <div className="bg-gray-50 rounded-xl p-4">
                          <p className="text-xs text-gray-500 mb-1"><Cake className="w-3.5 h-3.5 inline -mt-0.5" /> Data urodzin</p>
                          <p className="font-semibold text-gray-900 text-sm">{fmtDate(current.birthday)}</p>
                        </div>
                      )}
                    </div>

                    {resp.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-500 mb-2"><Home className="w-3.5 h-3.5 inline -mt-0.5" /> Obowiązki domowe</p>
                        <div className="flex flex-wrap gap-2">
                          {resp.map((r, i) => (
                            <span key={i} className="bg-rose-50 text-rose-700 text-xs px-3 py-1.5 rounded-xl font-medium border border-rose-100">
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingMember(null); setForm(emptyForm()); }}
        title={editingMember ? 'Edytuj członka' : 'Nowy członek rodziny'}
        maxWidth="max-w-lg"
      >
        <div className="p-5 space-y-4">
          <div>
             <label className="block text-xs text-gray-500 mb-1 ml-1">Avatar</label>
            <div className="flex gap-2 flex-wrap">
              {avatarOptions.map(a => (
                <button key={a} onClick={() => setForm(f => ({ ...f, avatar: a }))}
                  className={`w-10 h-10 rounded-xl text-xl transition ${form.avatar === a ? 'bg-rose-100 ring-2 ring-rose-400 scale-110' : 'bg-gray-50 hover:bg-gray-100'}`}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1 ml-1">Imię i nazwisko *</label>
            <input type="text" placeholder="np. Jan Kowalski" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1 ml-1">Typ członka</label>
            <input type="text" placeholder="np. Tata, Mama, Dziecko" value={form.role}
              onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1 ml-1">Email</label>
              <input type="email" placeholder="np. jan@example.com" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1 ml-1">Telefon</label>
              <input type="tel" placeholder="np. 123-456-789" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1 ml-1">Data urodzin</label>
            <input type="date" value={form.birthday}
              onChange={e => setForm(f => ({ ...f, birthday: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1 ml-1">Obowiązki</label>
            <input type="text" placeholder="np. Sprzątanie, Zakupy, Gotowanie" value={form.responsibilities}
              onChange={e => setForm(f => ({ ...f, responsibilities: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400" />
          </div>
        </div>
        <div className="px-5 pb-5 flex gap-3">
          <button onClick={() => { setShowForm(false); setEditingMember(null); setForm(emptyForm()); }}
            className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">Anuluj</button>
          <button
            onClick={editingMember ? handleEdit : handleAdd}
            disabled={!form.name.trim()}
            className="flex-1 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-xl text-sm font-semibold transition shadow"
          >
            {editingMember ? 'Zapisz zmiany' : 'Dodaj'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={confirmId !== null}
        title="Usuń członka"
        message={`Czy na pewno chcesz usunąć "${members.find(m => m.id === confirmId)?.name}"? Tej operacji nie można cofnąć.`}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
