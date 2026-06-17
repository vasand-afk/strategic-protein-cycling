import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../src/store/useStore';
import { Colors } from '../src/theme';
import { BUILT_IN_FOODS, searchFoods, searchUSDA } from '../src/data/foods';
import { FoodItem, MealEntry, MealTiming } from '../src/store/types';
import { getTodayString, getDayType, getCycleDay, getDayDiet } from '../src/utils/cycling';
import { getMealLeucine } from '../src/utils/leucine';
import { LeucineIndicator } from '../src/components/LeucineIndicator';

function uuid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

interface SelectedFood {
  food: FoodItem;
  quantity: number;
}

const TIMING_OPTIONS: { key: MealTiming; label: string; emoji: string; desc: string }[] = [
  { key: 'breakfast', label: 'Breakfast', emoji: '☀️', desc: 'Start of day' },
  { key: 'pre-workout', label: 'Pre-Workout', emoji: '🏋️', desc: '30-60 min before training' },
  { key: 'post-workout', label: 'Post-Workout', emoji: '💪', desc: 'Within 60 min after training' },
  { key: 'lunch', label: 'Lunch', emoji: '🥗', desc: 'Midday meal' },
  { key: 'dinner', label: 'Dinner', emoji: '🍽', desc: 'Evening meal' },
  { key: 'before-sleep', label: 'Pre-Sleep', emoji: '🌙', desc: 'Slow protein for overnight recovery' },
  { key: 'snack', label: 'Snack', emoji: '🍌', desc: 'Between meals' },
];

const TIMING_COLORS: Record<MealTiming, string> = {
  'pre-workout': Colors.anabolic,
  'post-workout': '#FF6B35',
  'before-sleep': Colors.autophagic,
  breakfast: '#FFD166',
  lunch: '#06D6A0',
  dinner: '#118AB2',
  snack: '#EF476F',
};

