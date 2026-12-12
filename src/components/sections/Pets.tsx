import { useState } from 'react';
import { AlertTriangle, Bell, Bug, Cake, Calendar, Clock, FileText, PawPrint, Pencil, Plus, Scale, ShieldCheck, Stethoscope, Syringe, Trash2, Worm } from 'lucide-react';
import { Pet } from '../../types';
import ConfirmDialog from '../ConfirmDialog';
import Modal from '../Modal';

interface Props {
  pets: Pet[];
  setPets: (val: Pet[] | ((prev: Pet[]) => Pet[])) => void;
}

const speciesOptions = ['Pies', 'Kot', 'Ptak', 'Ryba', 'Królik', 'Chomik', 'Żółw', 'Inne'];
const speciesEmoji: Record<string, string> = {
  Pies: '🐶', Kot: '🐱', Ptak: '🐦', Ryba: '🐟', Królik: '🐰', Chomik: '🐹', Żółw: '🐢', Inne: '🐾'
};
const colors = ['#F59E0B', '#8B5CF6', '#3B82F6', '#10B981', '#EF4444', '#EC4899', '#6B7280', '#78716C'];

const emptyForm = (): Omit<Pet, 'id'> => {
  const today = new Date().toISOString().split('T')[0];
  return {
    name: '', species: 'Pies', breed: '', birthDate: today, weight: 0,
    color: '#F59E0B', vet: '', lastVisit: today, nextVisit: today, noNextVisit: false,
    vaccinations: '', vaccinationsDate: today,
    deworming: '', dewormingDate: today,
    tickProtection: '', tickProtectionDate: today,
    notes: '',
  };
  };

  // Komponent formularza profilaktyki - zdefiniowany na zewnątrz, aby zachować focus inputów
  const HealthFormRow = ({
    label, icon,
    nameKey, dateKey,
    namePlaceholder,
    value,
    dateValue,
    onChange,
    onDateChange,
  }: {
    label: string; icon: React.ComponentType<{ className?: string }>;
    nameKey: keyof Omit<Pet, 'id'>;
    dateKey: keyof Omit<Pet, 'id'>;
    namePlaceholder: string;
    value: string;
    dateValue: string;
    onChange: (nameKey: keyof Omit<Pet, 'id'>, value: string) => void;
    onDateChange: (dateKey: keyof Omit<Pet, 'id'>, value: string) => void;
  }) => {
    const Icon = icon;
    return (
    <div className="border border-gray-100 rounded-xl p-4 space-y-2 bg-gray-50">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide"><Icon className="w-3.5 h-3.5 inline -mt-0.5 mr-1" /> {label}</p>
      <div className="grid grid-cols-2 gap-2">
         <input
           type="text"
           placeholder={namePlaceholder}
           value={value}
           onChange={e => onChange(nameKey, e.target.value)}
           className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
           autoComplete="off"
           autoCorrect="off"
           spellCheck="false"
         />
        <div>
          <label className="block text-xs text-gray-400 mb-1">Ważne do</label>
          <input
            type="date"
            value={dateValue}
            onChange={e => onDateChange(dateKey, e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
        </div>
      </div>
    </div>
  );
  };

  export default function Pets({ pets, setPets }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [selected, setSelected] = useState<Pet | null>(pets[0] ?? null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowForm(true);
  };

  const openEdit = (pet: Pet) => {
    setEditingId(pet.id);
    setForm({
      name: pet.name, species: pet.species, breed: pet.breed,
      birthDate: pet.birthDate, weight: pet.weight, color: pet.color,
      vet: pet.vet, lastVisit: pet.lastVisit, nextVisit: pet.nextVisit,
      noNextVisit: pet.noNextVisit,
      vaccinations: pet.vaccinations, vaccinationsDate: pet.vaccinationsDate,
      deworming: pet.deworming, dewormingDate: pet.dewormingDate,
      tickProtection: pet.tickProtection, tickProtectionDate: pet.tickProtectionDate,
      notes: pet.notes,
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleSave = () => {
    if (!form.name || !form.species) return;
    if (editingId) {
      const updated = { ...form, id: editingId };
      setPets(prev => prev.map(p => p.id === editingId ? updated : p));
      setSelected(updated);
    } else {
      const p = { ...form, id: Date.now().toString() };
      setPets(prev => [...prev, p]);
      setSelected(p);
    }
    setForm(emptyForm());
    setEditingId(null);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    setPets(prev => {
      const next = prev.filter(p => p.id !== id);
      setSelected(next[0] ?? null);
      return next;
    });
    setConfirmId(null);
  };

  const closeModal = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm());
  };

  const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString('pl-PL') : '—';

  const daysUntil = (d: string) => {
    if (!d) return null;
    return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
  };

  const calculateAge = (birthDate: string): number => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const urgency = (d: string) => {
    const days = daysUntil(d);
    if (days === null) return 'neutral';
    if (days < 0) return 'overdue';
    if (days <= 30) return 'soon';
    return 'ok';
  };

  const urgencyBadge: Record<string, string> = {
    overdue: 'bg-red-50 border-red-200',
    soon: 'bg-amber-50 border-amber-200',
    ok: 'bg-emerald-50 border-emerald-200',
    neutral: 'bg-gray-50 border-gray-200',
  };
  const urgencyText: Record<string, string> = {
    overdue: 'text-red-600',
    soon: 'text-amber-600',
    ok: 'text-emerald-600',
    neutral: 'text-gray-500',
  };
  const urgencyDot: Record<string, string> = {
    overdue: 'bg-red-500',
    soon: 'bg-amber-400',
    ok: 'bg-emerald-500',
    neutral: 'bg-gray-300',
  };

  const ageSuffix = (age: number) => {
    if (age === 1) return 'rok';
    if (age >= 2 && age <= 4) return 'lata';
    return 'lat';
  };

  // Karta profilaktyki — szczepienia / odrobaczenie / kleszcze
  const HealthTracker = ({ pet }: { pet: Pet }) => {
    const items = [
      {
        label: 'Szczepienia',
        icon: Syringe,
        name: pet.vaccinations,
        date: pet.vaccinationsDate,
        color: 'blue',
      },
      {
        label: 'Odrobaczenie',
        icon: Worm,
        name: pet.deworming,
        date: pet.dewormingDate,
        color: 'green',
      },
      {
        label: 'Ochrona przeciw kleszczom',
        icon: Bug,
        name: pet.tickProtection,
        date: pet.tickProtectionDate,
        color: 'orange',
      },
    ];

    const colorMap: Record<string, { bg: string; border: string; text: string; badge: string }> = {
      blue:   { bg: 'bg-blue-50',   border: 'border-blue-100',   text: 'text-blue-800',   badge: 'bg-blue-100 text-blue-700' },
      green:  { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-800', badge: 'bg-emerald-100 text-emerald-700' },
      orange: { bg: 'bg-orange-50', border: 'border-orange-100', text: 'text-orange-800', badge: 'bg-orange-100 text-orange-700' },
    };

    return (
      <div className="space-y-3">
        <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide"><ShieldCheck className="w-4 h-4 inline -mt-0.5 mr-1" /> Profilaktyka</h4>
        {items.map(item => {
          const c = colorMap[item.color];
          const urg = item.date ? urgency(item.date) : 'neutral';
          const days = item.date ? daysUntil(item.date) : null;
          return (
            <div key={item.label} className={`rounded-xl p-4 border ${item.date || item.name ? c.bg + ' ' + c.border : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <item.icon className="w-4 h-4 text-gray-500" />
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{item.label}</p>
                  </div>
                  {item.name ? (
                    <p className={`font-semibold text-sm ${c.text}`}>{item.name}</p>
                  ) : (
                    <p className="text-sm text-gray-400 italic">Nie uzupełniono</p>
                  )}
                </div>
                {item.date && (
                  <div className="text-right flex-shrink-0">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${c.badge}`}>
                      <span className={`w-2 h-2 rounded-full ${urgencyDot[urg]}`} />
                      {fmtDate(item.date)}
                    </span>
                    {days !== null && (
                      <p className={`text-xs mt-1 ${urgencyText[urg]}`}>
                        {days < 0
                          ? `${Math.abs(days)} dni po term.`
                          : days === 0
                          ? 'Dzisiaj!'
                          : `Za ${days} dni`}
                      </p>
                    )}
                  </div>
                )}
              </div>
              {!item.date && (
                <p className="text-xs text-gray-400 mt-1">Brak daty ważności</p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // Pole daty profilaktyki w formularzu - zdefiniowane poza komponentem aby zachować focus
  const handleHealthChange = (nameKey: keyof Omit<Pet, 'id'>, value: string) => {
    setForm(f => ({ ...f, [nameKey]: value }));
  };

  const handleHealthDateChange = (dateKey: keyof Omit<Pet, 'id'>, value: string) => {
    setForm(f => ({ ...f, [dateKey]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Zwierzęta domowe</h2>
          <p className="text-gray-500 text-sm mt-0.5 hidden sm:block">Dbaj o zdrowie swoich pupili</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-sm font-semibold shadow transition flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Dodaj zwierzę</span>
          <span className="sm:hidden">Dodaj</span>
        </button>
      </div>

      {pets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-20 text-center text-gray-400">
          <PawPrint className="w-14 h-14 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Brak zwierząt</p>
          <p className="text-sm mt-1">Dodaj swojego pupila</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pet cards list */}
          <div className="space-y-3">
            {pets.map(pet => (
              <button
                key={pet.id}
                onClick={() => setSelected(pet)}
                className={`w-full text-left rounded-2xl border p-4 transition hover:shadow-md ${selected?.id === pet.id ? 'border-amber-300 bg-amber-50 shadow' : 'border-gray-100 bg-white'}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm flex-shrink-0"
                    style={{ backgroundColor: pet.color + '22', border: `2px solid ${pet.color}44` }}
                  >
                    {speciesEmoji[pet.species] || '🐾'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900">{pet.name}</p>
                    <p className="text-xs text-gray-500">{pet.species} · {pet.breed}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{calculateAge(pet.birthDate)} {ageSuffix(calculateAge(pet.birthDate))} · {pet.weight} kg</p>
                    {/* Mini status profilaktyki */}
                    <div className="flex gap-1 mt-1.5">
                      {[
                        { date: pet.vaccinationsDate, icon: Syringe },
                        { date: pet.dewormingDate, icon: Worm },
                        { date: pet.tickProtectionDate, icon: Bug },
                      ].map((item, i) => (
                        <span key={i} className={`text-xs px-1.5 py-0.5 rounded-full ${
                          !item.date ? 'bg-gray-100 text-gray-400' :
                          urgency(item.date) === 'overdue' ? 'bg-red-100 text-red-600' :
                          urgency(item.date) === 'soon' ? 'bg-amber-100 text-amber-600' :
                          'bg-emerald-100 text-emerald-600'
                        }`}><item.icon className="w-3.5 h-3.5" /></span>
                      ))}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Pet detail */}
          {selected && (
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Top banner */}
                <div className="p-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${selected.color}dd, ${selected.color}99)` }}>
                  <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white opacity-10" />
                  <div className="relative flex flex-col gap-3">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-5xl shadow">
                        {speciesEmoji[selected.species] || '🐾'}
                      </div>
                      <div className="text-white">
                        <h3 className="text-2xl font-bold">{selected.name}</h3>
                        <p className="text-white/80 mt-0.5">{selected.species} · {selected.breed}</p>
                        <div className="flex gap-4 mt-2 text-sm text-white/70">
                           <span><Cake className="w-3.5 h-3.5 inline -mt-0.5" /> {calculateAge(selected.birthDate)} {ageSuffix(calculateAge(selected.birthDate))}</span>
                          <span><Scale className="w-3.5 h-3.5 inline -mt-0.5" /> {selected.weight} kg</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 w-full">
                      <button
                        onClick={() => openEdit(selected)}
                        className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                      ><Pencil className="w-3.5 h-3.5 inline -mt-0.5" /> Edytuj</button>
                       <button
                         onClick={() => { setConfirmId(selected.id); window.scrollTo(0, 0); }}
                         className="bg-white/20 hover:bg-red-500/70 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                       ><Trash2 className="w-3.5 h-3.5 inline -mt-0.5" /> Usuń</button>
                    </div>
                  </div>
                </div>

                  {/* Details */}
                 <div className="p-6 space-y-5">
                   {/* Weterynarz + wizyty + data urodzenia */}
                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     <div className="bg-gray-50 rounded-xl p-4">
                       <p className="text-xs text-gray-500 mb-1"><Stethoscope className="w-3.5 h-3.5 inline -mt-0.5" /> Weterynarz</p>
                       <p className="font-semibold text-gray-900">{selected.vet || '—'}</p>
                     </div>
                     <div className="bg-gray-50 rounded-xl p-4">
                       <p className="text-xs text-gray-500 mb-1"><Calendar className="w-3.5 h-3.5 inline -mt-0.5" /> Ostatnia wizyta</p>
                       <p className="font-semibold text-gray-900">{fmtDate(selected.lastVisit)}</p>
                     </div>
                     <div className="bg-gray-50 rounded-xl p-4">
                       <p className="text-xs text-gray-500 mb-1"><Cake className="w-3.5 h-3.5 inline -mt-0.5" /> Data urodzenia</p>
                       <p className="font-semibold text-gray-900">{fmtDate(selected.birthDate)}</p>
                     </div>
                   </div>

                  {/* Następna wizyta */}
                  {selected.noNextVisit ? (
                    <div className="rounded-xl p-4 border bg-gray-50 border-gray-200">
                      <p className="text-xs text-gray-500 mb-1"><Clock className="w-3.5 h-3.5 inline -mt-0.5" /> Następna wizyta</p>
                      <p className="font-semibold text-gray-400 italic">Nie zaplanowano</p>
                    </div>
                  ) : (
                    <div className={`rounded-xl p-4 border ${urgencyBadge[urgency(selected.nextVisit)]}`}>
                      <p className="text-xs text-gray-500 mb-1"><Clock className="w-3.5 h-3.5 inline -mt-0.5" /> Następna wizyta</p>
                      <p className={`font-semibold ${urgencyText[urgency(selected.nextVisit)]}`}>
                        {fmtDate(selected.nextVisit)}
                      </p>
                      {daysUntil(selected.nextVisit) !== null && (
                        <p className="text-xs mt-0.5 text-gray-500">
                          {daysUntil(selected.nextVisit)! < 0
                            ? <span className="inline-flex items-center gap-1 text-red-500 font-semibold"><AlertTriangle className="w-3.5 h-3.5" /> {Math.abs(daysUntil(selected.nextVisit)!)} dni po terminie!</span>
                            : daysUntil(selected.nextVisit) === 0
                            ? <span className="inline-flex items-center gap-1"><Bell className="w-3.5 h-3.5" /> Dzisiaj!</span>
                            : `Za ${daysUntil(selected.nextVisit)} dni`}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Profilaktyka */}
                  <HealthTracker pet={selected} />

                  {/* Notatki */}
                  {selected.notes && (
                    <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                      <p className="text-xs text-amber-500 mb-1"><FileText className="w-3.5 h-3.5 inline -mt-0.5" /> Notatki</p>
                      <p className="text-sm text-amber-800">{selected.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal – dodaj / edytuj */}
      <Modal
        isOpen={showForm}
        onClose={closeModal}
        title={editingId ? 'Edytuj zwierzę' : 'Nowe zwierzę'}
        maxWidth="max-w-lg"
      >
        <div className="p-5 space-y-4">

              {/* Podstawowe dane */}
              <div>
                <label className="block text-xs text-gray-500 mb-1 ml-1">Imię *</label>
                <input type="text" placeholder="np. Azor" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1 ml-1">Gatunek *</label>
                  <select value={form.species}
                    onChange={e => setForm(f => ({ ...f, species: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
                    {speciesOptions.map(s => <option key={s} value={s}>{speciesEmoji[s]} {s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1 ml-1">Rasa</label>
                  <input type="text" placeholder="np. Owczarek niemiecki" value={form.breed}
                    onChange={e => setForm(f => ({ ...f, breed: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1 ml-1">Data urodzenia</label>
                  <input type="date" value={form.birthDate}
                    onChange={e => setForm(f => ({ ...f, birthDate: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1 ml-1">Waga (kg)</label>
                  <input type="number" placeholder="0" step="0.1" value={form.weight || ''}
                    onChange={e => setForm(f => ({ ...f, weight: parseFloat(e.target.value) || 0 }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1 ml-1">Weterynarz</label>
                <input type="text" placeholder="np. Klinika Weterynaryjna XYZ" value={form.vet}
                  onChange={e => setForm(f => ({ ...f, vet: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>

              {/* Wizyty */}
              <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide"><Stethoscope className="w-3.5 h-3.5 inline -mt-0.5 mr-1" /> Wizyty weterynaryjne</p>
                <div>
                  <label className="block text-xs text-gray-400 mb-1 ml-1">Ostatnia wizyta</label>
                  <input type="date" value={form.lastVisit}
                    onChange={e => setForm(f => ({ ...f, lastVisit: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1 ml-1">
                    <label className="block text-xs text-gray-400">Następna wizyta</label>
                    {/* Checkbox Nie zaplanowano */}
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <div
                        onClick={() => setForm(f => ({ ...f, noNextVisit: !f.noNextVisit, nextVisit: !f.noNextVisit ? '' : f.nextVisit }))}
                        className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${form.noNextVisit ? 'bg-amber-500' : 'bg-gray-200'}`}
                      >
                        <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${form.noNextVisit ? 'translate-x-4' : 'translate-x-0'}`} />
                      </div>
                      <span className="text-xs text-gray-500">Nie zaplanowano</span>
                    </label>
                  </div>
                  {!form.noNextVisit && (
                    <input type="date" value={form.nextVisit}
                      onChange={e => setForm(f => ({ ...f, nextVisit: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" />
                  )}
                  {form.noNextVisit && (
                    <div className="w-full border border-dashed border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-400 italic bg-white">
                      Nie zaplanowano wizyty
                    </div>
                  )}
                </div>
              </div>

              {/* Profilaktyka */}
              <HealthFormRow
                label="Szczepienia" icon={Syringe}
                nameKey="vaccinations" dateKey="vaccinationsDate"
                namePlaceholder="Rodzaj szczepień (np. Wścieklizna)"
                value={form.vaccinations}
                dateValue={form.vaccinationsDate}
                onChange={handleHealthChange}
                onDateChange={handleHealthDateChange}
              />
              <HealthFormRow
                label="Odrobaczenie" icon={Worm}
                nameKey="deworming" dateKey="dewormingDate"
                namePlaceholder="Preparat (np. Milbemax)"
                value={form.deworming}
                dateValue={form.dewormingDate}
                onChange={handleHealthChange}
                onDateChange={handleHealthDateChange}
              />
              <HealthFormRow
                label="Ochrona przeciw kleszczom" icon={Bug}
                nameKey="tickProtection" dateKey="tickProtectionDate"
                namePlaceholder="Preparat (np. Bravecto)"
                value={form.tickProtection}
                dateValue={form.tickProtectionDate}
                onChange={handleHealthChange}
                onDateChange={handleHealthDateChange}
              />

              {/* Notatki */}
              <div>
                <label className="block text-xs text-gray-500 mb-1 ml-1">Notatki</label>
                <textarea placeholder="Dodatkowe informacje o zwierzęciu" value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  rows={2}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" />
              </div>

              {/* Kolor profilu */}
              <div>
                <label className="block text-xs text-gray-500 mb-2 ml-1">Kolor profilu</label>
                <div className="flex gap-2 flex-wrap">
                  {colors.map(c => (
                    <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                      className={`w-8 h-8 rounded-full transition ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''}`}
                      style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
        </div>

        <div className="px-5 pb-5 flex gap-3">
          <button onClick={closeModal} className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">Anuluj</button>
          <button
            onClick={handleSave}
            disabled={!form.name.trim()}
            className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-xl text-sm font-semibold transition shadow"
          >
            {editingId ? 'Zapisz zmiany' : 'Dodaj zwierzę'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={confirmId !== null}
        title="Usuń zwierzę"
        message={`Czy na pewno chcesz usunąć "${pets.find(p => p.id === confirmId)?.name}"? Tej operacji nie można cofnąć.`}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
