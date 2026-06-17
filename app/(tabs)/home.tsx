import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useStore } from '../../src/store/useStore';
import { Colors } from '../../src/theme';
import {
  getDayType, getProteinTargetRange, getCarbTarget,
  getFatTarget, getCycleDay, getTodayString, getDayDiet,
} from '../../src/utils/cycling';
import { getDayMacros, getDayMicros, getCalorieTarget } from '../../src/utils/nutrition';
import { getMealLeucine } from '../../src/utils/leucine';
import { ProteinRing } from '../../src/components/ProteinRing';
import { MacroBar } from '../../src/components/MacroBar';
import { MicroPanel } from '../../src/components/MicroPanel';
import { LeucineIndicator } from '../../src/components/LeucineIndicator';
import { MealTiming, DietType } from '../../src/store/types';

const DIET_META: Record<DietType, { emoji: string; label: string; color: string; desc: string }> = {
  omnivore:    { emoji: '🍖', label: 'Omnivore',   color: '#FF6B35', desc: 'All proteins welcome — meat, fish, dairy, eggs' },
  vegetarian:  { emoji: '🥚', label: 'Lacto-Ovo Vegetarian', color: '#FFD166', desc: 'Eggs & dairy for complete proteins and leucine' },
  vegan:       { emoji: '🌱', label: 'Vegan',       color: '#06D6A0', desc: 'Plant-only — reduces mTOR, deepens autophagy' },
  keto:        { emoji: '🥑', label: 'Keto',        color: '#7B61FF', desc: 'High fat, very low carb' },
};

function DietBadge({ diet }: { diet: DietType }) {
  const m = DIET_META[diet];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 }}>
      <View style={{ backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Text style={{ fontSize: 13 }}>{m.emoji}</Text>
        <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>{m.label} day</Text>
      </View>
    </View>
  );
}

const TIMING_LABELS: Record<MealTiming, string> = {
  'pre-workout': '🏋️ Pre-Workout',
  'post-workout': '💪 Post-Workout',
  'before-sleep': '🌙 Pre-Sleep',
  breakfast: '☀️ Breakfast',
  lunch: '🥗 Lunch',
  dinner: '🍽 Dinner',
  snack: '🍌 Snack',
};

const TIMING_COLORS: Record<MealTiming, string> = {
  'pre-workout': Colors.anabolic,
  'post-workout': '#FF6B35',
  'before-sleep': Colors.autophagic,
  breakfast: '#FFD166',
  lunch: '#06D6A0',
  dinner: '#118AB2',
  snack: '#EF476F',
};

