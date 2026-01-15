import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useNavigation } from '@react-navigation/native';
import { Spacing, BorderRadius, Typography, Shadows } from '../theme/theme';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TaskItem = ({ task, onToggle, onDelete }) => {
  const { canDelete, canEdit } = useAuth();
  const { colors } = usePreferences();
  const navigation = useNavigation();

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'haute':
        return colors.highPriority;
      case 'moyenne':
        return colors.mediumPriority;
      case 'basse':
        return colors.lowPriority;
      default:
        return colors.textTertiary;
    }
  };

  const getCategoryColor = () => {
    switch (task.category) {
      case 'travail':
        return '#3b82f6';
      case 'perso':
        return '#10b981';
      case 'études':
        return '#8b5cf6';
      case 'urgente':
        return '#ef4444';
      default:
        return colors.textSecondary;
    }
  };

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  const handleEdit = () => {
    if (canEdit()) {
      navigation.navigate('EditTask', { taskId: task.id });
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = today - date;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Aujourd\'hui';
    if (diffDays === 1) return 'Hier';
    if (diffDays < 7) return `Il y a ${diffDays}j`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderLeftColor: getPriorityColor(),
        },
        task.completed && styles.containerCompleted,
        Shadows.sm,
      ]}
      onPress={handleEdit}
      activeOpacity={0.7}
    >
      {/* Checkbox */}
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={handleToggle}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.checkbox,
            { borderColor: task.completed ? colors.success : colors.border },
            task.completed && { backgroundColor: colors.success },
          ]}
        >
          {task.completed && (
            <Ionicons name="checkmark" size={16} color="#ffffff" />
          )}
        </View>
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        {/* Title & Category */}
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.title,
              { color: colors.text },
              task.completed && styles.titleCompleted,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
        </View>

        {/* Description */}
        {task.description && (
          <Text
            style={[
              styles.description,
              { color: colors.textSecondary },
              task.completed && styles.descriptionCompleted,
            ]}
            numberOfLines={2}
          >
            {task.description}
          </Text>
        )}

        {/* Footer with Category & Date */}
        <View style={styles.footer}>
          {task.category && (
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: `${getCategoryColor()}15` },
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: getCategoryColor() },
                ]}
              >
                {task.category}
              </Text>
            </View>
          )}

          <View style={styles.footerRight}>
            <Text style={[styles.dateText, { color: colors.textTertiary }]}>
              {formatDate(task.createdAt)}
            </Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      {canDelete() && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={onDelete}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={20} color={colors.danger} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderLeftWidth: 4,
  },
  containerCompleted: {
    opacity: 0.6,
  },
  checkboxContainer: {
    marginRight: Spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    ...Typography.callout,
    fontWeight: '600',
    flex: 1,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  description: {
    ...Typography.footnote,
    marginBottom: Spacing.sm,
    lineHeight: 18,
  },
  descriptionCompleted: {
    opacity: 0.7,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  categoryText: {
    ...Typography.caption2,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dateText: {
    ...Typography.caption2,
  },
  deleteButton: {
    padding: Spacing.sm,
    marginLeft: Spacing.sm,
  },
});

export default TaskItem;
