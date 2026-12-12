// Reguły „najpilniejsze powiadomienia" — JEDNO ŹRÓDŁO PRAWDY dla:
//  1) sekcji Powiadomienia w Dashboardzie (klient, React),
//  2) Edge Function daily-digest (push o 8:00, serwer).
// Plik czysty (tylko typy z ../types) — bundle'owalny przez Vite i przez esbuild CLI Supabase.

import type { Section, Transaction, Task, Vehicle, Pet, Member } from '../types';

export type DigestSeverity = 'error' | 'warning' | 'info';

// Klucz ikony Lucide-renderowanej w Dashboardzie; push używa tylko `message`.
export type DigestIcon = 'syringe' | 'worm' | 'bug' | 'cake';

export interface DigestAlert {
  type: DigestSeverity;
  message: string;
  section: Section;
  icon?: DigestIcon;
}

export interface DigestInput {
  transactions: Transaction[];
  tasks: Task[];
  vehicles: Vehicle[];
  pets: Pet[];
  members: Member[];
}

export function fmtPln(n: number): string {
  return new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(n);
}

function daysUntil(d: string | undefined): number | null {
  if (!d) return null;
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}

export function buildDigestAlerts(input: DigestInput): DigestAlert[] {
  const { transactions, tasks, vehicles, pets, members } = input;
  const alerts: DigestAlert[] = [];

  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  if (balance < 0) alerts.push({ type: 'error', message: `Budżet ujemny: ${fmtPln(balance)}`, section: 'budget' });

  const highPriorityTasks = tasks.filter(t => t.priority === 'high' && t.status !== 'done');
  if (highPriorityTasks.length > 0) alerts.push({ type: 'warning', message: `${highPriorityTasks.length} pilnych zadań do wykonania`, section: 'tasks' });

  const overdueTasks = tasks.filter(task => task.status !== 'done' && daysUntil(task.dueDate) !== null && daysUntil(task.dueDate)! < 0);
  const nearDeadlineTasks = tasks.filter(task => {
    if (task.status === 'done') return false;
    const days = daysUntil(task.dueDate);
    return days !== null && days >= 0 && days <= 7;
  });
  if (overdueTasks.length > 0) {
    alerts.push({ type: 'error', message: `${overdueTasks.length} przeterminowanych zadań do wykonania`, section: 'tasks' });
  }
  if (nearDeadlineTasks.length > 0) {
    alerts.push({ type: 'warning', message: `${nearDeadlineTasks.length} zadań z terminem w ciągu 7 dni`, section: 'tasks' });
  }

  vehicles.forEach(v => {
    const d = v.unlimitedInspection ? null : daysUntil(v.nextService);
    if (d !== null && d <= 14) alerts.push({ type: d < 0 ? 'error' : 'warning', message: `Badanie techniczne ${v.brand} ${v.model}: ${d < 0 ? 'przekroczony!' : `za ${d} dni`}`, section: 'vehicles' });
    const di = daysUntil(v.insurance);
    if (di !== null && di <= 14) alerts.push({ type: di < 0 ? 'error' : 'warning', message: `Ubezpieczenie ${v.brand} ${v.model}: ${di < 0 ? 'wygasło!' : `wygasa za ${di} dni`}`, section: 'vehicles' });
  });

  pets.forEach(p => {
    if (!p.noNextVisit) {
      const d = daysUntil(p.nextVisit);
      if (d !== null && d <= 14) alerts.push({ type: d < 0 ? 'error' : 'warning', message: `Wizyta weterynarz ${p.name}: ${d < 0 ? 'przekroczona!' : `za ${d} dni`}`, section: 'pets' });
    }
    const dv = daysUntil(p.vaccinationsDate);
    if (dv !== null && dv <= 30) alerts.push({ type: dv < 0 ? 'error' : 'warning', icon: 'syringe', message: `Szczepienia ${p.name}: ${dv < 0 ? 'nieaktualne!' : `za ${dv} dni`}`, section: 'pets' });
    const dd = daysUntil(p.dewormingDate);
    if (dd !== null && dd <= 14) alerts.push({ type: dd < 0 ? 'error' : 'warning', icon: 'worm', message: `Odrobaczenie ${p.name}: ${dd < 0 ? 'nieaktualne!' : `za ${dd} dni`}`, section: 'pets' });
    const dt = daysUntil(p.tickProtectionDate);
    if (dt !== null && dt <= 14) alerts.push({ type: dt < 0 ? 'error' : 'warning', icon: 'bug', message: `Ochrona kleszcze ${p.name}: ${dt < 0 ? 'nieaktualna!' : `za ${dt} dni`}`, section: 'pets' });
  });

  const upcomingBirthday = members
    .filter(m => m.birthday)
    .map(m => {
      const bd = new Date(m.birthday);
      const next = new Date(new Date().getFullYear(), bd.getMonth(), bd.getDate());
      if (next < new Date()) next.setFullYear(new Date().getFullYear() + 1);
      return { ...m, days: Math.ceil((next.getTime() - Date.now()) / 86400000) };
    })
    .sort((a, b) => a.days - b.days)[0];

  if (upcomingBirthday && upcomingBirthday.days <= 14) {
    alerts.push({ type: 'info', icon: 'cake', message: `Urodziny ${upcomingBirthday.name} za ${upcomingBirthday.days === 0 ? 'DZIŚ!' : `${upcomingBirthday.days} dni`}`, section: 'members' });
  }

  // Najpilniejsze najpierw: czerwone → żółte → niebieskie (sortowanie stabilne w V8).
  const rank: Record<DigestSeverity, number> = { error: 0, warning: 1, info: 2 };
  return alerts.sort((a, b) => rank[a.type] - rank[b.type]);
}
