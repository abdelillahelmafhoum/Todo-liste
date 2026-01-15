import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { usePreferences } from '../context/PreferencesContext';
import { Spacing, BorderRadius, Typography, Shadows } from '../theme/theme';

const CATEGORIES = ['travail', 'perso', 'études', 'urgente', 'autre'];
const PRIORITIES = ['basse', 'moyenne', 'haute'];

const AddTaskScreen = ({ navigation }) => {
  const { addTask } = useTasks();
  const { colors, isDarkMode } = usePreferences();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('travail');
  const [priority, setPriority] = useState('moyenne');
  const [dueDate, setDueDate] = useState(new Date());
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Erreur', 'Le titre est obligatoire');
      return;
    }

    if (title.length < 3) {
      Alert.alert('Erreur', 'Le titre doit contenir au moins 3 caractères');
      return;
    }

    try {
      setLoading(true);
      await addTask({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        dueDate: dueDate.toISOString(),
      });

      setTitle('');
      setDescription('');
      setCategory('travail');
      setPriority('moyenne');
      setDueDate(new Date());

      Alert.alert(
        'Succès',
        'Tâche ajoutée avec succès !',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Accueil'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'ajouter la tâche');
    } finally {
      setLoading(false);
    }
  };


  const getPriorityColor = (p) => {
    switch (p) {
      case 'haute':
        return colors.highPriority;
      case 'moyenne':
        return colors.mediumPriority;
      case 'basse':
        return colors.lowPriority;
      default:
        return colors.textSecondary;
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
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

  const getPriorityIcon = (p) => {
    switch (p) {
      case 'haute':
        return 'arrow-up-circle';
      case 'moyenne':
        return 'remove-circle';
      case 'basse':
        return 'arrow-down-circle';
      default:
        return 'flag';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Title Input */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>
              Titre <Text style={{ color: colors.danger }}>*</Text>
            </Text>
            <View
              style={[
                styles.inputWrapper,
                { backgroundColor: colors.input, borderColor: colors.inputBorder },
              ]}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Ex: Finir le rapport"
                placeholderTextColor={colors.textTertiary}
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />
            </View>
            <Text style={[styles.charCount, { color: colors.textTertiary }]}>
              {title.length}/100
            </Text>
          </View>

          {/* Description Input */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Description</Text>
            <View
              style={[
                styles.inputWrapper,
                styles.textAreaWrapper,
                { backgroundColor: colors.input, borderColor: colors.inputBorder },
              ]}
            >
              <TextInput
                style={[styles.textArea, { color: colors.text }]}
                placeholder="Ajoutez des détails..."
                placeholderTextColor={colors.textTertiary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                maxLength={500}
                textAlignVertical="top"
              />
            </View>
            <Text style={[styles.charCount, { color: colors.textTertiary }]}>
              {description.length}/500
            </Text>
          </View>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Catégorie</Text>
            <View style={styles.chipsContainer}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        category === cat
                          ? `${getCategoryColor(cat)}15`
                          : colors.surface,
                      borderColor:
                        category === cat ? getCategoryColor(cat) : colors.border,
                    },
                    Shadows.sm,
                  ]}
                  onPress={() => setCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color:
                          category === cat
                            ? getCategoryColor(cat)
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Priority Selection */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Priorité</Text>
            <View style={styles.priorityContainer}>
              {PRIORITIES.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.priorityCard,
                    {
                      backgroundColor: colors.card,
                      borderColor:
                        priority === p ? getPriorityColor(p) : colors.border,
                      borderWidth: priority === p ? 2 : 1,
                    },
                    Shadows.sm,
                  ]}
                  onPress={() => setPriority(p)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={getPriorityIcon(p)}
                    size={24}
                    color={getPriorityColor(p)}
                  />
                  <Text
                    style={[
                      styles.priorityText,
                      { color: colors.text },
                      priority === p && { fontWeight: '600' },
                    ]}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View style={[styles.footer, { backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: colors.primary },
              Shadows.lg,
            ]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark" size={24} color="#ffffff" />
            <Text style={styles.submitButtonText}>
              {loading ? 'Ajout...' : 'Ajouter la tâche'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  label: {
    ...Typography.callout,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    height: 56,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Typography.callout,
  },
  textAreaWrapper: {
    height: 120,
    paddingVertical: Spacing.md,
  },
  textArea: {
    flex: 1,
    ...Typography.callout,
  },
  charCount: {
    ...Typography.caption2,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  chipText: {
    ...Typography.footnote,
    fontWeight: '600',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  priorityCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  priorityText: {
    ...Typography.footnote,
  },
  footer: {
    padding: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? Spacing.xl : Spacing.lg,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  submitButtonText: {
    ...Typography.headline,
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default AddTaskScreen;
