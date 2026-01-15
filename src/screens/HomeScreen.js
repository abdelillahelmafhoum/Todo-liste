import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StatusBar,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import TaskItem from '../components/TaskItem';
import ProductivityChart from '../components/ProductivityChart';
import DateStrip from '../components/DateStrip';
import QuickActionsFAB from '../components/QuickActionsFAB';
import { Spacing, BorderRadius, Typography, Shadows } from '../theme/theme';

const HomeScreen = ({ navigation }) => {
  const {
    loading,
    filter,
    setFilter,
    getFilteredTasks,
    getStats,
    deleteTask,
    toggleTaskCompletion,
    refreshTasks,
    syncStatus,
    syncNow,
  } = useTasks();

  const { canDelete, user } = useAuth();
  const { colors, isDarkMode } = usePreferences();

  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const filteredTasks = getFilteredTasks().filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  const stats = getStats();

  // Find high priority pending task for Focus Mode
  const focusTask =
    filteredTasks.find(t => !t.completed && t.priority === 'haute') ||
    filteredTasks.find(t => !t.completed && t.priority === 'moyenne') ||
    filteredTasks.find(t => !t.completed);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshTasks();
    setRefreshing(false);
  };

  const handleSync = async () => {
    setSyncing(true);
    await syncNow();
    setSyncing(false);
  };

  const handleDeleteTask = (taskId, taskTitle) => {
    if (!canDelete()) {
      Alert.alert(
        'Accès refusé',
        'Vous n\'avez pas la permission de supprimer des tâches.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Supprimer la tâche',
      `Voulez-vous vraiment supprimer "${taskTitle}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteTask(taskId),
        },
      ]
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const renderFilterChip = (filterType, label, icon) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        {
          backgroundColor: filter === filterType ? colors.primary : colors.card,
          borderColor: filter === filterType ? colors.primary : colors.border,
        },
        filter !== filterType && Shadows.sm,
      ]}
      onPress={() => setFilter(filterType)}
      activeOpacity={0.7}
    >
      <Ionicons
        name={icon}
        size={16}
        color={filter === filterType ? '#fff' : colors.textSecondary}
      />
      <Text
        style={[
          styles.filterChipText,
          { color: filter === filterType ? '#fff' : colors.text },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconCircle, { backgroundColor: `${colors.primary}10` }]}>
        <Ionicons name="documents-outline" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {filter === 'completed' ? 'Rien à voir ici !' : 'Tout est calme'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        {filter === 'completed'
          ? 'Terminez des tâches pour les voir apparaître ici.'
          : 'Ajoutez une nouvelle tâche pour commencer votre journée.'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          backgroundColor={colors.background}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <QuickActionsFAB />

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={() => (
          <>
            {/* Expanded Header */}
            <View style={styles.header}>
              <View>
                <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                  {getGreeting()},
                </Text>
                <Text style={[styles.userName, { color: colors.text }]}>
                  {user?.name || user?.email?.split('@')[0] || 'Invité'}
                </Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={[styles.iconBtn, { backgroundColor: colors.card }, Shadows.sm]}
                  onPress={() => setShowSearch(!showSearch)}
                >
                  <Ionicons name={showSearch ? "close" : "search"} size={20} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Search Bar */}
            {showSearch && (
              <View style={{ paddingHorizontal: Spacing.lg, marginBottom: Spacing.md }}>
                <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
                  <Ionicons name="search" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.searchInput, { color: colors.text }]}
                    placeholder="Rechercher une tâche..."
                    placeholderTextColor={colors.textSecondary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoFocus
                  />
                </View>
              </View>
            )}

            {/* Premium Productivity Card */}
            <TouchableOpacity onPress={() => navigation.navigate('Analytics')} activeOpacity={0.9}>
              <ProductivityChart completed={stats.completed} total={stats.total} />
            </TouchableOpacity>

            {/* Date Strip */}
            <Text style={[styles.sectionHeader, { color: colors.textSecondary, paddingHorizontal: Spacing.lg }]}>
              CALENDRIER
            </Text>
            <DateStrip />

            {/* Focus Mode Card (High Priority) */}
            {focusTask && filter !== 'completed' && (
              <View style={[styles.focusContainer, { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg }]}>
                <View style={[styles.focusCard, { backgroundColor: `${colors.primary}10`, borderColor: colors.primary }]}>
                  <View style={styles.focusHeader}>
                    <Ionicons name="flame" size={20} color={colors.primary} />
                    <Text style={[styles.focusTitle, { color: colors.primary }]}>MODE FOCUS</Text>
                  </View>
                  <Text style={[styles.focusTaskTitle, { color: colors.text }]} numberOfLines={1}>
                    {focusTask.title}
                  </Text>
                  <Text style={[styles.focusTaskSub, { color: colors.textSecondary }]} numberOfLines={2}>
                    {focusTask.description || 'Priorité haute - Complétez cette tâche maintenant !'}
                  </Text>
                </View>
              </View>
            )}

            {/* Filters */}
            <View style={styles.filtersContainer}>
              {renderFilterChip('all', 'Tous', 'layers-outline')}
              {renderFilterChip('pending', 'À faire', 'time-outline')}
              {renderFilterChip('completed', 'Fini', 'checkmark-done')}
            </View>

            {/* List Title */}
            <Text style={[styles.sectionHeader, { color: colors.textSecondary, paddingHorizontal: Spacing.lg }]}>
              {filter === 'all' ? 'TOUTES LES TÂCHES' : filter === 'pending' ? 'EN ATTENTE' : 'HISTORIQUE'}
            </Text>
          </>
        )}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onToggle={() => toggleTaskCompletion(item.id)}
            onDelete={() => handleDeleteTask(item.id, item.title)}
          />
        )}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  syncBanner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xs,
    gap: Spacing.xs,
  },
  syncBannerText: {
    ...Typography.caption2,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  greeting: {
    ...Typography.body,
  },
  userName: {
    ...Typography.title1,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#fff',
  },
  sectionHeader: {
    ...Typography.caption1,
    fontWeight: '700',
    marginBottom: Spacing.sm,
    letterSpacing: 1,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: 6,
  },
  filterChipText: {
    ...Typography.footnote,
    fontWeight: '600',
  },
  focusCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  focusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  focusTitle: {
    ...Typography.caption2,
    fontWeight: '800',
  },
  focusTaskTitle: {
    ...Typography.headline,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  focusTaskSub: {
    ...Typography.caption1,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: Spacing.xxl,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.title3,
    marginBottom: 4,
    fontWeight: 'bold',
  },
  emptySubtitle: {
    ...Typography.callout,
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
  },
});

export default HomeScreen;
