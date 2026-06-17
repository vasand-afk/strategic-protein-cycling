import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useStore } from '../../src/store/useStore';
import { Colors } from '../../src/theme';
import { RECIPES, filterRecipes, Recipe } from '../../src/data/recipes';
import { DietType, DayType } from '../../src/store/types';
import { getDayType, getTodayString, getCycleDay, getDayDiet } from '../../src/utils/cycling';

const DIET_LABELS: Record<DietType, string> = {
  omnivore: 'All',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  keto: 'Keto',
};

const DIET_KEYS: DietType[] = ['omnivore', 'vegetarian', 'vegan', 'keto'];

function RecipeCard({ recipe, onPress, dayColor }: { recipe: Recipe; onPress: () => void; dayColor: string }) {
  const isAnabolic = recipe.dayTypes.includes('anabolic') && !recipe.dayTypes.includes('autophagic');
  const isAuto = recipe.dayTypes.includes('autophagic') && !recipe.dayTypes.includes('anabolic');

  return (
    <TouchableOpacity style={styles.recipeCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.recipeTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.recipeName}>{recipe.name}</Text>
          <View style={styles.tagRow}>
            {isAnabolic && <Text style={[styles.tag, { backgroundColor: Colors.anabolicLight, color: Colors.anabolic }]}>Anabolic</Text>}
            {isAuto && <Text style={[styles.tag, { backgroundColor: Colors.autophagicLight, color: Colors.autophagic }]}>Autophagic</Text>}
            {recipe.dayTypes.length === 2 && <Text style={[styles.tag, { backgroundColor: '#F0F0F0', color: Colors.textSecondary }]}>Both days</Text>}
            <Text style={[styles.tag, { backgroundColor: '#FFF3E0', color: '#E65100' }]}>⏱ {recipe.prepTime}min</Text>
          </View>
        </View>
      </View>
      <View style={styles.recipeMacros}>
        <View style={styles.macroChip}>
          <Text style={styles.macroVal}>{recipe.calories}</Text>
          <Text style={styles.macroLbl}>kcal</Text>
        </View>
        <View style={[styles.macroChip, { backgroundColor: Colors.anabolicLight }]}>
          <Text style={[styles.macroVal, { color: Colors.anabolic }]}>{recipe.protein}g</Text>
          <Text style={styles.macroLbl}>protein</Text>
        </View>
        <View style={[styles.macroChip, { backgroundColor: '#FFFDE7' }]}>
          <Text style={[styles.macroVal, { color: '#F9A825' }]}>{recipe.carbs}g</Text>
          <Text style={styles.macroLbl}>carbs</Text>
        </View>
        <View style={[styles.macroChip, { backgroundColor: '#E8F5E9' }]}>
          <Text style={[styles.macroVal, { color: Colors.fat }]}>{recipe.fat}g</Text>
          <Text style={styles.macroLbl}>fat</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function RecipesScreen() {
  const profile = useStore(s => s.profile);
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filterDiet, setFilterDiet] = useState<DietType>(profile ? getDayDiet(
    getCycleDay(profile.startDate, getTodayString(), profile.cycleMode), profile
  ) : 'omnivore');
  const [filterDay, setFilterDay] = useState<DayType | 'all'>('all');

  const todayType = useMemo(() => {
    if (!profile) return 'anabolic' as DayType;
    return getDayType(profile.startDate, getTodayString(), profile.cycleMode);
  }, [profile]);

  const todayCycleDay = useMemo(() => {
    if (!profile) return 1;
    return getCycleDay(profile.startDate, getTodayString(), profile.cycleMode);
  }, [profile]);

  const todayEffectiveDiet = useMemo(() => {
    if (!profile) return 'omnivore' as DietType;
    return getDayDiet(todayCycleDay, profile);
  }, [profile, todayCycleDay]);

  const dayColor = todayType === 'anabolic' ? Colors.anabolic : Colors.autophagic;

  const filtered = useMemo(() => {
    return filterRecipes(
      RECIPES,
      filterDiet,
      filterDay === 'all' ? undefined : filterDay,
      search
    );
  }, [filterDiet, filterDay, search]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>Recipes</Text>

        {/* Search */}
        <TextInput
          style={styles.search}
          placeholder="Search recipes..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={Colors.textSecondary}
        />

        {/* Diet Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {DIET_KEYS.map(d => (
            <TouchableOpacity
              key={d}
              style={[styles.filterChip, filterDiet === d && { backgroundColor: dayColor, borderColor: dayColor }]}
              onPress={() => setFilterDiet(d)}
            >
              <Text style={[styles.filterText, filterDiet === d && { color: '#FFFFFF' }]}>
                {DIET_LABELS[d]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Day Type Filter */}
        <View style={styles.dayFilter}>
          {(['all', 'anabolic', 'autophagic'] as const).map(d => (
            <TouchableOpacity
              key={d}
              style={[
                styles.dayChip,
                filterDay === d && {
                  backgroundColor: d === 'anabolic' ? Colors.anabolicLight : d === 'autophagic' ? Colors.autophagicLight : Colors.anabolicLight,
                  borderColor: d === 'anabolic' ? Colors.anabolic : d === 'autophagic' ? Colors.autophagic : Colors.anabolic,
                },
              ]}
              onPress={() => setFilterDay(d)}
            >
              <Text style={[
                styles.dayChipText,
                filterDay === d && { color: d === 'autophagic' ? Colors.autophagic : Colors.anabolic, fontWeight: '700' },
              ]}>
                {d === 'all' ? 'All Days' : d === 'anabolic' ? '⚡ Anabolic' : '🧘 Autophagic'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Today's Suggestion */}
        <View style={[styles.todayBanner, { backgroundColor: todayType === 'anabolic' ? Colors.anabolicLight : Colors.autophagicLight }]}>
          <Text style={[styles.todayText, { color: dayColor }]}>
            Today: {todayType === 'anabolic' ? '⚡ Anabolic' : '🧘 Autophagic'} ·{' '}
            {todayEffectiveDiet === 'omnivore' ? '🍖 Omnivore' :
             todayEffectiveDiet === 'vegetarian' ? '🥚 Lacto-Ovo Vegetarian' :
             todayEffectiveDiet === 'vegan' ? '🌱 Vegan' : '🥑 Keto'}
          </Text>
          <TouchableOpacity onPress={() => { setFilterDay(todayType); setFilterDiet(todayEffectiveDiet); }}>
            <Text style={[styles.todayFilter, { color: dayColor }]}>Show today's recipes →</Text>
          </TouchableOpacity>
        </View>

        {/* Count */}
        <Text style={styles.count}>{filtered.length} recipes</Text>

        {/* Recipe List */}
        {filtered.map(r => (
          <RecipeCard
            key={r.id}
            recipe={r}
            dayColor={dayColor}
            onPress={() => router.push({ pathname: '/recipe-detail', params: { id: r.id } })}
          />
        ))}

        {filtered.length === 0 && (
          <Text style={styles.empty}>No recipes match your filters. Try adjusting the diet or day type.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFB' },
  scroll: { padding: 16, paddingBottom: 30 },
  screenTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 14 },
  search: {
    backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border,
    paddingVertical: 11, paddingHorizontal: 14, fontSize: 14, color: Colors.text, marginBottom: 12,
  },
  filterRow: { marginBottom: 10 },
  filterChip: {
    paddingVertical: 7, paddingHorizontal: 16, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface, marginRight: 8,
  },
  filterText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  dayFilter: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  dayChip: {
    flex: 1, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center',
  },
  dayChipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  todayBanner: { borderRadius: 12, padding: 12, marginBottom: 14 },
  todayText: { fontSize: 13, lineHeight: 18 },
  todayFilter: { fontSize: 13, fontWeight: '700', marginTop: 6 },
  count: { fontSize: 12, color: Colors.textSecondary, marginBottom: 10 },
  recipeCard: {
    backgroundColor: Colors.surface, borderRadius: 14, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  recipeTop: { flexDirection: 'row', marginBottom: 10 },
  recipeName: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { fontSize: 11, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  recipeMacros: { flexDirection: 'row', gap: 8 },
  macroChip: {
    flex: 1, backgroundColor: '#F5F5F5', borderRadius: 8,
    paddingVertical: 6, alignItems: 'center',
  },
  macroVal: { fontSize: 13, fontWeight: '700', color: Colors.text },
  macroLbl: { fontSize: 10, color: Colors.textSecondary, marginTop: 1 },
  empty: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 30 },
});
