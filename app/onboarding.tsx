import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../src/store/useStore';
import { DietType, CycleMode } from '../src/store/types';
import { Colors } from '../src/theme';
import { getTodayString } from '../src/utils/cycling';

const DIETS: { key: DietType; label: string; emoji: string; desc: string }[] = [
  { key: 'omnivore', label: 'Omnivore', emoji: '🍖', desc: 'Meat, fish, dairy, eggs' },
  { key: 'vegetarian', label: 'Vegetarian', emoji: '🥚', desc: 'No meat/fish, dairy & eggs ok' },
  { key: 'vegan', label: 'Vegan', emoji: '🌱', desc: '100% plant-based' },
  { key: 'keto', label: 'Keto', emoji: '🥑', desc: 'High fat, very low carb' },
];

const CYCLES: { key: CycleMode; label: string; desc: string; emoji: string }[] = [
  { key: '5-2', label: '5 High / 2 Low', emoji: '⚡', desc: '5 anabolic days then 2 autophagic' },
  { key: '4-3', label: '4 High / 3 Low', emoji: '🧘', desc: '4 anabolic days then 3 autophagic' },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [weight, setWeight] = useState('');
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');
  const [diet, setDiet] = useState<DietType>('omnivore');
  const [cycle, setCycle] = useState<CycleMode>('5-2');
  const setProfile = useStore(s => s.setProfile);
  const router = useRouter();

  const weightKg = unit === 'kg' ? parseFloat(weight) : parseFloat(weight) / 2.205;
  const canProceed = [
    !isNaN(parseFloat(weight)) && parseFloat(weight) > 0,
    true,
    true,
  ][step];

  const handleFinish = () => {
    setProfile({
      weightKg: Math.round(weightKg * 10) / 10,
      dietType: diet,
      cycleMode: cycle,
      startDate: getTodayString(),
      onboardingComplete: true,
      notificationsEnabled: false,
      workoutTime: '07:00',
      bedTime: '21:00',
      cycleDietOverrides: {},
    });
    router.replace('/(tabs)/home');
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.headerBox}>
          <Text style={styles.appTitle}>Strategic{'\n'}Protein Cycling</Text>
          <Text style={styles.stepIndicator}>Step {step + 1} of 3</Text>
          <View style={styles.dots}>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.dot, step >= i && styles.dotActive]} />
            ))}
          </View>
        </View>

        {/* Step 0: Weight */}
        {step === 0 && (
          <View style={styles.card}>
            <Text style={styles.stepTitle}>What's your body weight?</Text>
            <Text style={styles.stepSub}>
              This determines your daily protein targets.{'\n'}
              Anabolic days: 1.6–2.2g per kg{'\n'}
              Autophagic days: 1.2–1.6g per kg
            </Text>
            <View style={styles.unitRow}>
              {(['kg', 'lbs'] as const).map(u => (
                <TouchableOpacity
                  key={u}
                  style={[styles.unitBtn, unit === u && styles.unitBtnActive]}
                  onPress={() => setUnit(u)}
                >
                  <Text style={[styles.unitBtnText, unit === u && styles.unitBtnTextActive]}>{u}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.input}
              placeholder={`Enter weight in ${unit}`}
              keyboardType="decimal-pad"
              value={weight}
              onChangeText={setWeight}
              placeholderTextColor={Colors.textSecondary}
            />
            {weight && !isNaN(parseFloat(weight)) && (
              <View style={styles.preview}>
                <Text style={styles.previewLabel}>Your protein targets:</Text>
                <Text style={styles.previewValue}>
                  Anabolic: {Math.round(weightKg * 1.6)}–{Math.round(weightKg * 2.2)}g / day
                </Text>
                <Text style={styles.previewValue}>
                  Autophagic: {Math.round(weightKg * 1.2)}–{Math.round(weightKg * 1.6)}g / day
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Step 1: Diet */}
        {step === 1 && (
          <View style={styles.card}>
            <Text style={styles.stepTitle}>Your diet preference?</Text>
            <Text style={styles.stepSub}>Recipes and food suggestions will match your choice.</Text>
            {DIETS.map(d => (
              <TouchableOpacity
                key={d.key}
                style={[styles.option, diet === d.key && styles.optionActive]}
                onPress={() => setDiet(d.key)}
              >
                <Text style={styles.optionEmoji}>{d.emoji}</Text>
                <View style={styles.optionText}>
                  <Text style={[styles.optionLabel, diet === d.key && styles.optionLabelActive]}>
                    {d.label}
                  </Text>
                  <Text style={styles.optionDesc}>{d.desc}</Text>
                </View>
                {diet === d.key && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 2: Cycle */}
        {step === 2 && (
          <View style={styles.card}>
            <Text style={styles.stepTitle}>Choose your cycle</Text>
            <Text style={styles.stepSub}>
              High days = anabolic (muscle building){'\n'}
              Low days = autophagic (cellular cleanup)
            </Text>
            {CYCLES.map(c => (
              <TouchableOpacity
                key={c.key}
                style={[styles.option, cycle === c.key && styles.optionActive]}
                onPress={() => setCycle(c.key)}
              >
                <Text style={styles.optionEmoji}>{c.emoji}</Text>
                <View style={styles.optionText}>
                  <Text style={[styles.optionLabel, cycle === c.key && styles.optionLabelActive]}>
                    {c.label}
                  </Text>
                  <Text style={styles.optionDesc}>{c.desc}</Text>
                </View>
                {cycle === c.key && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 5/2 is the default for most people. Switch to 4/3 for more recovery time
                or if you train 4 days per week.
              </Text>
            </View>
          </View>
        )}

        {/* Navigation */}
        <View style={styles.navRow}>
          {step > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextBtn, !canProceed && styles.nextBtnDisabled]}
            disabled={!canProceed}
            onPress={() => step < 2 ? setStep(s => s + 1) : handleFinish()}
          >
            <Text style={styles.nextBtnText}>
              {step < 2 ? 'Next →' : 'Start Cycling!'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFB' },
  scroll: { padding: 24, paddingTop: 60 },
  headerBox: { alignItems: 'center', marginBottom: 28 },
  appTitle: { fontSize: 30, fontWeight: '800', color: Colors.text, textAlign: 'center', lineHeight: 36 },
  stepIndicator: { fontSize: 13, color: Colors.textSecondary, marginTop: 8 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border },
  dotActive: { backgroundColor: Colors.anabolic },
  card: { backgroundColor: Colors.surface, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  stepTitle: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  stepSub: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20, marginBottom: 16 },
  unitRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  unitBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8, borderWidth: 1.5, borderColor: Colors.border },
  unitBtnActive: { borderColor: Colors.anabolic, backgroundColor: Colors.anabolicLight },
  unitBtnText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  unitBtnTextActive: { color: Colors.anabolic },
  input: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10,
    paddingVertical: 12, paddingHorizontal: 14, fontSize: 18, color: Colors.text, backgroundColor: '#FAFAFA',
  },
  preview: { marginTop: 14, backgroundColor: Colors.anabolicLight, borderRadius: 10, padding: 12 },
  previewLabel: { fontSize: 12, fontWeight: '700', color: Colors.anabolic, marginBottom: 4 },
  previewValue: { fontSize: 14, color: Colors.text, marginVertical: 2 },
  option: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: Colors.border, marginBottom: 10,
  },
  optionActive: { borderColor: Colors.anabolic, backgroundColor: Colors.anabolicLight },
  optionEmoji: { fontSize: 24, marginRight: 12 },
  optionText: { flex: 1 },
  optionLabel: { fontSize: 15, fontWeight: '600', color: Colors.text },
  optionLabelActive: { color: Colors.anabolic },
  optionDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  checkmark: { fontSize: 18, color: Colors.anabolic },
  infoBox: { backgroundColor: '#FFF9E6', borderRadius: 10, padding: 12, marginTop: 10 },
  infoText: { fontSize: 13, color: '#7A6200', lineHeight: 18 },
  navRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 },
  backBtn: { paddingVertical: 14, paddingHorizontal: 20 },
  backBtnText: { fontSize: 15, color: Colors.textSecondary, fontWeight: '600' },
  nextBtn: { flex: 1, backgroundColor: Colors.anabolic, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextBtnDisabled: { backgroundColor: Colors.border },
  nextBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
