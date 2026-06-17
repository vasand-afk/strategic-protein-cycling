import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Switch, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../../src/store/useStore';
import { Colors } from '../../src/theme';
import { DietType, CycleMode } from '../../src/store/types';
import { getDayType, getProteinTargetRange, getTodayString } from '../../src/utils/cycling';
import { schedulePhaseNotifications, requestNotificationPermission, cancelAllScheduledNotifications } from '../../src/utils/notifications';
import { CycleDietEditor } from '../../src/components/CycleDietEditor';


const DIETS: { key: DietType; label: string; emoji: string }[] = [
  { key: 'omnivore', label: 'Omnivore', emoji: '🍖' },
  { key: 'vegetarian', label: 'Vegetarian', emoji: '🥚' },
  { key: 'vegan', label: 'Vegan', emoji: '🌱' },
  { key: 'keto', label: 'Keto', emoji: '🥑' },
];

function TimeInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.timeRow}>
      <Text style={styles.timeLabel}>{label}</Text>
      <TextInput
        style={styles.timeInput}
        value={value}
        onChangeText={onChange}
        placeholder="HH:MM"
        placeholderTextColor={Colors.textSecondary}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const profile = useStore(s => s.profile);
  const updateProfile = useStore(s => s.updateProfile);
  const setCycleDietOverride = useStore(s => s.setCycleDietOverride);
  const [weightInput, setWeightInput] = useState(profile?.weightKg.toString() ?? '');
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');
  const [workoutTime, setWorkoutTime] = useState(profile?.workoutTime ?? '07:00');
  const [bedTime, setBedTime] = useState(profile?.bedTime ?? '21:00');

  if (!profile) return null;

  const todayType = getDayType(profile.startDate, getTodayString(), profile.cycleMode);
  const targets = getProteinTargetRange(profile.weightKg, todayType);

  const handleWeightSave = () => {
    const val = parseFloat(weightInput);
    const kg = unit === 'kg' ? val : val / 2.205;
    if (isNaN(kg) || kg <= 0) { Alert.alert('Invalid weight', 'Please enter a valid number.'); return; }
    updateProfile({ weightKg: Math.round(kg * 10) / 10 });
    Alert.alert('Saved', `Weight updated to ${Math.round(kg * 10) / 10} kg`);
  };

  const handleTimingSave = () => {
    const timeRegex = /^([0-1]\d|2[0-3]):[0-5]\d$/;
    if (!timeRegex.test(workoutTime)) { Alert.alert('Invalid time', 'Use HH:MM format, e.g. 07:30'); return; }
    if (!timeRegex.test(bedTime)) { Alert.alert('Invalid time', 'Use HH:MM format, e.g. 21:30'); return; }
    updateProfile({ workoutTime, bedTime });
    if (profile.notificationsEnabled) schedulePhaseNotifications({ ...profile, workoutTime, bedTime });
    Alert.alert('Saved', 'Notification times updated.');
  };

  const handleNotifToggle = async (val: boolean) => {
    if (val) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert('Permission denied', 'Enable notifications in your device Settings to use this feature.');
        return;
      }
      updateProfile({ notificationsEnabled: true });
      await schedulePhaseNotifications({ ...profile, notificationsEnabled: true });
      Alert.alert('Notifications on', "You'll get a morning briefing at 8am and workout reminders on anabolic days.");
    } else {
      updateProfile({ notificationsEnabled: false });
      await cancelAllScheduledNotifications();
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Cycle',
      'This restarts your day count from today. Profile settings are kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => updateProfile({ startDate: getTodayString() }) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>Settings</Text>

        {/* Profile Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Profile</Text>
          {[
            ['Weight', `${profile.weightKg} kg`],
            [`${todayType === 'anabolic' ? 'Anabolic' : 'Autophagic'} floor`, `${targets.floor}g protein`],
            [`${todayType === 'anabolic' ? 'Anabolic' : 'Autophagic'} ceiling`, `${targets.ceiling}g protein`],
            ['Cycle mode', profile.cycleMode === '5-2' ? '5 Anabolic / 2 Autophagic' : '4 Anabolic / 3 Autophagic'],
            ['Cycle started', profile.startDate],
          ].map(([label, val]) => (
            <View key={label} style={styles.statRow}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={styles.statValue}>{val}</Text>
            </View>
          ))}
        </View>

        {/* Update Weight */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Update Weight</Text>
          <View style={styles.unitRow}>
            {(['kg', 'lbs'] as const).map(u => (
              <TouchableOpacity
                key={u}
                style={[styles.unitBtn, unit === u && styles.unitBtnActive]}
                onPress={() => setUnit(u)}
              >
                <Text style={[styles.unitText, unit === u && styles.unitTextActive]}>{u}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.input}
            value={weightInput}
            onChangeText={setWeightInput}
            keyboardType="decimal-pad"
            placeholder={`Weight in ${unit}`}
            placeholderTextColor={Colors.textSecondary}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={handleWeightSave}>
            <Text style={styles.saveBtnText}>Save Weight</Text>
          </TouchableOpacity>
        </View>

        {/* Notifications */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Push Notifications</Text>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Phase briefings</Text>
              <Text style={styles.switchDesc}>
                8am daily · today's day type + protein targets{'\n'}
                Pre/post-workout reminders on anabolic days
              </Text>
            </View>
            <Switch
              value={profile.notificationsEnabled}
              onValueChange={handleNotifToggle}
              trackColor={{ true: Colors.anabolic, false: Colors.border }}
              thumbColor="#FFFFFF"
            />
          </View>

          {profile.notificationsEnabled && (
            <>
              <Text style={styles.subLabel}>Workout time (for pre/post reminders)</Text>
              <TimeInput label="Workout" value={workoutTime} onChange={setWorkoutTime} />
              <Text style={styles.subLabel}>Bedtime (for pre-sleep reminder)</Text>
              <TimeInput label="Bedtime" value={bedTime} onChange={setBedTime} />
              <TouchableOpacity style={styles.saveBtn} onPress={handleTimingSave}>
                <Text style={styles.saveBtnText}>Save Times</Text>
              </TouchableOpacity>

              <View style={styles.notifInfoBox}>
                <Text style={styles.notifInfoTitle}>Notification Schedule</Text>
                <Text style={styles.notifInfoText}>
                  🌅 8:00am — Morning phase briefing{'\n'}
                  🏋️ 30 min before workout — Pre-workout protein reminder{'\n'}
                  💪 30 min after workout — Post-workout anabolic window{'\n'}
                  🌙 30 min before bed — Pre-sleep protein check
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Per-Cycle-Slot Diet Plan */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Cycle Diet Plan</Text>
          <CycleDietEditor
            profile={profile}
            onOverride={(slot, diet) => setCycleDietOverride(slot, diet as DietType | null)}
          />
        </View>

        {/* Cycle Mode */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Cycle Mode</Text>
          <Text style={styles.hint}>Changing cycle restarts your day count from today.</Text>
          {(['5-2', '4-3'] as CycleMode[]).map(mode => (
            <TouchableOpacity
              key={mode}
              style={[styles.option, profile.cycleMode === mode && styles.optionActive]}
              onPress={() => updateProfile({ cycleMode: mode, startDate: getTodayString() })}
            >
              <Text style={[styles.optionLabel, profile.cycleMode === mode && styles.optionLabelActive]}>
                {mode === '5-2' ? '⚡ 5 Anabolic / 2 Autophagic' : '🧘 4 Anabolic / 3 Autophagic'}
              </Text>
              {profile.cycleMode === mode && <Text style={styles.check}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>

        {/* Diet */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Diet Preference</Text>
          {DIETS.map(d => (
            <TouchableOpacity
              key={d.key}
              style={[styles.option, profile.dietType === d.key && styles.optionActive]}
              onPress={() => updateProfile({ dietType: d.key })}
            >
              <Text style={styles.optionEmoji}>{d.emoji}</Text>
              <Text style={[styles.optionLabel, profile.dietType === d.key && styles.optionLabelActive]}>{d.label}</Text>
              {profile.dietType === d.key && <Text style={styles.check}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>

        {/* Protein Protocol Reference */}
        <View style={[styles.card, { backgroundColor: Colors.anabolicLight }]}>
          <Text style={[styles.sectionTitle, { color: Colors.anabolic }]}>Protein Protocol Reference</Text>
          <Text style={styles.refText}>
            <Text style={styles.bold}>⚡ Anabolic days (1.6–2.2g/kg):{'\n'}</Text>
            Floor: {Math.round(profile.weightKg * 1.6)}g · Target: {Math.round(profile.weightKg * 1.9)}g · Ceiling: {Math.round(profile.weightKg * 2.2)}g{'\n'}
            Leucine trigger: 3g per meal (optimal 4g){'\n\n'}
            <Text style={styles.bold}>🧘 Autophagic days (1.2–1.6g/kg):{'\n'}</Text>
            Floor: {Math.round(profile.weightKg * 1.2)}g · Target: {Math.round(profile.weightKg * 1.4)}g · Ceiling: {Math.round(profile.weightKg * 1.6)}g{'\n'}
            Keep meals moderate — avoid leucine spikes
          </Text>
        </View>

        {/* About */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.aboutText}>
            Strategic Protein Cycling alternates anabolic days (1.6–2.2g/kg) to maximise MPS via
            mTOR activation, with autophagic days (1.2–1.6g/kg) to reduce mTOR, activate AMPK,
            and promote cellular autophagy and longevity signaling.{'\n\n'}
            The leucine trigger (3–4g per meal) is the minimum threshold to activate muscle protein
            synthesis. Timing meals around training windows maximises anabolic response.{'\n\n'}
            This protocol is informed by protein leverage research and autophagic restriction
            science. Consult a healthcare provider before major dietary changes.
          </Text>
        </View>

        {/* Reset */}
        <View style={[styles.card, { borderWidth: 1, borderColor: '#FFCDD2' }]}>
          <Text style={styles.sectionTitle}>Reset</Text>
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetText}>Reset Cycle Start Date</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFB' },
  scroll: { padding: 16, paddingBottom: 40 },
  screenTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 16 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
    marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  statRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  statLabel: { fontSize: 13, color: Colors.textSecondary },
  statValue: { fontSize: 13, fontWeight: '600', color: Colors.text },
  unitRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  unitBtn: { paddingVertical: 7, paddingHorizontal: 18, borderRadius: 8, borderWidth: 1.5, borderColor: Colors.border },
  unitBtnActive: { borderColor: Colors.anabolic, backgroundColor: Colors.anabolicLight },
  unitText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  unitTextActive: { color: Colors.anabolic },
  input: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10,
    paddingVertical: 11, paddingHorizontal: 14, fontSize: 16, color: Colors.text, marginBottom: 10,
  },
  saveBtn: { backgroundColor: Colors.anabolic, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  switchRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  switchLabel: { fontSize: 14, fontWeight: '600', color: Colors.text },
  switchDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 3, lineHeight: 17 },
  subLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginTop: 14, marginBottom: 6 },
  timeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  timeLabel: { width: 70, fontSize: 13, color: Colors.text },
  timeInput: {
    flex: 1, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 8,
    paddingVertical: 8, paddingHorizontal: 12, fontSize: 15, color: Colors.text,
  },
  notifInfoBox: { backgroundColor: '#F0FFF8', borderRadius: 10, padding: 12, marginTop: 12 },
  notifInfoTitle: { fontSize: 12, fontWeight: '700', color: Colors.anabolic, marginBottom: 6 },
  notifInfoText: { fontSize: 12, color: Colors.text, lineHeight: 20 },
  hint: { fontSize: 12, color: Colors.textSecondary, marginBottom: 10, lineHeight: 18 },
  option: {
    flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10,
    borderWidth: 1.5, borderColor: Colors.border, marginBottom: 8,
  },
  optionActive: { borderColor: Colors.anabolic, backgroundColor: Colors.anabolicLight },
  optionEmoji: { fontSize: 18, marginRight: 10 },
  optionLabel: { flex: 1, fontSize: 14, color: Colors.text, fontWeight: '500' },
  optionLabelActive: { color: Colors.anabolic, fontWeight: '600' },
  check: { fontSize: 16, color: Colors.anabolic },
  refText: { fontSize: 13, color: Colors.text, lineHeight: 20 },
  bold: { fontWeight: '700' },
  aboutText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  resetBtn: { backgroundColor: '#FFEBEE', padding: 13, borderRadius: 10, alignItems: 'center' },
  resetText: { fontSize: 14, fontWeight: '600', color: '#D32F2F' },
});
