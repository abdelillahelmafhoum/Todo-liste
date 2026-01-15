import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { usePreferences } from '../context/PreferencesContext';
import { Spacing, BorderRadius, Typography, Shadows } from '../theme/theme';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { tasks, getStats } = useTasks();
  const { colors, isDarkMode } = usePreferences();
  const stats = getStats();

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        logout();
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    } else {
      Alert.alert(
        'Déconnexion',
        'Êtes-vous sûr de vouloir vous déconnecter ?',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Déconnexion',
            style: 'destructive',
            onPress: () => {
              logout();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            },
          },
        ]
      );
    }
  };

  const getCompletionRate = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  const getInitials = () => {
    if (!user?.email) return '?';
    return user.email.charAt(0).toUpperCase();
  };

  const MenuItem = ({ icon, title, subtitle, onPress, iconColor, danger }) => (
    <TouchableOpacity
      style={[styles.menuItem, { backgroundColor: colors.card }, Shadows.sm]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuLeft}>
        <View
          style={[
            styles.menuIcon,
            {
              backgroundColor: danger
                ? `${colors.danger}15`
                : `${iconColor || colors.primary}15`,
            },
          ]}
        >
          <Ionicons
            name={icon}
            size={22}
            color={danger ? colors.danger : iconColor || colors.primary}
          />
        </View>
        <View style={styles.menuText}>
          <Text
            style={[
              styles.menuTitle,
              { color: danger ? colors.danger : colors.text },
            ]}
          >
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
    </TouchableOpacity>
  );

  const StatCard = ({ icon, value, label, color }) => (
    <View style={[styles.statCard, { backgroundColor: colors.card }, Shadows.sm]}>
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.header}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: `${colors.primary}20`, borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {getInitials()}
            </Text>
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>
            {user?.email || 'Utilisateur'}
          </Text>
          <Text style={[styles.userRole, { color: colors.textSecondary }]}>
            {user?.role === 'root' ? '👑 Administrateur' : 'Utilisateur'}
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="checkmark-done-outline"
            value={stats.completed}
            label="Terminées"
            color={colors.success}
          />
          <StatCard
            icon="time-outline"
            value={stats.pending}
            label="En cours"
            color={colors.warning}
          />
          <StatCard
            icon="trophy-outline"
            value={`${getCompletionRate()}%`}
            label="Taux"
            color={colors.primary}
          />
        </View>

        {/* Priority Alert Card */}
        {stats.pending > 0 && (
          <View
            style={[
              styles.alertCard,
              { backgroundColor: `${colors.warning}10`, borderColor: colors.warning },
            ]}
          >
            <Ionicons name="alert-circle" size={24} color={colors.warning} />
            <View style={styles.alertContent}>
              <Text style={[styles.alertTitle, { color: colors.text }]}>
                Tâches en attente
              </Text>
              <Text style={[styles.alertText, { color: colors.textSecondary }]}>
                Vous avez {stats.pending} tâche(s) à terminer
              </Text>
            </View>
          </View>
        )}

        {/* Menu Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            PARAMÈTRES
          </Text>
          <MenuItem
            icon={isDarkMode ? 'moon' : 'sunny'}
            title="Préférences"
            subtitle="Thème, notifications et plus"
            onPress={() => navigation.navigate('Preferences')}
            iconColor={colors.primary}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            SUPPORT
          </Text>
          <MenuItem
            icon="help-circle-outline"
            title="Aide et support"
            subtitle="FAQ et contact"
            onPress={() => navigation.navigate('HelpSupport')}
            iconColor="#3b82f6"
          />
          <MenuItem
            icon="notifications-outline"
            title="Notifications"
            subtitle="Gérer les notifications"
            onPress={() =>
              Alert.alert('Bientôt disponible', 'Les notifications seront ajoutées prochainement.')
            }
            iconColor="#8b5cf6"
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            COMPTE
          </Text>
          <MenuItem
            icon="log-out-outline"
            title="Déconnexion"
            onPress={handleLogout}
            danger
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textTertiary }]}>
            TaskMaster v1.0.0
          </Text>
          <Text style={[styles.footerText, { color: colors.textTertiary }]}>
            Projet de Fin d'Études - EMSI 2025
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    marginBottom: Spacing.md,
  },
  avatarText: {
    ...Typography.largeTitle,
    fontWeight: '700',
  },
  userName: {
    ...Typography.title2,
    marginBottom: Spacing.xs,
  },
  userRole: {
    ...Typography.callout,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    ...Typography.title2,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    ...Typography.caption1,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.md,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    ...Typography.callout,
    fontWeight: '600',
    marginBottom: 4,
  },
  alertText: {
    ...Typography.footnote,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.caption1,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  menuText: {
    flex: 1,
  },
  menuTitle: {
    ...Typography.callout,
    fontWeight: '500',
  },
  menuSubtitle: {
    ...Typography.footnote,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  footerText: {
    ...Typography.caption2,
    textAlign: 'center',
    marginVertical: 2,
  },
});

export default ProfileScreen;
