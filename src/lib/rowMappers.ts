// Mapery wierszy Supabase (snake_case) <-> encje aplikacji (camelCase).
// Plik celowo bez Reacta — współdzielony także przez Edge Function daily-digest.

// Import TYLKO typów (import type) — bundler funkcji Deno musi móc go usunąć bez rozwiązywania ../types.
import type { Transaction, Task, Meal, MealBaseItem, Vehicle, Pet, Member, ShoppingList, ShoppingItem } from '../types';

export function calculateAge(birthDate: string): number {
  if (!birthDate) return 0;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// ── Transactions ──────────────────────────────────────────────────────────────
export function txFromRow(r: Record<string, unknown>): Transaction {
  return {
    id: r.id as string,
    type: r.type as 'income' | 'expense',
    category: r.category as string,
    description: r.description as string,
    amount: r.amount as number,
    date: r.date as string,
    addedBy: r.added_by as string | undefined,
    notes: r.notes as string | undefined,
  };
}
export function txToRow(t: Transaction): Record<string, unknown> {
  return { id: t.id, type: t.type, category: t.category, description: t.description, amount: t.amount, date: t.date, added_by: t.addedBy, notes: t.notes ?? null };
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
export function taskFromRow(r: Record<string, unknown>): Task {
  return {
    id: r.id as string,
    title: r.title as string,
    description: r.description as string,
    assignedTo: r.assigned_to as string,
    priority: r.priority as Task['priority'],
    status: r.status as Task['status'],
    dueDate: r.due_date as string,
    dueDateEnd: r.due_date_end as string | undefined,
  };
}
export function taskToRow(t: Task): Record<string, unknown> {
  return { id: t.id, title: t.title, description: t.description, assigned_to: t.assignedTo, priority: t.priority, status: t.status, due_date: t.dueDate, due_date_end: t.dueDateEnd ?? null };
}

// ── Meals ─────────────────────────────────────────────────────────────────────
export function mealFromRow(r: Record<string, unknown>): Meal {
  return {
    id: r.id as string,
    name: r.name as string,
    mealLabel: r.meal_label as string,
    date: r.date as string,
    ingredients: r.ingredients as string,
    notes: (r.notes as string | null) ?? undefined,
  };
}
export function mealToRow(m: Meal): Record<string, unknown> {
  return { id: m.id, name: m.name, meal_label: m.mealLabel, date: m.date, ingredients: m.ingredients, notes: m.notes ?? null };
}

// ── Meal base (baza posiłków) ─────────────────────────────────────────────────
export function mealBaseFromRow(r: Record<string, unknown>): MealBaseItem {
  return {
    id: r.id as string,
    name: r.name as string,
    mealLabel: r.meal_label as string,
    ingredients: r.ingredients as string,
    notes: (r.notes as string | null) ?? undefined,
  };
}
export function mealBaseToRow(m: MealBaseItem): Record<string, unknown> {
  return { id: m.id, name: m.name, meal_label: m.mealLabel, ingredients: m.ingredients, notes: m.notes ?? null };
}

// ── Vehicles ──────────────────────────────────────────────────────────────────
export function vehicleFromRow(r: Record<string, unknown>): Vehicle {
  return {
    id: r.id as string,
    name: r.name as string,
    brand: r.brand as string,
    model: r.model as string,
    year: r.year as number,
    licensePlate: r.license_plate as string,
    vin: r.vin as string,
    fuelType: r.fuel_type as string,
    lastService: r.last_service as string,
    nextService: r.next_service as string,
    unlimitedInspection: r.unlimited_inspection as boolean,
    mileage: r.mileage as number,
    insurance: r.insurance as string,
    policyNumber: r.policy_number as string,
    insuranceCompany: r.insurance_company as string,
  };
}
export function vehicleToRow(v: Vehicle): Record<string, unknown> {
  return { id: v.id, name: v.name, brand: v.brand, model: v.model, year: v.year, license_plate: v.licensePlate, vin: v.vin, fuel_type: v.fuelType, last_service: v.lastService, next_service: v.nextService, unlimited_inspection: v.unlimitedInspection, mileage: v.mileage, insurance: v.insurance, policy_number: v.policyNumber, insurance_company: v.insuranceCompany };
}

// ── Pets ──────────────────────────────────────────────────────────────────────
export function petFromRow(r: Record<string, unknown>): Pet {
  // Calculate birthDate from age if birth_date not available
  let birthDate = r.birth_date as string;
  const ageValue = typeof r.age === 'number' ? r.age as number : typeof r.age === 'string' ? parseFloat(r.age) : 0;
  if (!birthDate && ageValue > 0) {
    const today = new Date();
    const birthYear = today.getFullYear() - ageValue;
    birthDate = `${birthYear}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  }
  if (!birthDate) {
    birthDate = new Date().toISOString().split('T')[0]; // today as fallback
  }
  const age = calculateAge(birthDate);
  const weight = typeof r.weight === 'number' ? r.weight as number : typeof r.weight === 'string' ? parseFloat(r.weight) : 0;
  return {
    id: r.id as string,
    name: r.name as string,
    species: r.species as string,
    breed: r.breed as string,
    birthDate,
    age,
    weight,
    color: r.color as string,
    vet: r.vet as string,
    lastVisit: r.last_visit as string,
    nextVisit: r.next_visit as string,
    noNextVisit: r.no_next_visit as boolean,
    vaccinations: r.vaccinations as string,
    vaccinationsDate: r.vaccinations_date as string,
    deworming: r.deworming as string,
    dewormingDate: r.deworming_date as string,
    tickProtection: r.tick_protection as string,
    tickProtectionDate: r.tick_protection_date as string,
    notes: r.notes as string,
  };
}
export function petToRow(p: Pet): Record<string, unknown> {
  const age = calculateAge(p.birthDate);
  return {
    id: p.id,
    name: p.name,
    species: p.species,
    breed: p.breed,
    birth_date: p.birthDate,
    age: age,
    weight: p.weight,
    color: p.color,
    vet: p.vet,
    last_visit: p.lastVisit,
    next_visit: p.nextVisit,
    no_next_visit: p.noNextVisit,
    vaccinations: p.vaccinations,
    vaccinations_date: p.vaccinationsDate,
    deworming: p.deworming,
    deworming_date: p.dewormingDate,
    tick_protection: p.tickProtection,
    tick_protection_date: p.tickProtectionDate,
    notes: p.notes,
  };
}

// ── Members ───────────────────────────────────────────────────────────────────
export function memberFromRow(r: Record<string, unknown>): Member {
  return {
    id: r.id as string,
    name: r.name as string,
    role: r.role as string,
    age: calculateAge(r.birthday as string),
    email: r.email as string,
    phone: r.phone as string,
    avatar: r.avatar as string,
    birthday: r.birthday as string,
    responsibilities: r.responsibilities as string,
  };
}
export function memberToRow(m: Member): Record<string, unknown> {
  return { id: m.id, name: m.name, role: m.role, age: m.age, email: m.email, phone: m.phone, avatar: m.avatar, birthday: m.birthday, responsibilities: m.responsibilities };
}

// ── Shopping Lists ─────────────────────────────────────────────────────────────
export function shoppingListFromRow(r: Record<string, unknown>): ShoppingList {
  let items: ShoppingItem[] = [];
  try { items = JSON.parse(r.items as string) as ShoppingItem[]; } catch { items = []; }
  return {
    id: r.id as string,
    name: r.name as string,
    createdAt: r.created_at as string,
    items,
  };
}
export function shoppingListToRow(s: ShoppingList): Record<string, unknown> {
  return { id: s.id, name: s.name, items: JSON.stringify(s.items) };
}
