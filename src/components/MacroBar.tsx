import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme';

interface MacroBarProps {
  label: string;
  current: number;
  target: number;
  unit?: string;
  color: string;
}

export function MacroBar({ label, current, target, unit = 'g', color }: MacroBarProps) {
  const pct = Math.min(current / target, 1);
  const over = current > target;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: over ? Colors.calories : color }]} />
      </View>
      <Text style={[styles.value, { color: over ? Colors.calories : Colors.text }]}>
        {Math.round(current)}/{Math.round(target)}{unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 5 },
  label: { width: 64, fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  track: {
    flex: 1,
    height: 10,
    backgroundColor: Colors.border,
    borderRadius: 5,
    overflow: 'hidden',
    marginHorizontal: 10,
  },
  fill: { height: '100%', borderRadius: 5 },
  value: { width: 72, fontSize: 12, textAlign: 'right', fontWeight: '500' },
});