export default function HomeScreen() {
  const profile = useStore(s => s.profile);
  const logs = useStore(s => s.logs);
  const streak = useStore(s => s.streak);
  const getOrCreateLog = useStore(s => s.getOrCreateLog);
  const toggleDayType = useStore(s => s.toggleDayType);
  const router = useRouter();

  const today = getTodayString();

  const todayLog = useMemo(() => getOrCreateLog(today), [today, logs]);
  const isManualOverride = todayLog.manualOverride;

  const dayType = todayLog.dayType;
  const cycleDay = useMemo(() => {
    if (!profile) return 1;
    return getCycleDay(profile.startDate, today, profile.cycleMode);
  }, [profile, today]);

  const todayDiet = useMemo(() => {
    if (!profile) return 'omnivore' as const;
    return getDayDiet(cycleDay, profile);
  }, [profile, cycleDay]);

  const protein = useMemo(() => {
    if (!profile) return { min: 100, max: 145, target: 125, floor: 100, ceiling: 145 };
    return getProteinTargetRange(profile.weightKg, dayType);
  }, [profile, dayType]);

  const carbTarget = useMemo(() => {
    if (!profile) return 200;
    return getCarbTarget(profile.weightKg, dayType, profile.dietType === 'keto');
  }, [profile, dayType]);

  const fatTarget = useMemo(() => {
    if (!profile) return 60;
    return getFatTarget(profile.weightKg, dayType, profile.dietType === 'keto');
  }, [profile, dayType]);

  const macros = useMemo(() => getDayMacros(todayLog), [todayLog]);
  const micros = useMemo(() => getDayMicros(todayLog), [todayLog]);
  const calTarget = getCalorieTarget(protein.target, carbTarget, fatTarget);

  const isAnabolic = dayType === 'anabolic';
  const dayColor = isAnabolic ? Colors.anabolic : Colors.autophagic;
  const dayBg = isAnabolic ? Colors.anabolicLight : Colors.autophagicLight;

  // Floor/ceiling status
  const belowFloor = macros.protein < protein.floor;
  const aboveCeiling = macros.protein > protein.ceiling;
  const floorCeilStatus = aboveCeiling
    ? { label: `${Math.round(macros.protein - protein.ceiling)}g above ceiling`, color: Colors.calories }
    : belowFloor
    ? { label: `${Math.round(protein.floor - macros.protein)}g to reach floor`, color: Colors.carbs }
    : { label: 'Protein on target', color: dayColor };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Day Type Banner */}
        <View style={[styles.banner, { backgroundColor: dayColor }]}>
          <View style={{ flex: 1 }}>
            <View style={styles.bannerTitleRow}>
              <Text style={styles.bannerLabel}>
                {isAnabolic ? '⚡ ANABOLIC DAY' : '🧘 AUTOPHAGIC DAY'}
              </Text>
              {isManualOverride && (
                <View style={styles.overrideBadge}>
                  <Text style={styles.overrideBadgeText}>MANUAL</Text>
                </View>
              )}
            </View>
            <Text style={styles.bannerSub}>Day {cycleDay} · {profile?.cycleMode} cycle</Text>
            <Text style={styles.bannerDesc}>
              {isAnabolic
                ? `Target: ${protein.floor}–${protein.ceiling}g protein · 3-4g leucine/meal`
                : `Target: ${protein.floor}–${protein.ceiling}g protein · Support autophagy`}
            </Text>
            <DietBadge diet={todayDiet} />
          </View>
          <View style={styles.rightCol}>
            <View style={styles.streakBox}>
              <Text style={styles.streakNum}>{streak.current}</Text>
              <Text style={styles.streakLabel}>day streak</Text>
              <Text style={styles.streakBest}>best: {streak.best}</Text>
            </View>
            {/* Toggle button */}
            <TouchableOpacity
              style={styles.toggleBtn}
              onPress={() => toggleDayType(today)}
            >
              <Text style={styles.toggleBtnText}>
                Switch to {isAnabolic ? 'Auto' : 'Ana'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Floor / Ceiling Status Bar */}
        <View style={[styles.floorCeilBar, { backgroundColor: floorCeilStatus.color + '18' }]}>
          <View style={styles.floorCeilItem}>
            <Text style={styles.floorCeilLabel}>Floor</Text>
            <Text style={[styles.floorCeilVal, { color: belowFloor ? Colors.carbs : Colors.anabolic }]}>
              {protein.floor}g {macros.protein >= protein.floor ? '✓' : ''}
            </Text>
          </View>
          <View style={[styles.floorCeilDivider, { backgroundColor: floorCeilStatus.color }]} />
          <View style={styles.floorCeilItem}>
            <Text style={styles.floorCeilLabel}>Current</Text>
            <Text style={[styles.floorCeilVal, { color: floorCeilStatus.color }]}>
              {Math.round(macros.protein)}g
            </Text>
          </View>
          <View style={[styles.floorCeilDivider, { backgroundColor: floorCeilStatus.color }]} />
          <View style={styles.floorCeilItem}>
            <Text style={styles.floorCeilLabel}>Ceiling</Text>
            <Text style={[styles.floorCeilVal, { color: aboveCeiling ? Colors.calories : Colors.textSecondary }]}>
              {protein.ceiling}g {aboveCeiling ? '!' : ''}
            </Text>
          </View>
        </View>
        <Text style={[styles.floorCeilStatus, { color: floorCeilStatus.color }]}>
          {floorCeilStatus.label}
        </Text>

        {/* Protein Ring */}
        <View style={[styles.card, styles.ringCard]}>
          <Text style={styles.cardTitle}>Protein Today</Text>
          <View style={styles.ringCenter}>
            <ProteinRing
              current={macros.protein}
              floor={protein.floor}
              ceiling={protein.ceiling}
              target={protein.target}
              color={dayColor}
              size={190}
            />
          </View>
          <Text style={styles.ringLegend}>
            ● Floor {protein.floor}g · Target {protein.target}g · Ceiling {protein.ceiling}g
          </Text>
        </View>

        {/* Macros */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Macros</Text>
          <MacroBar label="Calories" current={macros.calories} target={calTarget} unit="kcal" color={Colors.calories} />
          <MacroBar label="Protein" current={macros.protein} target={protein.target} color={dayColor} />
          <MacroBar label="Carbs" current={macros.carbs} target={carbTarget} color={Colors.carbs} />
          <MacroBar label="Fat" current={macros.fat} target={fatTarget} color={Colors.fat} />
        </View>

        {/* Today's Diet Card */}
        {(() => {
          const m = DIET_META[todayDiet];
          return (
            <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: m.color }]}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.cardTitle}>Today's Diet</Text>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: m.color }}>
                    {m.emoji} {m.label}
                  </Text>
                  <Text style={{ fontSize: 12, color: Colors.textSecondary, marginTop: 3, lineHeight: 17 }}>
                    {m.desc}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{ backgroundColor: m.color + '20', borderRadius: 8, padding: 8, borderWidth: 1, borderColor: m.color }}
                  onPress={() => router.push('/(tabs)/settings')}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: m.color }}>Edit cycle{'\n'}diet plan</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })()}

        {/* Meals */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Today's Meals</Text>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: dayColor }]}
              onPress={() => router.push('/add-meal')}
            >
              <Text style={styles.addBtnText}>+ Log Meal</Text>
            </TouchableOpacity>
          </View>

          {/* Meal timing slots on anabolic days */}
          {isAnabolic && todayLog.meals.length === 0 && (
            <View style={styles.timingHint}>
              <Text style={styles.timingHintTitle}>Strategic Meal Timing</Text>
              <Text style={styles.timingHintText}>
                🏋️ Pre-workout · 💪 Post-workout · 🌙 Pre-sleep{'\n'}
                Each should contain 3–4g leucine to trigger MPS.
              </Text>
            </View>
          )}

          {todayLog.meals.length === 0 ? (
            <Text style={styles.empty}>No meals logged yet. Tap "Log Meal" to start.</Text>
          ) : (
            todayLog.meals.map(meal => {
              const mMacros = meal.foods.reduce(
                (acc, { food, quantity }) => ({
                  protein: acc.protein + food.protein * quantity,
                  calories: acc.calories + food.calories * quantity,
                }),
                { protein: 0, calories: 0 }
              );
              const leucine = isAnabolic ? getMealLeucine(meal) : null;
              const timingColor = meal.timing ? TIMING_COLORS[meal.timing] : Colors.textSecondary;

              return (
                <View key={meal.id} style={[styles.mealRow, { borderLeftColor: meal.timing ? timingColor : dayColor }]}>
                  <View style={{ flex: 1 }}>
                    {meal.timing && (
                      <Text style={[styles.mealTiming, { color: timingColor }]}>
                        {TIMING_LABELS[meal.timing]}
                      </Text>
                    )}
                    <Text style={styles.mealName}>{meal.name}</Text>
                    <Text style={styles.mealMeta}>
                      {Math.round(mMacros.protein)}g protein · {Math.round(mMacros.calories)} kcal
                    </Text>
                    {leucine && isAnabolic && (
                      <LeucineIndicator leucine={leucine} compact />
                    )}
                  </View>
                  <Text style={styles.mealTime}>
                    {new Date(meal.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* Leucine summary on anabolic days */}
        {isAnabolic && todayLog.meals.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Leucine Summary</Text>
            {todayLog.meals.map(meal => {
              const leu = getMealLeucine(meal);
              return (
                <View key={meal.id} style={{ marginBottom: 8 }}>
                  <Text style={styles.mealNameSmall}>{meal.name}</Text>
                  <LeucineIndicator leucine={leu} />
                </View>
              );
            })}
          </View>
        )}

        {/* Micronutrients */}
        <MicroPanel micros={micros} />

        {/* Day info card */}
        <View style={[styles.card, { backgroundColor: dayBg }]}>
          <Text style={[styles.cardTitle, { color: dayColor }]}>
            {isAnabolic ? 'Anabolic Day Protocol' : 'Autophagic Day Protocol'}
          </Text>
          {isAnabolic ? (
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Protein: </Text>{protein.floor}–{protein.ceiling}g/day (1.6–2.2g/kg){'\n'}
              <Text style={styles.bold}>Leucine trigger: </Text>3–4g per meal (aim for 3+ meals){'\n'}
              <Text style={styles.bold}>Timing: </Text>Pre-workout, post-workout, and pre-sleep meals{'\n'}
              <Text style={styles.bold}>Goal: </Text>Maximize muscle protein synthesis and anabolic signaling via mTOR activation.
            </Text>
          ) : (
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Protein: </Text>{protein.floor}–{protein.ceiling}g/day (1.2–1.6g/kg){'\n'}
              <Text style={styles.bold}>Key goal: </Text>Reduce mTOR activity to activate AMPK and autophagy{'\n'}
              <Text style={styles.bold}>Avoid: </Text>Large leucine-dense meals — keep total protein moderate{'\n'}
              <Text style={styles.bold}>Focus on: </Text>Micronutrient-rich, anti-inflammatory foods.
            </Text>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFB' },
  scroll: { padding: 16, paddingBottom: 30 },
  banner: {
    borderRadius: 16, padding: 16, marginBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
  },
  bannerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  bannerLabel: { fontSize: 12, fontWeight: '800', color: '#FFFFFFCC', letterSpacing: 1.2 },
  overrideBadge: { backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 },
  overrideBadgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  bannerSub: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  bannerDesc: { fontSize: 12, color: '#FFFFFFBB', lineHeight: 17 },
  rightCol: { alignItems: 'center', gap: 8 },
  streakBox: {
    alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10, padding: 8, minWidth: 64,
  },
  streakNum: { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },
  streakLabel: { fontSize: 10, color: '#FFFFFFCC' },
  streakBest: { fontSize: 9, color: '#FFFFFFAA', marginTop: 1 },
  toggleBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 8,
    paddingVertical: 6, paddingHorizontal: 10,
  },
  toggleBtnText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  floorCeilBar: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 12,
    padding: 12, marginBottom: 4,
  },
  floorCeilItem: { flex: 1, alignItems: 'center' },
  floorCeilLabel: { fontSize: 10, color: Colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  floorCeilVal: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  floorCeilDivider: { width: 1, height: 30, opacity: 0.3 },
  floorCeilStatus: { fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 12 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
    marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  ringCard: { alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  ringCenter: { marginVertical: 6 },
  ringLegend: { fontSize: 10, color: Colors.textSecondary, marginTop: 4, textAlign: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  addBtn: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 8 },
  addBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  timingHint: {
    backgroundColor: Colors.anabolicLight, borderRadius: 10, padding: 12, marginBottom: 10,
  },
  timingHintTitle: { fontSize: 12, fontWeight: '700', color: Colors.anabolic, marginBottom: 4 },
  timingHintText: { fontSize: 12, color: Colors.text, lineHeight: 18 },
  empty: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 14 },
  mealRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    borderLeftWidth: 3, paddingLeft: 10, marginVertical: 6,
  },
  mealTiming: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  mealName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  mealMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  mealTime: { fontSize: 11, color: Colors.textSecondary, marginLeft: 8, marginTop: 2 },
  mealNameSmall: { fontSize: 12, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  infoText: { fontSize: 13, color: Colors.text, lineHeight: 20 },
  bold: { fontWeight: '700' },
});
