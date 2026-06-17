import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { RECIPES } from '../src/data/recipes';
import { Colors } from '../src/theme';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = RECIPES.find(r => r.id === id);

  if (!recipe) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Recipe not found.</Text>
      </View>
    );
  }

  const isAnabolic = recipe.dayTypes.includes('anabolic');
  const isAuto = recipe.dayTypes.includes('autophagic');
  const dayColor = isAnabolic && !isAuto ? Colors.anabolic : isAuto && !isAnabolic ? Colors.autophagic : Colors.anabolic;
  const dayBg = isAnabolic && !isAuto ? Colors.anabolicLight : isAuto && !isAnabolic ? Colors.autophagicLight : Colors.anabolicLight;

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

      {/* Header */}
      <View style={[styles.header, { backgroundColor: dayBg }]}>
        <Text style={styles.name}>{recipe.name}</Text>
        <View style={styles.tagRow}>
          {isAnabolic && <Text style={[styles.tag, { backgroundColor: Colors.anabolic + '22', color: Colors.anabolic }]}>⚡ Anabolic</Text>}
          {isAuto && <Text style={[styles.tag, { backgroundColor: Colors.autophagic + '22', color: Colors.autophagic }]}>🧘 Autophagic</Text>}
          <Text style={[styles.tag, { backgroundColor: '#FFF3E0', color: '#E65100' }]}>⏱ {recipe.prepTime} min</Text>
          <Text style={[styles.tag, { backgroundColor: '#F3E5F5', color: '#7B1FA2' }]}>🍽 {recipe.servings} serving{recipe.servings > 1 ? 's' : ''}</Text>
        </View>
        <View style={styles.dietTags}>
          {recipe.dietTypes.map(d => (
            <Text key={d} style={styles.dietTag}>{d}</Text>
          ))}
        </View>
      </View>

      {/* Macros */}
      <View style={styles.macroRow}>
        {[
          { label: 'Calories', val: `${recipe.calories}`, unit: 'kcal', bg: '#FFF0F3', color: Colors.calories },
          { label: 'Protein', val: `${recipe.protein}g`, unit: '', bg: Colors.anabolicLight, color: Colors.anabolic },
          { label: 'Carbs', val: `${recipe.carbs}g`, unit: '', bg: '#FFFDE7', color: '#F9A825' },
          { label: 'Fat', val: `${recipe.fat}g`, unit: '', bg: '#E8F5E9', color: Colors.fat },
        ].map(m => (
          <View key={m.label} style={[styles.macroChip, { backgroundColor: m.bg }]}>
            <Text style={[styles.macroVal, { color: m.color }]}>{m.val}</Text>
            <Text style={styles.macroLabel}>{m.label}</Text>
          </View>
        ))}
      </View>

      {/* Ingredients */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ingredients</Text>
        {recipe.ingredients.map((ing, idx) => (
          <View key={idx} style={styles.ingredientRow}>
            <View style={[styles.bullet, { backgroundColor: dayColor }]} />
            <Text style={styles.ingredientText}>{ing}</Text>
          </View>
        ))}
      </View>

      {/* Instructions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Instructions</Text>
        {recipe.instructions.map((step, idx) => (
          <View key={idx} style={styles.stepRow}>
            <View style={[styles.stepNum, { backgroundColor: dayColor }]}>
              <Text style={styles.stepNumText}>{idx + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>

      {/* Day Context */}
      <View style={[styles.contextBox, { backgroundColor: dayBg }]}>
        <Text style={[styles.contextTitle, { color: dayColor }]}>
          {isAnabolic && !isAuto ? 'Best on Anabolic Days' :
           isAuto && !isAnabolic ? 'Best on Autophagic Days' : 'Suitable for Both Day Types'}
        </Text>
        <Text style={styles.contextText}>
          {isAnabolic && !isAuto
            ? `With ${recipe.protein}g of protein per serving, this meal supports muscle protein synthesis on your high-protein days.`
            : isAuto && !isAnabolic
            ? `At only ${recipe.protein}g of protein, this meal keeps you within the autophagic range to support cellular cleanup and longevity.`
            : 'This recipe works well for either phase of your protein cycling protocol.'}
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 40 },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFoundText: { color: Colors.textSecondary, fontSize: 15 },
  header: { padding: 20, paddingTop: 24 },
  name: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  tag: { fontSize: 12, fontWeight: '600', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  dietTags: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  dietTag: { fontSize: 11, color: Colors.textSecondary, backgroundColor: '#F0F0F0', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, textTransform: 'capitalize' },
  macroRow: { flexDirection: 'row', gap: 8, padding: 16 },
  macroChip: { flex: 1, borderRadius: 10, padding: 10, alignItems: 'center' },
  macroVal: { fontSize: 16, fontWeight: '700' },
  macroLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 2 },
  section: { padding: 16, paddingTop: 0 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  ingredientRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 6, marginRight: 10, flexShrink: 0 },
  ingredientText: { fontSize: 14, color: Colors.text, flex: 1, lineHeight: 20 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  stepNum: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10, flexShrink: 0, marginTop: 1 },
  stepNumText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  stepText: { fontSize: 14, color: Colors.text, flex: 1, lineHeight: 22 },
  contextBox: { marginHorizontal: 16, borderRadius: 12, padding: 14, marginBottom: 10 },
  contextTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  contextText: { fontSize: 13, color: Colors.text, lineHeight: 20 },
});
