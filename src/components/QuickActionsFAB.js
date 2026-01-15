import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../context/PreferencesContext';
import { Spacing, BorderRadius, Shadows } from '../theme/theme';
import { useNavigation } from '@react-navigation/native';

const QuickActionsFAB = () => {
  const { colors } = usePreferences();
  const navigation = useNavigation();
  const [expanded, setExpanded] = useState(false);
  const scaleAnim = new Animated.Value(0);
  const { width } = useWindowDimensions();

  const toggleExpand = () => {
    setExpanded(!expanded);
    Animated.spring(scaleAnim, {
      toValue: expanded ? 0 : 1,
      useNativeDriver: true,
    }).start();
  };

  const handleQuickAction = (action) => {
    setExpanded(false);
    scaleAnim.setValue(0);
    
    switch (action) {
      case 'add':
        navigation.navigate('Ajouter');
        break;
      case 'profile':
        navigation.navigate('Profil');
        break;
      case 'preferences':
        navigation.navigate('Preferences');
        break;
      default:
        break;
    }
  };

  const animatedStyle = {
    transform: [{ scale: scaleAnim }],
    opacity: scaleAnim,
  };

  return (
    <View style={[styles.container, { pointerEvents: expanded ? 'auto' : 'box-none' }]}>
      {/* Backdrop */}
      {expanded && (
        <TouchableOpacity
          style={[styles.backdrop, { backgroundColor: `${colors.text}20` }]}
          activeOpacity={1}
          onPress={toggleExpand}
        />
      )}

      {/* Quick Action Buttons */}
      <Animated.View style={[styles.actionButtonsContainer, animatedStyle]}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }, Shadows.md]}
          onPress={() => handleQuickAction('add')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.actionLabel}>Ajouter</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }, Shadows.md]}
          onPress={() => handleQuickAction('profile')}
          activeOpacity={0.8}
        >
          <Ionicons name="person" size={24} color="#fff" />
          <Text style={styles.actionLabel}>Profil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }, Shadows.md]}
          onPress={() => handleQuickAction('preferences')}
          activeOpacity={0.8}
        >
          <Ionicons name="settings" size={24} color="#fff" />
          <Text style={styles.actionLabel}>Param.</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Main FAB Button */}
      <TouchableOpacity
        style={[
          styles.fabButton,
          {
            backgroundColor: colors.primary,
            borderColor: colors.background,
          },
          Shadows.lg,
        ]}
        onPress={toggleExpand}
        activeOpacity={0.8}
      >
        <Animated.View
          style={{
            transform: [
              {
                rotate: scaleAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '45deg'],
                }),
              },
            ],
          }}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.lg,
    zIndex: 100,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    zIndex: 10,
  },
  actionButtonsContainer: {
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    color: '#fff',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    fontSize: 10,
    fontWeight: '600',
    right: 70,
    whiteSpace: 'nowrap',
  },
});

export default QuickActionsFAB;
