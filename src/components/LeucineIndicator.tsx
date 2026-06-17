import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LeucineResult, LEUCINE_MIN, LEUCINE_OPTIMAL } from '../utils/leucine';
import { Colors } from '../theme';

interface Props {
  leucine: LeucineResult;
  compact?: boolean;
}

export function LeucineIndicator({ leucine, compact = false }: Props) {
  const { totalG, meetsThreshold, meetsOptimal, sourceBreakdown } = leucine;

  const color = meetsOptimal ? Colors.anabolic : meetsThreshold ? Colors.carbs : Colors.calories;
  const label = meetsOptimal ? '⚡ Optimal leucine' : meetsThreshold ? '✓ Threshold met' : '⚠ Below threshold';

  if (compact) {
    return (
      <View style={[styles.compact, { borderColor: color }]}>
        <Text style={[styles.compactVal, { color }]}>{totalG}g Leu</Text>
        <Text style={[styles.compactLabel, { color }]}>{meetsThreshold ? '✓' : '!'}</Text>
      </View>
    );
  }

  const pct = Math.min(totalG / LEUCINE_OPTIMAL, 1);

  return (
    <View style={[styles.container, { borderLeftColor: color }]}>
      <View style={styles.row}>
        <Text style={styles.title}>Leucine (anabolic trigger)</Text>
        <Text style={[styles.value, { color }]}>{totalG}g</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
        {/* threshold marker at 3g */}
        <View style={[styles.marker, { left: `${(LEUCINE_MIN / LEUCINE_OPTIMAL) * 100}%` as any }]} />
      </View>
      <View style={styles.legendRow}>
        <Text style={styles.legend}>0g</Text>
        <Text style={styles.legend}>3g trigger</Text>
        <Text style={styles.legend}>4g optimal</Text>
      </View>
      <Text style={[styles.status, { color }]}>{label}</Text>
      <Text style={styles.source}>
        Source: {sourceBreakdown === 'animal' ? 'Animal protein (~9% leucine)' :
                 sourceBreakdown === 'plant' ? 'Plant protein (~6.5% leucine)' :
                 'Mixed sources (~7.5% leucine)'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderLeftWidth: 3, paddingLeft: 10, marginTop: 8,
    backgroundColor: '#FAFAFA', borderRadius: 8, padding: 10,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontSize: 12, fontWeight: '700', color: Colors.text },
  value: { fontSize: 14, fontWeight: '800' },
  track: {
    height: 8, backgroundColor: Colors.border, borderRadius: 4, overflow: 'visible', marginBottom: 3,
  },
  fill: { height: '100%', borderRadius: 4 },
  marker: {
    position: 'absolute', top: -3, width: 2, height: 14,
    backgroundColor: Colors.textSecondary, borderRadius: 1,
  },
  legendRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  legend: { fontSize: 9, color: Colors.textSecondary },
  status: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  source: { fontSize: 10, color: Colors.textSecondary },
  compact: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, borderWidth: 1,
  },
  compactVal: { fontSize: 11, fontWeight: '700' },
  compactLabel: { fontSize: 10, fontWeight: '800' },
});
