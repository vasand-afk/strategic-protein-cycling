import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, DayLog, MealEntry, DayType, DietType, StreakInfo } from './types';
import { getDayType, getTodayString } from '../utils/cycling';

const STORAGE_KEY = '@spc:state';

interface AppState {
  profile: UserProfile | null;
  logs: Record<string, DayLog>;
  streak: StreakInfo;
  hydrated: boolean;

  setProfile: (profile: UserProfile) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  addMeal: (date: string, meal: MealEntry) => void;
  deleteMeal: (date: string, mealId: string) => void;
  getOrCreateLog: (date: string) => DayLog;
  toggleDayType: (date: string) => void;
  setCycleDietOverride: (cycleSlot: number, diet: DietType | null) => void;
  hydrate: () => Promise<void>;
  persist: () => Promise<void>;
  computeStreak: () => void;
}

function computeDayType(profile: UserProfile, date: string): DayType {
  return getDayType(profile.startDate, date, profile.cycleMode);
}

function makeEmptyLog(date: string, dayType: DayType): DayLog {
  return { date, meals: [], dayType, manualOverride: false };
}

export const useStore = create<AppState>((set, get) => ({
  profile: null,
  logs: {},
  streak: { current: 0, best: 0, lastLoggedDate: '' },
  hydrated: false,

  setProfile: (profile) => {
    set({ profile });
    get().persist();
  },

  updateProfile: (partial) => {
    const current = get().profile;
    if (!current) return;
    set({ profile: { ...current, ...partial } });
    get().persist();
  },

  getOrCreateLog: (date) => {
    const { logs, profile } = get();
    if (logs[date]) return logs[date];
    const dayType = profile ? computeDayType(profile, date) : 'anabolic';
    const newLog = makeEmptyLog(date, dayType);
    set(state => ({ logs: { ...state.logs, [date]: newLog } }));
    return newLog;
  },

  toggleDayType: (date) => {
    const { logs, profile } = get();
    const existing = logs[date];
    const baseDayType = profile ? computeDayType(profile, date) : 'anabolic';

    if (!existing) {
      // Create log with toggled type
      const toggled: DayType = baseDayType === 'anabolic' ? 'autophagic' : 'anabolic';
      const newLog: DayLog = { date, meals: [], dayType: toggled, manualOverride: true };
      set(state => ({ logs: { ...state.logs, [date]: newLog } }));
    } else {
      // Toggle existing
      const newType: DayType = existing.dayType === 'anabolic' ? 'autophagic' : 'anabolic';
      const wasOverride = existing.manualOverride;
      // If toggling back to cycle-calculated type, clear override flag
      const isBackToDefault = newType === baseDayType;
      const updated: DayLog = {
        ...existing,
        dayType: newType,
        manualOverride: isBackToDefault ? false : true,
      };
      set(state => ({ logs: { ...state.logs, [date]: updated } }));
    }
    get().persist();
  },

  setCycleDietOverride: (cycleSlot, diet) => {
    const { profile } = get();
    if (!profile) return;
    const overrides = { ...profile.cycleDietOverrides };
    if (diet === null) {
      delete overrides[cycleSlot];
    } else {
      overrides[cycleSlot] = diet;
    }
    set({ profile: { ...profile, cycleDietOverrides: overrides } });
    get().persist();
  },

  addMeal: (date, meal) => {
    const log = get().getOrCreateLog(date);
    const updated: DayLog = { ...log, meals: [...log.meals, meal] };
    set(state => ({ logs: { ...state.logs, [date]: updated } }));
    get().computeStreak();
    get().persist();
  },

  deleteMeal: (date, mealId) => {
    const { logs } = get();
    const log = logs[date];
    if (!log) return;
    const updated: DayLog = { ...log, meals: log.meals.filter(m => m.id !== mealId) };
    set(state => ({ logs: { ...state.logs, [date]: updated } }));
    get().persist();
  },

  computeStreak: () => {
    const { logs, streak } = get();
    const today = getTodayString();
    const sortedDates = Object.keys(logs)
      .filter(d => logs[d].meals.length > 0)
      .sort()
      .reverse();
    if (sortedDates.length === 0) return;

    let current = 0;
    const checkDate = new Date(today);
    for (let i = 0; i < 365; i++) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (logs[dateStr]?.meals.length > 0) {
        current++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else break;
    }
    const best = Math.max(current, streak.best);
    set({ streak: { current, best, lastLoggedDate: sortedDates[0] } });
  },

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        set({ ...saved, hydrated: true });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  persist: async () => {
    const { profile, logs, streak } = get();
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, logs, streak }));
    } catch {}
  },
}));
