import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../context/PreferencesContext';
import { Spacing, BorderRadius, Typography, Shadows } from '../theme/theme';

const ProductivityChart = ({ completed = 0, total = 0 }) => {
  const { colors } = usePreferences();
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <View style={[styles.card, { backgroundColor: colors.card }, Shadows.md]}>
      <View style={styles.header}>
        <Ionicons name="stats-chart" size={22} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>
          Productivité
        </Text>
      </View>

      <Text style={[styles.percentage, { color: colors.primary }]}>
        {percentage}%
      </Text>

      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {completed} / {total} tâches complétées
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  title: {
    ...Typography.headline,
    fontWeight: '700',
  },
  percentage: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.callout,
  },
});

export default ProductivityChart;
