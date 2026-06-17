import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { UserProfile, DietType, CycleMode } from '../store/types';
import { getDefaultDayDiet, getDayDiet } from '../utils/cycling';
import { Colors } from '../theme';

const DIET_OPTIONS: { key: DietType; label: string; emoji: string; short: string }[] = [
  { key: 'omnivore', label: 'Omnivore', emoji: '🍖', short: 'Omni' },
  { key: 'vegetarian', label: 'Lacto-Ovo Vegetarian', emoji: '🥚', short: 'Veg' },
  { key: 'vegan', label: 'Vegan', emoji: '🌱', short: 'Vegan' },
  { key: 'keto', label: 'Keto', emoji: '🥑', short: 'Keto' },
];

const DIET_COLORS: Record<DietType, string> = {
  omnivore: '#FF6B35',
  vegetarian: '#FFD166',
  vegan: '#06D6A0',
  keto: '#7B61FF',
};

const DIET_RATIONALE: Record<DietType, string> = {
  omnivore: 'Maximum protein variety. Optimal for anabolic days when leucine-rich animal proteins support peak MPS.',
  vegetarian: 'Lacto-ovo vegetarian. Eggs and dairy supply complete proteins + leucine. A lighter anabolic day supports recovery.',
  vegan: 'Plant-based only. Reduces mTOR activity and supports autophagy. Ideal for autophagic days.',
  keto: 'High fat, very low carb. Keeps insulin low and supports fat adaptation on either phase.',
};

interface Props {
  profile: UserProfile;
  onOverride: (slot: number, diet: DietType | null) => void;
}

