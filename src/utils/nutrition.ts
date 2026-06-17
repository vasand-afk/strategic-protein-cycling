import { DayLog, FoodItem, MealEntry, Micros } from '../store/types';

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MicroTotals extends Micros {}

function scaleMicros(micros: Micros, multiplier: number): Micros {
  const result: Micros = {};
  (Object.keys(micros) as (keyof Micros)[]).forEach(key => {
    const val = micros[key];
    if (val !== undefined) (result as any)[key] = val * multiplier;
  });
  return result;
}

function addMicros(a: Micros, b: Micros): Micros {
  const result: Micros = { ...a };
  (Object.keys(b) as (keyof Micros)[]).forEach(key => {
    const bVal = b[key];
    if (bVal === undefined) return;
    const aVal = (result as any)[key] ?? 0;
    (result as any)[key] = aVal + bVal;
  });
  return result;
}

export function getMealMacros(meal: MealEntry): MacroTotals {
  return meal.foods.reduce(
    (acc, { food, quantity }) => {
      const m = quantity;
      return {
        calories: acc.calories + food.calories * m,
        protein: acc.protein + food.protein * m,
        carbs: acc.carbs + food.carbs * m,
        fat: acc.fat + food.fat * m,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function getMealMicros(meal: MealEntry): MicroTotals {
  return meal.foods.reduce(
    (acc, { food, quantity }) => addMicros(acc, scaleMicros(food.micros, quantity)),
    {} as MicroTotals
  );
}

export function getDayMacros(log: DayLog): MacroTotals {
  return log.meals.reduce(
    (acc, meal) => {
      const m = getMealMacros(meal);
      return {
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fat: acc.fat + m.fat,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function getDayMicros(log: DayLog): MicroTotals {
  return log.meals.reduce(
    (acc, meal) => addMicros(acc, getMealMicros(meal)),
    {} as MicroTotals
  );
}

export function getCalorieTarget(protein: number, carbs: number, fat: number): number {
  return Math.round(protein * 4 + carbs * 4 + fat * 9);
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

// RDA reference values for adult (generic)
export const MICRO_RDA: Record<keyof Micros, { value: number; unit: string; label: string }> = {
  vitaminA: { value: 900, unit: 'mcg', label: 'Vitamin A' },
  vitaminB1: { value: 1.2, unit: 'mg', label: 'Vitamin B1' },
  vitaminB2: { value: 1.3, unit: 'mg', label: 'Vitamin B2' },
  vitaminB3: { value: 16, unit: 'mg', label: 'Vitamin B3' },
  vitaminB5: { value: 5, unit: 'mg', label: 'Vitamin B5' },
  vitaminB6: { value: 1.7, unit: 'mg', label: 'Vitamin B6' },
  vitaminB12: { value: 2.4, unit: 'mcg', label: 'Vitamin B12' },
  vitaminC: { value: 90, unit: 'mg', label: 'Vitamin C' },
  vitaminD: { value: 20, unit: 'mcg', label: 'Vitamin D' },
  vitaminE: { value: 15, unit: 'mg', label: 'Vitamin E' },
  vitaminK: { value: 120, unit: 'mcg', label: 'Vitamin K' },
  calcium: { value: 1000, unit: 'mg', label: 'Calcium' },
  iron: { value: 8, unit: 'mg', label: 'Iron' },
  magnesium: { value: 420, unit: 'mg', label: 'Magnesium' },
  phosphorus: { value: 700, unit: 'mg', label: 'Phosphorus' },
  potassium: { value: 4700, unit: 'mg', label: 'Potassium' },
  sodium: { value: 2300, unit: 'mg', label: 'Sodium' },
  zinc: { value: 11, unit: 'mg', label: 'Zinc' },
  selenium: { value: 55, unit: 'mcg', label: 'Selenium' },
  folate: { value: 400, unit: 'mcg', label: 'Folate' },
  fiber: { value: 38, unit: 'g', label: 'Fiber' },
};
