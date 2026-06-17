import { FoodItem } from '../store/types';

// All nutritional values per stated serving size
export const BUILT_IN_FOODS: FoodItem[] = [
  {
    id: 'f1', name: 'Chicken Breast (cooked)', servingSize: 100, servingLabel: '100g',
    calories: 165, protein: 31, carbs: 0, fat: 3.6,
    micros: { vitaminB3: 13.7, vitaminB6: 0.9, vitaminB12: 0.3, phosphorus: 220, zinc: 1.9, selenium: 27, potassium: 256 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f2', name: 'Salmon (cooked)', servingSize: 100, servingLabel: '100g',
    calories: 208, protein: 20, carbs: 0, fat: 13,
    micros: { vitaminD: 14.1, vitaminB12: 3.2, vitaminB3: 8.6, vitaminB6: 0.8, selenium: 36, potassium: 384, phosphorus: 260 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f3', name: 'Egg (whole, large)', servingSize: 50, servingLabel: '1 large egg',
    calories: 72, protein: 6.3, carbs: 0.4, fat: 5,
    micros: { vitaminA: 70, vitaminB12: 0.6, vitaminD: 1.1, vitaminE: 0.5, vitaminK: 0.1, selenium: 15.4, phosphorus: 95, zinc: 0.6, choline: 147 } as any,
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f4', name: 'Greek Yogurt (plain, full fat)', servingSize: 170, servingLabel: '3/4 cup',
    calories: 170, protein: 17, carbs: 6, fat: 9,
    micros: { calcium: 187, vitaminB12: 1.1, phosphorus: 216, potassium: 240, zinc: 1.1 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f5', name: 'Cottage Cheese (low fat)', servingSize: 113, servingLabel: '1/2 cup',
    calories: 90, protein: 13, carbs: 5, fat: 2.5,
    micros: { calcium: 100, vitaminB12: 0.7, phosphorus: 190, selenium: 13, sodium: 360 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f6', name: 'Tuna (canned in water)', servingSize: 85, servingLabel: '3 oz can',
    calories: 100, protein: 22, carbs: 0, fat: 1,
    micros: { vitaminD: 4.5, vitaminB12: 2.5, vitaminB3: 11.3, selenium: 63, potassium: 153, phosphorus: 194 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f7', name: 'Tofu (firm)', servingSize: 100, servingLabel: '100g',
    calories: 76, protein: 8, carbs: 2, fat: 4.2,
    micros: { calcium: 350, iron: 2.7, magnesium: 37, phosphorus: 121, zinc: 0.8, selenium: 9 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f8', name: 'Tempeh', servingSize: 100, servingLabel: '100g',
    calories: 193, protein: 19, carbs: 9, fat: 11,
    micros: { calcium: 111, iron: 2.7, magnesium: 81, phosphorus: 266, zinc: 1.7, vitaminB2: 0.36, vitaminB3: 2.6 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f9', name: 'Lentils (cooked)', servingSize: 200, servingLabel: '1 cup cooked',
    calories: 230, protein: 18, carbs: 40, fat: 0.8,
    micros: { folate: 358, iron: 6.6, magnesium: 71, phosphorus: 356, potassium: 731, zinc: 2.5, fiber: 15.6 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f10', name: 'Chickpeas (cooked)', servingSize: 164, servingLabel: '1 cup cooked',
    calories: 269, protein: 15, carbs: 45, fat: 4.2,
    micros: { folate: 282, iron: 4.7, magnesium: 78, phosphorus: 276, potassium: 477, zinc: 2.5, fiber: 12.5 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f11', name: 'Black Beans (cooked)', servingSize: 172, servingLabel: '1 cup cooked',
    calories: 227, protein: 15, carbs: 41, fat: 0.9,
    micros: { folate: 256, iron: 3.6, magnesium: 120, phosphorus: 241, potassium: 611, zinc: 1.9, fiber: 15 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f12', name: 'Quinoa (cooked)', servingSize: 185, servingLabel: '1 cup cooked',
    calories: 222, protein: 8.1, carbs: 39, fat: 3.6,
    micros: { magnesium: 118, phosphorus: 281, iron: 2.8, zinc: 2, fiber: 5, folate: 78 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f13', name: 'Brown Rice (cooked)', servingSize: 195, servingLabel: '1 cup cooked',
    calories: 216, protein: 5, carbs: 45, fat: 1.8,
    micros: { magnesium: 84, phosphorus: 162, potassium: 154, zinc: 1.2, fiber: 3.5, vitaminB3: 3 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f14', name: 'Sweet Potato (baked)', servingSize: 130, servingLabel: '1 medium',
    calories: 112, protein: 2, carbs: 26, fat: 0.1,
    micros: { vitaminA: 961, vitaminC: 22, vitaminB6: 0.3, potassium: 438, fiber: 3.8, manganese: 0.3 } as any,
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f15', name: 'Broccoli (cooked)', servingSize: 156, servingLabel: '1 cup',
    calories: 55, protein: 3.7, carbs: 11, fat: 0.6,
    micros: { vitaminC: 101, vitaminK: 220, folate: 168, calcium: 62, iron: 1.1, potassium: 457, fiber: 5.1 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f16', name: 'Spinach (raw)', servingSize: 30, servingLabel: '1 cup packed',
    calories: 7, protein: 0.9, carbs: 1.1, fat: 0.1,
    micros: { vitaminK: 145, vitaminA: 141, folate: 58, iron: 0.8, calcium: 30 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f17', name: 'Avocado', servingSize: 100, servingLabel: '1/2 medium',
    calories: 160, protein: 2, carbs: 9, fat: 15,
    micros: { vitaminK: 21, folate: 81, vitaminC: 10, potassium: 485, vitaminB5: 1.4, fiber: 6.7 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f18', name: 'Olive Oil', servingSize: 14, servingLabel: '1 tbsp',
    calories: 119, protein: 0, carbs: 0, fat: 14,
    micros: { vitaminE: 1.9, vitaminK: 8.1 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f19', name: 'Whey Protein (vanilla, 1 scoop)', servingSize: 30, servingLabel: '1 scoop',
    calories: 120, protein: 24, carbs: 3, fat: 1.5,
    micros: { calcium: 130, phosphorus: 120 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f20', name: 'Almonds', servingSize: 28, servingLabel: '1 oz (~23 almonds)',
    calories: 164, protein: 6, carbs: 6, fat: 14,
    micros: { vitaminE: 7.3, magnesium: 76, calcium: 76, iron: 1.1, zinc: 0.9, fiber: 3.5 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f21', name: 'Oats (rolled, dry)', servingSize: 40, servingLabel: '1/2 cup dry',
    calories: 150, protein: 5, carbs: 27, fat: 2.5,
    micros: { iron: 2, magnesium: 40, phosphorus: 180, zinc: 1.3, fiber: 4, vitaminB1: 0.2 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f22', name: 'Chia Seeds', servingSize: 28, servingLabel: '2 tbsp',
    calories: 137, protein: 4.7, carbs: 12, fat: 8.7,
    micros: { calcium: 179, phosphorus: 265, magnesium: 95, iron: 2.2, zinc: 1, fiber: 9.8 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f23', name: 'Canned Salmon', servingSize: 85, servingLabel: '3 oz',
    calories: 130, protein: 17, carbs: 0, fat: 6,
    micros: { vitaminD: 12, vitaminB12: 3.7, calcium: 180, selenium: 33, potassium: 277 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f24', name: 'Beef (lean ground, 90/10)', servingSize: 100, servingLabel: '100g',
    calories: 215, protein: 26, carbs: 0, fat: 13,
    micros: { iron: 2.7, zinc: 5.1, vitaminB12: 2.6, vitaminB3: 5.8, selenium: 18, phosphorus: 193 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f25', name: 'Paneer', servingSize: 100, servingLabel: '100g',
    calories: 296, protein: 18, carbs: 3.4, fat: 22,
    micros: { calcium: 480, phosphorus: 380, zinc: 1.5, vitaminB2: 0.25 },
    proteinSourceType: 'animal', source: 'custom',
  },
  {
    id: 'f26', name: 'Edamame (shelled)', servingSize: 155, servingLabel: '1 cup',
    calories: 188, protein: 18, carbs: 14, fat: 8,
    micros: { iron: 3.5, calcium: 98, vitaminC: 9, folate: 482, fiber: 8, vitaminK: 41 },
    proteinSourceType: 'plant', source: 'custom',
  },
  {
    id: 'f27', name: 'Bone Broth', servingSize: 240, servingLabel: '1 cup',
    calories: 40, protein: 6, carbs: 1, fat: 2,
    micros: { sodium: 480, potassium: 95, calcium: 30, magnesium: 18 },
    proteinSourceType: 'animal', source: 'custom',
  },
];

export function searchFoods(query: string): FoodItem[] {
  const q = query.toLowerCase();
  return BUILT_IN_FOODS.filter(f => f.name.toLowerCase().includes(q));
}

// USDA FoodData Central API search (requires API key or demo key)
export async function searchUSDA(query: string): Promise<FoodItem[]> {
  try {
    const apiKey = 'DEMO_KEY'; // replace with real key from api.nal.usda.gov
    const res = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=8&api_key=${apiKey}`
    );
    const data = await res.json();
    if (!data.foods) return [];
    return data.foods.slice(0, 8).map((item: any): FoodItem => {
      const getNutrient = (num: number) =>
        item.foodNutrients?.find((n: any) => n.nutrientNumber === String(num) || n.nutrientId === num)?.value ?? 0;
      return {
        id: `usda-${item.fdcId}`,
        name: item.description,
        servingSize: 100,
        servingLabel: '100g',
        calories: getNutrient(208),
        protein: getNutrient(203),
        carbs: getNutrient(205),
        fat: getNutrient(204),
        micros: {
          vitaminA: getNutrient(320) || getNutrient(318),
          vitaminC: getNutrient(401),
          vitaminD: getNutrient(328),
          vitaminE: getNutrient(323),
          vitaminK: getNutrient(430),
          calcium: getNutrient(301),
          iron: getNutrient(303),
          magnesium: getNutrient(304),
          phosphorus: getNutrient(305),
          potassium: getNutrient(306),
          sodium: getNutrient(307),
          zinc: getNutrient(309),
          selenium: getNutrient(317),
          vitaminB12: getNutrient(418),
          vitaminB6: getNutrient(415),
          folate: getNutrient(417),
          fiber: getNutrient(291),
        },
        source: 'usda',
      };
    });
  } catch {
    return [];
  }
}
