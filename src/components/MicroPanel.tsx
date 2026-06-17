import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Micros } from '../store/types';
import { MICRO_RDA } from '../utils/nutrition';
import { Colors } from '../theme';

interface Props {
  micros: Micros;
}

export function MicroPanel({ micros }: Props) {
  const [expanded, setExpanded] = useState(false);

  const entries = (Object.keys(MICRO_RDA) as (keyof Micros)[]).map(key => {
    const rda = MICRO_RDA[key];
    const current = micros[key] ?? 0;
    const pct = Math.min((current / rda.value) * 100, 150);
    return { key, ...rda, current, pct };
  });

  const vitamins = entries.filter(e => e.key.startsWith('vitamin'));
  const minerals = entries.filter(e => !e.key.startsWith('vitamin'));

  const renderRow = (entry: typeof entries[0]) => {
    const color = entry.pct < 50 ? Colors.calories : entry.pct < 80 ? Colors.carbs : Colors.anabolic;
    return (
      <View key={entry.key} style={styles.row}>
        <Text style={styles.name}>{entry.label}</Text>
        <View style={styles.trackWrap}>
          <View style={[styles.track]}>
            <View style={[styles.fill, { width: `${Math.min(entry.pct, 100)}%`, backgroundColor: color }]} />
          </View>
        </View>
        <Text style={[styles.val, { color }]}>
          {entry.current >= 1 ? Math.round(entry.current) : entry.current.toFixed(1)}{entry.unit}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => setExpanded(e => !e)} style={styles.header}>
        <Text style={styles.title}>Micronutrients</Text>
        <Text style={styles.toggle}>{expanded ? '▲ Hide' : '▼ Show'}</Text>
      </TouchableOpacity>
      {expanded && (
        <>
          <Text style={styles.section}>Vitamins</Text>
          {vitamins.map(renderRow)}
          <Text style={styles.section}>Minerals & Other</Text>
          {minerals.map(renderRow)}
          <Text style={styles.legend}>
            <Text style={{ color: Colors.calories }}>■</Text> &lt;50%
            <Text style={{ color: Colors.carbs }}>■</Text> 50-80%
            <Text style={{ color: Colors.anabolic }}>■</Text> ≥80% of RDA
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, marginTop: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: Colors.text },
  toggle: { fontSize: 12, color: Colors.textSecondary },
  section: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary, marginTop: 10, marginBottom: 4, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  name: { width: 88, fontSize: 11, color: Colors.text },
  trackWrap: { flex: 1, paddingHorizontal: 6 },
  track: { height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  val: { width: 52, fontSize: 10, textAlign: 'right' },
  legend: { fontSize: 10, color: Colors.textSecondary, marginTop: 10, textAlign: 'center' },
});
