import { FoodItem, MealEntry, ProteinSourceType } from '../store/types';

// Leucine as % of total protein varies by source:
// Animal (whey, meat, eggs, fish, dairy): ~8.5-9.5% → use 9%
// Plant (legumes, tofu, tempeh, grains): ~6-7% → use 6.5%
// Mixed/unknown: 7.5%
const LEUCINE_PCT: Record<ProteinSourceType, number> = {
  animal: 0.09,
  plant: 0.065,
  mixed: 0.075,
};

export function estimateFoodLeucinePct(food: FoodItem): number {
  if (food.proteinSourceType) return LEUCINE_PCT[food.proteinSourceType];
  // Heuristic: if food has B12 or high selenium → likely animal
  const hasBv12 = (food.micros.vitaminB12 ?? 0) > 0;
  const hasHighSe = (food.micros.selenium ?? 0) > 10;
  const hasIron = (food.micros.iron ?? 0) > 1;
  if (hasBv12 || hasHighSe) return LEUCINE_PCT.animal;
  if (hasIron) return LEUCINE_PCT.plant;
  return LEUCINE_PCT.mixed;
}

export function estimateFoodLeucineg(food: FoodItem, quantity: number): number {
  return food.protein * quantity * estimateFoodLeucinePct(food);
}

export interface LeucineResult {
  totalG: number;
  meetsThreshold: boolean;   // ≥3g
  meetsOptimal: boolean;     // ≥4g
  sourceBreakdown: ProteinSourceType;
}

export function getMealLeucine(meal: MealEntry): LeucineResult {
  let totalG = 0;
  let animalProtein = 0;
  let plantProtein = 0;

  for (const { food, quantity } of meal.foods) {
    const pct = estimateFoodLeucinePct(food);
    const leu = food.protein * quantity * pct;
    totalG += leu;
    if (pct >= LEUCINE_PCT.animal - 0.01) animalProtein += food.protein * quantity;
    else plantProtein += food.protein * quantity;
  }

  const sourceBreakdown: ProteinSourceType =
    animalProtein > plantProtein * 1.5 ? 'animal' :
    plantProtein > animalProtein * 1.5 ? 'plant' : 'mixed';

  return {
    totalG: Math.round(totalG * 10) / 10,
    meetsThreshold: totalG >= 3,
    meetsOptimal: totalG >= 4,
    sourceBreakdown,
  };
}

export const LEUCINE_MIN = 3; // g per meal trigger threshold
export const LEUCINE_OPTIMAL = 4; // g per meal optimal
