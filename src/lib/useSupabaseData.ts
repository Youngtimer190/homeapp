import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabase';
import { Transaction, Task, Meal, MealBaseItem, Vehicle, Pet, Member, ShoppingList } from '../types';
import {
  txFromRow, txToRow, taskFromRow, taskToRow, mealFromRow, mealToRow,
  mealBaseFromRow, mealBaseToRow, vehicleFromRow, vehicleToRow, petFromRow, petToRow,
  memberFromRow, memberToRow, shoppingListFromRow, shoppingListToRow,
} from './rowMappers';

function useTable<T extends { id: string }>(
  table: string,
  userId: string | undefined,
  transform?: (row: Record<string, unknown>) => T,
  reverseTransform?: (item: T) => Record<string, unknown>
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const toRow = reverseTransform || ((item: T) => item as unknown as Record<string, unknown>);
  const fromRow = transform || ((row: Record<string, unknown>) => row as unknown as T);

  useEffect(() => {
    if (!userId) { setData([]); setLoading(false); return; }
    setLoading(true);
    console.log(`[${table}] fetching for user ${userId}`);
    supabase.from(table).select('*').eq('user_id', userId)
      .then(({ data: rows, error }) => {
        if (error) console.error(`[${table}] fetch error:`, error.message);
        else console.log(`[${table}] fetched ${rows?.length || 0} rows`);
        setData((rows || []).map(r => fromRow(r as Record<string, unknown>)));
        setLoading(false);
      });
  }, [userId, table]);

  const setItems = useCallback(async (updater: T[] | ((prev: T[]) => T[])) => {
    if (!userId) return;
    const newItems = typeof updater === 'function' ? updater(data) : updater;

    // Find added/updated/deleted
    const oldIds = new Set(data.map(d => d.id));
    const newIds = new Set(newItems.map(d => d.id));

    // Deleted
    const deleted = data.filter(d => !newIds.has(d.id));
    // Added
    const added = newItems.filter(d => !oldIds.has(d.id));
    // Updated
    const updated = newItems.filter(d => oldIds.has(d.id));

    try {
      console.log(`[${table}] sync: ${deleted.length} deleted, ${added.length} added, ${updated.length} updated`);
      for (const item of deleted) {
        console.log(`[${table}] delete:`, item.id);
        const { error } = await supabase.from(table).delete().eq('id', item.id).eq('user_id', userId);
        if (error) console.error(`[${table}] delete error:`, error.message);
      }
      for (const item of added) {
        console.log(`[${table}] upsert:`, item.id, toRow(item));
        const { error } = await supabase.from(table).upsert({ ...toRow(item), user_id: userId });
        if (error) console.error(`[${table}] upsert error:`, error.message);
      }
      for (const item of updated) {
        const old = data.find(d => d.id === item.id);
        if (JSON.stringify(old) !== JSON.stringify(item)) {
          console.log(`[${table}] update:`, item.id, toRow(item));
          const { error } = await supabase.from(table).update({ ...toRow(item), user_id: userId }).eq('id', item.id).eq('user_id', userId);
          if (error) console.error(`[${table}] update error:`, error.message);
        }
      }
    } catch (err) {
      console.error(`[${table}] sync error:`, err);
    }

    setData(newItems);
  }, [data, userId, table]);

  return { data, setData: setItems, loading };
}

// ── Main hook ─────────────────────────────────────────────────────────────────
export function useSupabaseData(userId: string | undefined) {
  const transactions = useTable<Transaction>('transactions', userId, txFromRow, txToRow);
  const tasks = useTable<Task>('tasks', userId, taskFromRow, taskToRow);
  const meals = useTable<Meal>('meals', userId, mealFromRow, mealToRow);
  const mealBase = useTable<MealBaseItem>('meal_base', userId, mealBaseFromRow, mealBaseToRow);
  const vehicles = useTable<Vehicle>('vehicles', userId, vehicleFromRow, vehicleToRow);
  const pets = useTable<Pet>('pets', userId, petFromRow, petToRow);
  const members = useTable<Member>('members', userId, memberFromRow, memberToRow);
  const shoppingLists = useTable<ShoppingList>('shopping_lists', userId, shoppingListFromRow, shoppingListToRow);

  const [familyName, setFamilyNameState] = useState('Wpisz nazwę rodziny');
  const [familyLoading, setFamilyLoading] = useState(true);

  useEffect(() => {
    if (!userId) { setFamilyLoading(false); return; }
    supabase.from('families').select('name').eq('user_id', userId).single()
      .then(({ data }) => {
        if (data?.name) setFamilyNameState(data.name);
        setFamilyLoading(false);
      });
  }, [userId]);

  const setFamilyName = useCallback(async (name: string) => {
    setFamilyNameState(name);
    if (!userId) return;
    await supabase.from('families').update({ name: name }).eq('user_id', userId);
  }, [userId]);

  const loading = transactions.loading || tasks.loading || meals.loading ||
    mealBase.loading || vehicles.loading || pets.loading || members.loading ||
    shoppingLists.loading || familyLoading;

  return {
    transactions: transactions.data, setTransactions: transactions.setData,
    tasks: tasks.data, setTasks: tasks.setData,
    meals: meals.data, setMeals: meals.setData,
    mealBase: mealBase.data, setMealBase: mealBase.setData,
    vehicles: vehicles.data, setVehicles: vehicles.setData,
    pets: pets.data, setPets: pets.setData,
    members: members.data, setMembers: members.setData,
    shoppingLists: shoppingLists.data, setShoppingLists: shoppingLists.setData,
    familyName, setFamilyName,
    loading,
  };
}