export function CycleDietEditor({ profile, onOverride }: Props) {
  const [modalSlot, setModalSlot] = useState<number | null>(null);
  const totalDays = 7;
  const highDays = profile.cycleMode === '5-2' ? 5 : 4;

  const slots = Array.from({ length: totalDays }, (_, i) => i + 1);

  const isOverridden = (slot: number) => profile.cycleDietOverrides[slot] !== undefined;
  const dietForSlot = (slot: number) => getDayDiet(slot, profile);
  const defaultForSlot = (slot: number) => getDefaultDayDiet(slot, profile.cycleMode);
  const isAnabolicSlot = (slot: number) => slot <= highDays;

  return (
    <View>
      <Text style={styles.intro}>
        Tap any day to customise its diet. Changes apply permanently to that cycle slot.
      </Text>

      {/* Default rules explainer */}
      <View style={styles.rulesBox}>
        <Text style={styles.rulesTitle}>Default cycle diet pattern</Text>
        <View style={styles.ruleRow}>
          <Text style={[styles.ruleDot, { color: DIET_COLORS.omnivore }]}>●</Text>
          <Text style={styles.ruleText}>
            Days 1–{highDays - 1} (Anabolic): <Text style={styles.bold}>Omnivore</Text> — full protein variety for maximum MPS
          </Text>
        </View>
        <View style={styles.ruleRow}>
          <Text style={[styles.ruleDot, { color: DIET_COLORS.vegetarian }]}>●</Text>
          <Text style={styles.ruleText}>
            Day {highDays} (Last Anabolic): <Text style={styles.bold}>Lacto-Ovo Vegetarian</Text> — eggs & dairy provide leucine, lighter load before rest days
          </Text>
        </View>
        <View style={styles.ruleRow}>
          <Text style={[styles.ruleDot, { color: DIET_COLORS.vegan }]}>●</Text>
          <Text style={styles.ruleText}>
            Days {highDays + 1}–7 (Autophagic): <Text style={styles.bold}>Vegan</Text> — plant-only reduces mTOR, deepens autophagy
          </Text>
        </View>
      </View>

      {/* Day grid */}
      <View style={styles.grid}>
        {slots.map(slot => {
          const diet = dietForSlot(slot);
          const overridden = isOverridden(slot);
          const isAna = isAnabolicSlot(slot);
          const col = DIET_COLORS[diet];
          const opt = DIET_OPTIONS.find(d => d.key === diet)!;

          return (
            <TouchableOpacity
              key={slot}
              style={[styles.dayCard, { borderColor: col, backgroundColor: col + '15' }]}
              onPress={() => setModalSlot(slot)}
              activeOpacity={0.75}
            >
              <Text style={styles.dayNum}>Day {slot}</Text>
              <Text style={[styles.phaseTag, { color: isAna ? Colors.anabolic : Colors.autophagic }]}>
                {isAna ? 'Anabolic' : 'Autophagic'}
              </Text>
              <Text style={styles.dietEmoji}>{opt.emoji}</Text>
              <Text style={[styles.dietShort, { color: col }]}>{opt.short}</Text>
              {overridden && (
                <View style={styles.overrideBadge}>
                  <Text style={styles.overrideBadgeText}>custom</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Diet picker modal */}
      {modalSlot !== null && (
        <Modal transparent animationType="slide" visible onRequestClose={() => setModalSlot(null)}>
          <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setModalSlot(null)} />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Day {modalSlot} Diet</Text>
            <Text style={styles.sheetSub}>
              {isAnabolicSlot(modalSlot) ? '⚡ Anabolic day' : '🧘 Autophagic day'} · Cycle slot {modalSlot}
            </Text>

            {DIET_OPTIONS.map(opt => {
              const isDefault = defaultForSlot(modalSlot) === opt.key;
              const isCurrent = dietForSlot(modalSlot) === opt.key;
              const col = DIET_COLORS[opt.key];
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.optionRow, isCurrent && { borderColor: col, backgroundColor: col + '12' }]}
                  onPress={() => {
                    const isRevertingToDefault = isDefault && isOverridden(modalSlot);
                    onOverride(modalSlot, isDefault && !isRevertingToDefault ? null : opt.key);
                    // If they pick the default, clear the override (null = use default)
                    onOverride(modalSlot, isDefault ? null : opt.key);
                    setModalSlot(null);
                  }}
                >
                  <Text style={styles.optEmoji}>{opt.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={styles.optLabelRow}>
                      <Text style={[styles.optLabel, isCurrent && { color: col }]}>{opt.label}</Text>
                      {isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultBadgeText}>default</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.optRationale}>{DIET_RATIONALE[opt.key]}</Text>
                  </View>
                  {isCurrent && <Text style={[styles.check, { color: col }]}>✓</Text>}
                </TouchableOpacity>
              );
            })}

            {isOverridden(modalSlot) && (
              <TouchableOpacity
                style={styles.resetRow}
                onPress={() => { onOverride(modalSlot, null); setModalSlot(null); }}
              >
                <Text style={styles.resetText}>
                  ↩ Revert to default ({DIET_OPTIONS.find(d => d.key === defaultForSlot(modalSlot))?.label})
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalSlot(null)}>
              <Text style={styles.closeBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { fontSize: 13, color: Colors.textSecondary, marginBottom: 12, lineHeight: 18 },
  rulesBox: {
    backgroundColor: '#F8FAFB', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: Colors.border, marginBottom: 14,
  },
  rulesTitle: { fontSize: 12, fontWeight: '700', color: Colors.text, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  ruleRow: { flexDirection: 'row', marginBottom: 6, alignItems: 'flex-start' },
  ruleDot: { fontSize: 14, marginRight: 8, marginTop: 1 },
  ruleText: { fontSize: 12, color: Colors.text, lineHeight: 17, flex: 1 },
  bold: { fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayCard: {
    width: '30%', borderRadius: 12, borderWidth: 2,
    padding: 10, alignItems: 'center', position: 'relative',
  },
  dayNum: { fontSize: 11, fontWeight: '700', color: Colors.text },
  phaseTag: { fontSize: 9, fontWeight: '600', marginTop: 1 },
  dietEmoji: { fontSize: 22, marginTop: 4 },
  dietShort: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  overrideBadge: {
    position: 'absolute', top: 4, right: 4,
    backgroundColor: Colors.autophagic, borderRadius: 4,
    paddingHorizontal: 4, paddingVertical: 1,
  },
  overrideBadgeText: { fontSize: 8, fontWeight: '700', color: '#FFFFFF' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, paddingBottom: 36,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  sheetSub: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },
  optionRow: {
    flexDirection: 'row', alignItems: 'flex-start', padding: 12,
    borderRadius: 12, borderWidth: 1.5, borderColor: Colors.border, marginBottom: 8,
  },
  optEmoji: { fontSize: 22, marginRight: 10, marginTop: 2 },
  optLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  optLabel: { fontSize: 14, fontWeight: '600', color: Colors.text },
  defaultBadge: {
    backgroundColor: Colors.anabolicLight, borderRadius: 4,
    paddingHorizontal: 5, paddingVertical: 1,
  },
  defaultBadgeText: { fontSize: 9, fontWeight: '700', color: Colors.anabolic },
  optRationale: { fontSize: 11, color: Colors.textSecondary, lineHeight: 16 },
  check: { fontSize: 18, alignSelf: 'center', marginLeft: 6 },
  resetRow: { paddingVertical: 12, alignItems: 'center' },
  resetText: { fontSize: 13, color: Colors.autophagic, fontWeight: '600' },
  closeBtn: {
    backgroundColor: Colors.anabolic, paddingVertical: 14,
    borderRadius: 12, alignItems: 'center', marginTop: 4,
  },
  closeBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
