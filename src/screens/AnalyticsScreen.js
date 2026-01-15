import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { usePreferences } from '../context/PreferencesContext';
import { useAuth } from '../context/AuthContext';
import { Spacing, BorderRadius, Typography, Shadows } from '../theme/theme';

const AnalyticsScreen = ({ navigation }) => {
  const { tasks } = useTasks();
  const { colors, isDarkMode } = usePreferences();
  const { user } = useAuth();

  const analytics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Priority breakdown
    const byPriority = {
      haute: tasks.filter((t) => t.priority === 'haute').length,
      moyenne: tasks.filter((t) => t.priority === 'moyenne').length,
      basse: tasks.filter((t) => t.priority === 'basse').length,
    };

    // Category breakdown
    const byCategory = {};
    tasks.forEach((t) => {
      byCategory[t.category] = (byCategory[t.category] || 0) + 1;
    });

    // Overdue tasks
    const overdue = tasks.filter(
      (t) =>
        !t.completed &&
        t.dueDate &&
        new Date(t.dueDate) < new Date()
    ).length;

    // Average tasks per day (last 7 days)
    const lastWeek = tasks.filter((t) => {
      const taskDate = new Date(t.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return taskDate >= weekAgo;
    });

    return {
      total,
      completed,
      pending,
      completionRate,
      byPriority,
      byCategory,
      overdue,
      lastWeekCount: lastWeek.length,
    };
  }, [tasks]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytiques</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Main Stats */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="checkmark-circle"
            label="Complétées"
            value={analytics.completed}
            color="#10b981"
            colors={colors}
          />
          <StatCard
            icon="time-outline"
            label="En attente"
            value={analytics.pending}
            color="#f59e0b"
            colors={colors}
          />
          <StatCard
            icon="alert-circle-outline"
            label="Retard"
            value={analytics.overdue}
            color="#ef4444"
            colors={colors}
          />
          <StatCard
            icon="stats-chart"
            label="Taux"
            value={`${analytics.completionRate}%`}
            color="#6366f1"
            colors={colors}
          />
        </View>

        {/* Completion Progress */}
        <View style={[styles.card, { backgroundColor: colors.card }, Shadows.md]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Progression Générale
          </Text>
          <Text
            style={[styles.progressLabel, { color: colors.textSecondary }]}
          >
            {analytics.completed} / {analytics.total} tâches
          </Text>
          <View
            style={[
              styles.progressBar,
              { backgroundColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${analytics.completionRate}%`,
                },
              ]}
            />
          </View>
          <Text
            style={[styles.progressPercent, { color: colors.primary }]}
          >
            {analytics.completionRate}%
          </Text>
        </View>

        {/* Priority Breakdown */}
        {Object.keys(analytics.byPriority).some(
          (key) => analytics.byPriority[key] > 0
        ) && (
          <View style={[styles.card, { backgroundColor: colors.card }, Shadows.md]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Par Priorité
            </Text>
            <BreakdownItem
              label="Haute"
              count={analytics.byPriority.haute}
              color="#ef4444"
              colors={colors}
            />
            <BreakdownItem
              label="Moyenne"
              count={analytics.byPriority.moyenne}
              color="#f59e0b"
              colors={colors}
            />
            <BreakdownItem
              label="Basse"
              count={analytics.byPriority.basse}
              color="#10b981"
              colors={colors}
            />
          </View>
        )}

        {/* Category Breakdown */}
        {Object.keys(analytics.byCategory).length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card }, Shadows.md]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Par Catégorie
            </Text>
            {Object.entries(analytics.byCategory).map(([category, count]) => (
              <BreakdownItem
                key={category}
                label={category.charAt(0).toUpperCase() + category.slice(1)}
                count={count}
                color="#6366f1"
                colors={colors}
              />
            ))}
          </View>
        )}

        {/* This Week Stats */}
        <View style={[styles.card, { backgroundColor: colors.card }, Shadows.md]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Cette Semaine
          </Text>
          <View style={styles.weekStatsContainer}>
            <Ionicons name="trending-up" size={32} color={colors.primary} />
            <View style={styles.weekStatsText}>
              <Text style={[styles.weekStatsValue, { color: colors.text }]}>
                {analytics.lastWeekCount}
              </Text>
              <Text
                style={[styles.weekStatsLabel, { color: colors.textSecondary }]}
              >
                tâches créées
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const StatCard = ({ icon, label, value, color, colors }) => (
  <View
    style={[
      styles.statCard,
      { backgroundColor: colors.card, borderColor: colors.border },
      Shadows.sm,
    ]}
  >
    <View style={[styles.statIcon, { backgroundColor: `${color}15` }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
      {label}
    </Text>
  </View>
);

const BreakdownItem = ({ label, count, color, colors }) => (
  <View style={styles.breakdownItem}>
    <View style={styles.breakdownLeft}>
      <View style={[styles.colorDot, { backgroundColor: color }]} />
      <Text style={[styles.breakdownLabel, { color: colors.text }]}>
        {label}
      </Text>
    </View>
    <Text style={[styles.breakdownCount, { color: colors.textSecondary }]}>
      {count}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  headerTitle: {
    ...Typography.title1,
    color: '#fff',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    width: '48%',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    ...Typography.title3,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  statLabel: {
    ...Typography.caption1,
    fontWeight: '500',
  },
  card: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    ...Typography.headline,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  progressLabel: {
    ...Typography.footnote,
    marginBottom: Spacing.sm,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercent: {
    ...Typography.callout,
    fontWeight: '600',
    textAlign: 'right',
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  breakdownLabel: {
    ...Typography.callout,
    fontWeight: '500',
  },
  breakdownCount: {
    ...Typography.callout,
    fontWeight: '600',
  },
  weekStatsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  weekStatsText: {
    flex: 1,
  },
  weekStatsValue: {
    ...Typography.title3,
    fontWeight: '700',
  },
  weekStatsLabel: {
    ...Typography.footnote,
  },
});

export default AnalyticsScreen;
