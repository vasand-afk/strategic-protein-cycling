import { CycleMode, DayType, DietType, UserProfile } from '../store/types';

export function getDayType(startDate: string, targetDate: string, mode: CycleMode): DayType {
  const start = new Date(startDate);
  const target = new Date(targetDate);
  start.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const highDays = mode === '5-2' ? 5 : 4;
  const dayInCycle = ((diffDays % 7) + 7) % 7;
  return dayInCycle < highDays ? 'anabolic' : 'autophagic';
}

// Updated ranges:
// Anabolic: 1.6–2.2 g/kg  (target midpoint 1.9)
// Autophagic: 1.2–1.6 g/kg (target midpoint 1.4)
export function getProteinTargetRange(weightKg: number, dayType: DayType): {
  min: number; max: number; target: number; floor: number; ceiling: number;
} {
  if (dayType === 'anabolic') {
    const min = Math.round(weightKg * 1.6);
    const max = Math.round(weightKg * 2.2);
    return { min, max, target: Math.round(weightKg * 1.9), floor: min, ceiling: max };
  }
  const min = Math.round(weightKg * 1.2);
  const max = Math.round(weightKg * 1.6);
  return { min, max, target: Math.round(weightKg * 1.4), floor: min, ceiling: max };
}

export function getCarbTarget(weightKg: number, dayType: DayType, isKeto: boolean): number {
  if (isKeto) return dayType === 'anabolic' ? 50 : 30;
  return dayType === 'anabolic' ? Math.round(weightKg * 4) : Math.round(weightKg * 2.5);
}

export function getFatTarget(weightKg: number, dayType: DayType, isKeto: boolean): number {
  if (isKeto) return Math.round(weightKg * (dayType === 'anabolic' ? 1.5 : 1.8));
  return Math.round(weightKg * 0.8);
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

// Default diet per cycle slot:
// Anabolic days 1 to (highDays-1): omnivore
// Anabolic day highDays (last high day, e.g. day 5 in 5-2): vegetarian
// Autophagic days: vegan
export function getDefaultDayDiet(cycleDay: number, mode: CycleMode): DietType {
  const highDays = mode === '5-2' ? 5 : 4;
  if (cycleDay <= highDays) {
    return cycleDay === highDays ? 'vegetarian' : 'omnivore';
  }
  return 'vegan';
}

// Returns the effective diet for a given cycle slot, respecting user overrides.
export function getDayDiet(cycleDay: number, profile: UserProfile): DietType {
  return profile.cycleDietOverrides[cycleDay] ?? getDefaultDayDiet(cycleDay, profile.cycleMode);
}

export function getCycleDay(startDate: string, targetDate: string, mode: CycleMode): number {
  const start = new Date(startDate);
  const target = new Date(targetDate);
  start.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return ((diffDays % 7) + 7) % 7 + 1;
}
