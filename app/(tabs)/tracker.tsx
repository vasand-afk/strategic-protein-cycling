import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useStore } from '../../src/store/useStore';
import { Colors } from '../../src/theme';
import { getDayType, getTodayString } from '../../src/utils/cycling';
import { getDayMacros, getDayMicros } from '../../src/utils/nutrition';
import { MacroBar } from '../../src/components/MacroBar';
import { MicroPanel } from '../../src/components/MicroPanel';
import { getProteinTargetRange, getCarbTarget, getFatTarget } from '../../src/utils/cycling';
import { getCalorieTarget } from '../../src/utils/nutrition';

function DatePicker({ selected, onChange }: { selected: string; onChange: (d: string) => void }) {
  const days = useMemo(() => {
    const result: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      result.push(d.toISOString().split('T')[0]);
    }
    return result;
  }, []);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datePicker}>
      {days.map(day => {
        const d = new Date(day);
        const isSelected = day === selected;
        const isToday = day === getTodayString();
        return (
          <TouchableOpacity
            key={day}
            style={[styles.dayChip, isSelected && styles.dayChipActive]}
            onPress={() => onChange(day)}
          >
            <Text style={[styles.dayNum, isSelected && styles.dayNumActive]}>
              {d.getDate()}
            </Text>
            <Text style={[styles.dayName, isSelected && styles.dayNameActive]}>
              {d.toLocaleDateString('en', { weekday: 'short' })}
            </Text>
            {isToday && <View style={[styles.todayDot, isSelected && { backgroundColor: '#FFFFFF' }]} />}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export default function TrackerScreen() {
  const profile = useStore(s => s.profile);
  const logs = useStore(s => s.logs);
  const getOrCreateLog = useStore(s => s.getOrCreateLog);
  const deleteMeal = useStore(s => s.deleteMeal);
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(getTodayString());

  const dayType = useMemo(() => {
    if (!profile) return 'anabolic' as const;
    return getDayType(profile.startDate, selectedDate, profile.cycleMode);
  }, [profile, selectedDate]);

  const dayLog = useMemo(() => getOrCreateLog(selectedDate), [selectedDate, logs]);
  const macros = useMemo(() => getDayMacros(dayLog), [dayLog]);
  const micros = useMemo(() => getDayMicros(dayLog), [dayLog]);

  const protein = profile ? getProteinTargetRange(profile.weightKg, dayType) : { min: 60, max: 90, target: 75 };
  const carbTarget = profile ? getCarbTarget(profile.weightKg, dayType, profile.dietType === 'keto') : 200;
  const fatTarget = profile ? getFatTarget(profile.weightKg, dayType, profile.dietType === 'keto') : 60;
  const calTarget = getCalorieTarget(protein.target, carbTarget, fatTarget);

  const isToday = selectedDate === getTodayString();
  const dayColor = dayType === 'anabolic' ? Colors.anabolic : Colors.autophagic;

  const handleDelete = (mealId: string, mealName: string) => {
    Alert.alert('Delete Meal', `Remove "${mealName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMeal(selectedDate, mealId) },
    ]);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Text style={styles.screenTitle}>Nutrition Tracker</Text>

        {/* Date Picker */}
        <DatePicker selected={selectedDate} onChange={setSelectedDate} />

        {/* Day Info */}
        <View style={[styles.dayBanner, { borderLeftColor: dayColor }]}>
          <Text style={[styles.dayType, { color: dayColor }]}>
            {dayType === 'anabolic' ? '⚡ Anabolic Day' : '🧘 Autophagic Day'}
          </Text>
          <Text style={styles.dayDate}>
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en', {
              weekday: 'long', month: 'long', day: 'numeric',
            })}
          </Text>
        </View>

        {/* Macro Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Daily Totals</Text>
          <MacroBar label="Calories" current={macros.calories} target={calTarget} unit="kcal" color={Colors.calories} />
          <MacroBar label="Protein" current={macros.protein} target={protein.target} color={dayColor} />
          <MacroBar label="Carbs" current={macros.carbs} target={carbTarget} color={Colors.carbs} />
          <MacroBar label="Fat" current={macros.fat} target={fatTarget} color={Colors.fat} />
        </View>

        {/* Meals List */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Meals</Text>
            {isToday && (
              <TouchableOpacity
                style={[styles.logBtn, { backgroundColor: dayColor }]}
                onPress={() => router.push('/add-meal')}
              >
                <Text style={styles.logBtnText}>+ Log Meal</Text>
              </TouchableOpacity>
            )}
          </View>
          {dayLog.meals.length === 0 ? (
            <Text style={styles.emptyText}>
              {isToday ? 'No meals yet. Tap "Log Meal" to add one.' : 'No meals logged for this day.'}
            </Text>
          ) : (
            dayLog.meals.map(meal => {
              const mMacros = meal.foods.reduce(
                (acc, { food, quantity }) => ({
                  protein: acc.protein + food.protein * quantity,
                  carbs: acc.carbs + food.carbs * quantity,
                  fat: acc.fat + food.fat * quantity,
                  calories: acc.calories + food.calories * quantity,
                }),
                { protein: 0, carbs: 0, fat: 0, calories: 0 }
              );
              return (
                <View key={meal.id} style={styles.mealCard}>
                  <View style={styles.mealHeader}>
                    <Text style={styles.mealName}>{meal.name}</Text>
                    <TouchableOpacity onPress={() => handleDelete(meal.id, meal.name)}>
                      <Text style={styles.deleteBtn}>✕</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.mealMacros}>
                    <Text style={styles.macro}>{Math.round(mMacros.calories)} kcal</Text>
                    <Text style={[styles.macro, { color: dayColor }]}>{Math.round(mMacros.protein)}g P</Text>
                    <Text style={[styles.macro, { color: Colors.carbs }]}>{Math.round(mMacros.carbs)}g C</Text>
                    <Text style={[styles.macro, { color: Colors.fat }]}>{Math.round(mMacros.fat)}g F</Text>
                  </View>
                  {meal.foods.map(({ food, quantity }, idx) => (
                    <Text key={idx} style={styles.foodItem}>
                      · {food.name} — {Math.round(food.servingSize * quantity)}g
                    </Text>
                  ))}
                </View>
              );
            })
          )}
        </View>

        {/* Micronutrients */}
        <MicroPanel micros={micros} />

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFB' },
  scroll: { padding: 16, paddingBottom: 30 },
  screenTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 14 },
  datePicker: { marginBottom: 14 },
  dayChip: {
    alignItems: 'center', padding: 10, marginRight: 8,
    borderRadius: 12, backgroundColor: Colors.surface,
    borderWidth: 1.5, borderColor: Colors.border, minWidth: 52,
  },
  dayChipActive: { backgroundColor: Colors.anabolic, borderColor: Colors.anabolic },
  dayNum: { fontSize: 18, fontWeight: '700', color: Colors.text },
  dayNumActive: { color: '#FFFFFF' },
  dayName: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  dayNameActive: { color: '#FFFFFFCC' },
  todayDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: Colors.anabolic, marginTop: 3 },
  dayBanner: {
    borderLeftWidth: 4, paddingLeft: 12, marginBottom: 14, paddingVertical: 4,
  },
  dayType: { fontSize: 15, fontWeight: '700' },
  dayDate: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
    marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  logBtn: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 8 },
  logBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  emptyText: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 16 },
  mealCard: {
    borderRadius: 10, borderWidth: 1, borderColor: Colors.border,
    padding: 12, marginBottom: 8, backgroundColor: '#FAFAFA',
  },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  mealName: { fontSize: 14, fontWeight: '700', color: Colors.text },
  deleteBtn: { fontSize: 14, color: Colors.textSecondary, padding: 4 },
  mealMacros: { flexDirection: 'row', gap: 12, marginBottom: 6 },
  macro: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  foodItem: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