export default function AddMealScreen() {
  const addMeal = useStore(s => s.addMeal);
  const profile = useStore(s => s.profile);
  const router = useRouter();

  const today = getTodayString();
  const dayType = profile ? getDayType(profile.startDate, today, profile.cycleMode) : 'anabolic';
  const cycleDay = profile ? getCycleDay(profile.startDate, today, profile.cycleMode) : 1;
  const todayDiet = profile ? getDayDiet(cycleDay, profile) : 'omnivore';
  const isAnabolic = dayType === 'anabolic';

  const [mode, setMode] = useState<'search' | 'quick'>('search');
  const [mealName, setMealName] = useState('');
  const [timing, setTiming] = useState<MealTiming | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<FoodItem[]>(BUILT_IN_FOODS.slice(0, 12));
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<SelectedFood[]>([]);
  const [notes, setNotes] = useState('');

  // Quick macro entry state
  const [qProtein, setQProtein] = useState('');
  const [qCarbs, setQCarbs] = useState('');
  const [qFat, setQFat] = useState('');
  const [qCalories, setQCalories] = useState('');

  const quickTotals = {
    protein: parseFloat(qProtein) || 0,
    carbs: parseFloat(qCarbs) || 0,
    fat: parseFloat(qFat) || 0,
    calories: parseFloat(qCalories) || ((parseFloat(qProtein) || 0) * 4 + (parseFloat(qCarbs) || 0) * 4 + (parseFloat(qFat) || 0) * 9),
  };

  const handleSearch = useCallback(async (text: string) => {
    setSearch(text);
    if (text.length === 0) {
      setSearchResults(BUILT_IN_FOODS.slice(0, 12));
      return;
    }
    if (text.length < 2) {
      setSearchResults([]);
      return;
    }
    const local = searchFoods(text);
    setSearchResults(local);
    if (local.length < 4) {
      setLoading(true);
      const usda = await searchUSDA(text);
      setSearchResults([...local, ...usda.filter(u => !local.some(l => l.name === u.name))]);
      setLoading(false);
    }
  }, []);

  const handleAddFood = (food: FoodItem) => {
    setSelected(prev => {
      const existing = prev.find(s => s.food.id === food.id);
      if (existing) return prev.map(s => s.food.id === food.id ? { ...s, quantity: Math.round((s.quantity + 0.5) * 4) / 4 } : s);
      return [...prev, { food, quantity: 1 }];
    });
  };

  const handleRemoveFood = (foodId: string) => {
    setSelected(prev => prev.filter(s => s.food.id !== foodId));
  };

  const handleQtyChange = (foodId: string, delta: number) => {
    setSelected(prev =>
      prev
        .map(s => s.food.id === foodId ? { ...s, quantity: Math.round((s.quantity + delta) * 4) / 4 } : s)
        .filter(s => s.quantity > 0)
    );
  };

  const totals = selected.reduce(
    (acc, { food, quantity }) => ({
      calories: acc.calories + food.calories * quantity,
      protein: acc.protein + food.protein * quantity,
      carbs: acc.carbs + food.carbs * quantity,
      fat: acc.fat + food.fat * quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  // Preview leucine for current selection
  const previewLeucine = useMemo_leucine(selected);

  const handleSave = () => {
    if (!mealName.trim()) {
      Alert.alert('Name required', 'Please give this meal a name.');
      return;
    }
    if (mode === 'quick') {
      if (quickTotals.protein === 0 && quickTotals.calories === 0) {
        Alert.alert('No macros', 'Enter at least protein or calories.');
        return;
      }
      const syntheticFood: FoodItem = {
        id: 'quick-' + Date.now(),
        name: mealName.trim(),
        servingSize: 1, servingLabel: 'serving',
        calories: Math.round(quickTotals.calories),
        protein: quickTotals.protein,
        carbs: quickTotals.carbs,
        fat: quickTotals.fat,
        micros: {}, source: 'custom', proteinSourceType: 'mixed',
      };
      const meal: MealEntry = {
        id: uuid(),
        name: mealName.trim(),
        timing,
        foods: [{ food: syntheticFood, quantity: 1 }],
        time: new Date().toISOString(),
        notes: notes.trim() || undefined,
      };
      addMeal(today, meal);
      router.back();
      return;
    }
    if (selected.length === 0) {
      Alert.alert('No foods', 'Add at least one food item.');
      return;
    }
    const meal: MealEntry = {
      id: uuid(),
      name: mealName.trim(),
      timing,
      foods: selected,
      time: new Date().toISOString(),
      notes: notes.trim() || undefined,
    };
    addMeal(today, meal);
    router.back();
  };

  const dayColor = isAnabolic ? Colors.anabolic : Colors.autophagic;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Day type + diet context */}
        <View style={[styles.contextBanner, { backgroundColor: isAnabolic ? Colors.anabolicLight : Colors.autophagicLight }]}>
          <Text style={[styles.contextText, { color: dayColor }]}>
            {isAnabolic ? '⚡ Anabolic' : '🧘 Autophagic'} day
            {' · '}
            {todayDiet === 'omnivore' ? '🍖 Omnivore' :
             todayDiet === 'vegetarian' ? '🥚 Lacto-Ovo Vegetarian' :
             todayDiet === 'vegan' ? '🌱 Vegan' : '🥑 Keto'}
          </Text>
          <Text style={{ fontSize: 11, color: dayColor, opacity: 0.8, marginTop: 2 }}>
            {isAnabolic ? 'Aim for 3-4g leucine per meal' : 'Keep protein moderate to support autophagy'}
            {todayDiet === 'vegan' ? ' · Plant proteins — combine sources for complete amino acids' :
             todayDiet === 'vegetarian' ? ' · Eggs & dairy deliver the leucine you need' : ''}
          </Text>
        </View>

        {/* Meal Name */}
        <Text style={styles.label}>Meal Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Post-workout shake, Breakfast..."
          value={mealName}
          onChangeText={setMealName}
          placeholderTextColor={Colors.textSecondary}
        />

        {/* Meal Timing */}
        <Text style={styles.label}>Meal Timing</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
          {TIMING_OPTIONS.map(opt => {
            const isSelected = timing === opt.key;
            const col = TIMING_COLORS[opt.key];
            return (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.timingChip,
                  isSelected && { backgroundColor: col + '22', borderColor: col },
                ]}
                onPress={() => setTiming(isSelected ? undefined : opt.key)}
              >
                <Text style={styles.timingEmoji}>{opt.emoji}</Text>
                <Text style={[styles.timingLabel, isSelected && { color: col, fontWeight: '700' }]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        {timing && (
          <Text style={styles.timingDesc}>
            {TIMING_OPTIONS.find(t => t.key === timing)?.desc}
          </Text>
        )}

        {/* Mode Toggle */}
        <View style={styles.modeRow}>
          {(['search', 'quick'] as const).map(m => (
            <TouchableOpacity
              key={m}
              style={[styles.modeBtn, mode === m && { backgroundColor: dayColor, borderColor: dayColor }]}
              onPress={() => setMode(m)}
            >
              <Text style={[styles.modeBtnText, mode === m && { color: '#fff' }]}>
                {m === 'search' ? '🔍 Food Search' : '⚡ Quick Macros'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {mode === 'quick' ? (
          <View style={styles.quickBox}>
            <Text style={styles.quickHint}>Enter total macros for this meal directly.</Text>
            <View style={styles.quickGrid}>
              {[
                { label: 'Protein (g)', value: qProtein, setter: setQProtein, color: Colors.anabolic },
                { label: 'Carbs (g)', value: qCarbs, setter: setQCarbs, color: '#F9A825' },
                { label: 'Fat (g)', value: qFat, setter: setQFat, color: Colors.fat },
                { label: 'Calories (optional)', value: qCalories, setter: setQCalories, color: Colors.calories },
              ].map(({ label, value, setter, color }) => (
                <View key={label} style={styles.quickField}>
                  <Text style={[styles.quickLabel, { color }]}>{label}</Text>
                  <TextInput
                    style={[styles.quickInput, { borderColor: color + '66' }]}
                    value={value}
                    onChangeText={setter}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor={Colors.textSecondary}
                  />
                </View>
              ))}
            </View>
            {(quickTotals.protein > 0 || quickTotals.calories > 0) && (
              <View style={styles.totalsBox}>
                {[
                  { label: 'Calories', val: `${Math.round(quickTotals.calories)}`, bg: '#FFF0F3', color: Colors.calories },
                  { label: 'Protein', val: `${quickTotals.protein}g`, bg: Colors.anabolicLight, color: Colors.anabolic },
                  { label: 'Carbs', val: `${quickTotals.carbs}g`, bg: '#FFFDE7', color: '#F9A825' },
                  { label: 'Fat', val: `${quickTotals.fat}g`, bg: '#E8F5E9', color: Colors.fat },
                ].map(m => (
                  <View key={m.label} style={[styles.totalChip, { backgroundColor: m.bg }]}>
                    <Text style={[styles.totalVal, { color: m.color }]}>{m.val}</Text>
                    <Text style={styles.totalLabel}>{m.label}</Text>
                  </View>
                ))}
              </View>
            )}
            <Text style={styles.quickNote}>
              💡 Leucine tracking is unavailable for quick-entry meals since the food source is unknown.
            </Text>
          </View>
        ) : (
          <>
        {/* Food Search */}
        <Text style={styles.label}>Add Foods</Text>
        <View style={styles.searchRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Search food (e.g. chicken breast)"
            value={search}
            onChangeText={handleSearch}
            placeholderTextColor={Colors.textSecondary}
          />
          {loading && <ActivityIndicator size="small" color={dayColor} style={{ marginLeft: 8 }} />}
        </View>
        {search.length === 0 && (
          <Text style={styles.hint}>Common foods shown. Type to search USDA database.</Text>
        )}

        {/* Results */}
        <View style={styles.resultsBox}>
          {searchResults.map(food => {
            const isAdded = selected.some(s => s.food.id === food.id);
            const leucineNote = isAnabolic
              ? `~${(food.protein * (food.proteinSourceType === 'animal' ? 0.09 : food.proteinSourceType === 'plant' ? 0.065 : 0.075)).toFixed(1)}g leucine`
              : null;
            return (
              <TouchableOpacity
                key={food.id}
                style={[styles.foodRow, isAdded && { backgroundColor: dayColor + '12' }]}
                onPress={() => handleAddFood(food)}
                onLongPress={() => handleRemoveFood(food.id)}
                delayLongPress={400}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodMeta}>
                    {food.servingLabel} · {food.calories}kcal · {food.protein}g P · {food.carbs}g C · {food.fat}g F
                    {leucineNote ? ` · ${leucineNote}` : ''}
                  </Text>
                  {food.source === 'usda' && <Text style={styles.usdaBadge}>USDA</Text>}
                </View>
                <Text style={[styles.addIcon, { color: dayColor }]}>
                  {isAdded ? `${selected.find(s => s.food.id === food.id)?.quantity}×` : '+'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Manual Entry */}
        <TouchableOpacity style={styles.manualBtn} onPress={() => handleManualEntry(handleAddFood, search)}>
          <Text style={[styles.manualBtnText, { color: Colors.autophagic }]}>+ Enter custom food manually</Text>
        </TouchableOpacity>

        {/* Selected Foods */}
        {selected.length > 0 && (
          <View style={styles.selectedBox}>
            <Text style={styles.sectionTitle}>Selected Foods</Text>
            {selected.map(({ food, quantity }) => (
              <View key={food.id} style={styles.selectedRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.selectedName}>{food.name}</Text>
                  <Text style={styles.selectedMeta}>
                    {Math.round(food.servingSize * quantity)}g · {Math.round(food.protein * quantity)}g protein
                    {isAnabolic ? ` · ~${(food.protein * quantity * (food.proteinSourceType === 'animal' ? 0.09 : 0.065)).toFixed(1)}g leucine` : ''}
                  </Text>
                </View>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQtyChange(food.id, -0.5)}>
                  <Text style={styles.qtyText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qty}>{quantity}×</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQtyChange(food.id, 0.5)}>
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSelected(p => p.filter(s => s.food.id !== food.id))}>
                  <Text style={styles.removeText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* Totals */}
            <View style={styles.totalsBox}>
              {[
                { label: 'Calories', val: `${Math.round(totals.calories)}`, unit: 'kcal', bg: '#FFF0F3', color: Colors.calories },
                { label: 'Protein', val: `${Math.round(totals.protein)}g`, unit: '', bg: Colors.anabolicLight, color: Colors.anabolic },
                { label: 'Carbs', val: `${Math.round(totals.carbs)}g`, unit: '', bg: '#FFFDE7', color: '#F9A825' },
                { label: 'Fat', val: `${Math.round(totals.fat)}g`, unit: '', bg: '#E8F5E9', color: Colors.fat },
              ].map(m => (
                <View key={m.label} style={[styles.totalChip, { backgroundColor: m.bg }]}>
                  <Text style={[styles.totalVal, { color: m.color }]}>{m.val}</Text>
                  <Text style={styles.totalLabel}>{m.label}</Text>
                </View>
              ))}
            </View>

            {/* Leucine preview on anabolic days */}
            {isAnabolic && previewLeucine && (
              <View style={{ marginTop: 10 }}>
                <LeucineIndicator leucine={previewLeucine} />
              </View>
            )}
          </View>
        )}

          </>
        )}

        {/* Notes */}
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, { height: 65 }]}
          multiline
          placeholder="Any notes about this meal..."
          value={notes}
          onChangeText={setNotes}
          placeholderTextColor={Colors.textSecondary}
        />

        {/* Save */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: (mode === 'search' && selected.length === 0) ? Colors.border : dayColor }]}
          onPress={handleSave}
          disabled={mode === 'search' && selected.length === 0}
        >
          <Text style={styles.saveBtnText}>Save Meal</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function useMemo_leucine(selected: SelectedFood[]) {
  if (selected.length === 0) return null;
  const fakeMeal: MealEntry = {
    id: 'preview',
    name: 'Preview',
    foods: selected,
    time: new Date().toISOString(),
  };
  return getMealLeucine(fakeMeal);
}

function handleManualEntry(onAdd: (food: FoodItem) => void, name: string) {
  if (Platform.OS === 'web') {
    const protein = parseFloat(prompt('Protein (g) per 100g serving:') ?? '0');
    const carbs = parseFloat(prompt('Carbs (g):') ?? '0');
    const fat = parseFloat(prompt('Fat (g):') ?? '0');
    const calories = protein * 4 + carbs * 4 + fat * 9;
    onAdd({
      id: 'custom-' + Date.now(),
      name: name || 'Custom food',
      servingSize: 100, servingLabel: '100g',
      calories, protein, carbs, fat,
      micros: {}, source: 'custom', proteinSourceType: 'mixed',
    });
    return;
  }
  Alert.prompt('Protein (g) per 100g:', '', (p) => {
    const protein = parseFloat(p ?? '0');
    Alert.prompt('Carbs (g):', '', (c) => {
      const carbs = parseFloat(c ?? '0');
      Alert.prompt('Fat (g):', '', (f) => {
        const fat = parseFloat(f ?? '0');
        const calories = protein * 4 + carbs * 4 + fat * 9;
        onAdd({
          id: 'custom-' + Date.now(),
          name: name || 'Custom food',
          servingSize: 100, servingLabel: '100g',
          calories, protein, carbs, fat,
          micros: {}, source: 'custom', proteinSourceType: 'mixed',
        });
      });
    });
  });
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFB' },
  scroll: { padding: 16, paddingBottom: 40 },
  contextBanner: { borderRadius: 10, padding: 10, marginBottom: 12 },
  contextText: { fontSize: 13, fontWeight: '600' },
  label: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary, marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: 10, paddingVertical: 11, paddingHorizontal: 14,
    fontSize: 14, color: Colors.text, marginBottom: 4,
  },
  timingChip: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 20, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface, marginRight: 8,
  },
  timingEmoji: { fontSize: 16, marginRight: 5 },
  timingLabel: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  timingDesc: { fontSize: 11, color: Colors.textSecondary, marginBottom: 2, marginTop: 4 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  hint: { fontSize: 11, color: Colors.textSecondary, marginBottom: 8 },
  resultsBox: {
    backgroundColor: Colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', marginBottom: 4,
  },
  foodRow: {
    flexDirection: 'row', alignItems: 'center', padding: 11,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  foodName: { fontSize: 13, fontWeight: '600', color: Colors.text },
  foodMeta: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  usdaBadge: { fontSize: 10, color: Colors.autophagic, fontWeight: '600', marginTop: 2 },
  addIcon: { fontSize: 20, fontWeight: '700', paddingLeft: 8 },
  manualBtn: { paddingVertical: 10, alignItems: 'center' },
  manualBtnText: { fontSize: 13, fontWeight: '600' },
  selectedBox: {
    backgroundColor: Colors.surface, borderRadius: 14, padding: 14,
    marginVertical: 10, borderWidth: 1, borderColor: Colors.border,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  selectedRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  selectedName: { fontSize: 13, fontWeight: '600', color: Colors.text },
  selectedMeta: { fontSize: 11, color: Colors.textSecondary },
  qtyBtn: {
    width: 28, height: 28, borderRadius: 7,
    backgroundColor: Colors.surfaceVariant, alignItems: 'center', justifyContent: 'center', marginHorizontal: 3,
  },
  qtyText: { fontSize: 16, fontWeight: '700', color: Colors.text },
  qty: { fontSize: 14, fontWeight: '600', color: Colors.text, minWidth: 24, textAlign: 'center' },
  removeText: { fontSize: 14, color: Colors.textSecondary, padding: 6 },
  totalsBox: { flexDirection: 'row', gap: 6, marginTop: 12 },
  totalChip: { flex: 1, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  totalVal: { fontSize: 13, fontWeight: '700' },
  totalLabel: { fontSize: 9, color: Colors.textSecondary, marginTop: 2 },
  saveBtn: { paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  modeRow: { flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 4 },
  modeBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  modeBtnText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  quickBox: {
    backgroundColor: Colors.surface, borderRadius: 14, padding: 14,
    marginTop: 8, borderWidth: 1, borderColor: Colors.border,
  },
  quickHint: { fontSize: 12, color: Colors.textSecondary, marginBottom: 12 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickField: { width: '47%' },
  quickLabel: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  quickInput: {
    borderWidth: 1.5, borderRadius: 8, paddingVertical: 9, paddingHorizontal: 12,
    fontSize: 16, color: Colors.text, backgroundColor: '#F8FAFB',
  },
  quickNote: { fontSize: 11, color: Colors.textSecondary, marginTop: 12, lineHeight: 16 },
});
