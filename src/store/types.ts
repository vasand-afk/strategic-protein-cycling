export type DietType = 'omnivore' | 'vegetarian' | 'vegan' | 'keto';
export type CycleMode = '5-2' | '4-3';
export type DayType = 'anabolic' | 'autophagic';
export type MealTiming = 'pre-workout' | 'post-workout' | 'before-sleep' | 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type ProteinSourceType = 'animal' | 'plant' | 'mixed';

// cycleDietOverrides: keyed by cycle slot (1-7). Permanently overrides the default diet for that slot.
export type CycleDietOverrides = Partial<Record<number, DietType>>;

export interface UserProfile {
  weightKg: number;
  dietType: DietType;           // global fallback preference
  cycleMode: CycleMode;
  startDate: string;
  onboardingComplete: boolean;
  workoutTime?: string;
  bedTime?: string;
  notificationsEnabled: boolean;
  cycleDietOverrides: CycleDietOverrides;
}

export interface Micros {
  vitaminA?: number;   // mcg RAE
  vitaminB1?: number;  // mg thiamine
  vitaminB2?: number;  // mg riboflavin
  vitaminB3?: number;  // mg niacin
  vitaminB5?: number;  // mg
  vitaminB6?: number;  // mg
  vitaminB12?: number; // mcg
  vitaminC?: number;   // mg
  vitaminD?: number;   // mcg
  vitaminE?: number;   // mg
  vitaminK?: number;   // mcg
  calcium?: number;    // mg
  iron?: number;       // mg
  magnesium?: number;  // mg
  phosphorus?: number; // mg
  potassium?: number;  // mg
  sodium?: number;     // mg
  zinc?: number;       // mg
  selenium?: number;   // mcg
  folate?: number;     // mcg DFE
  fiber?: number;      // g
}

export interface FoodItem {
  id: string;
  name: string;
  servingSize: number; // grams
  servingLabel: string;
  calories: number;
  protein: number; // g
  carbs: number;   // g
  fat: number;     // g
  micros: Micros;
  proteinSourceType?: ProteinSourceType;
  source?: 'usda' | 'custom';
}

export interface MealEntry {
  id: string;
  name: string;
  timing?: MealTiming;
  foods: Array<{ food: FoodItem; quantity: number }>;
  time: string; // ISO datetime
  notes?: string;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  meals: MealEntry[];
  dayType: DayType;
  manualOverride?: boolean; // true = user toggled this day's type
}

export interface StreakInfo {
  current: number;
  best: number;
  lastLoggedDate: string;
}
