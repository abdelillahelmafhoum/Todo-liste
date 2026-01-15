import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../context/PreferencesContext';
import { Spacing, BorderRadius, Typography, Shadows } from '../theme/theme';

const DateStrip = ({ onDateSelect, selectedDate }) => {
  const { colors } = usePreferences();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selected, setSelected] = useState(selectedDate || new Date());

  // Generate array of dates for the current week
  const getWeekDates = () => {
    const dates = [];
    const today = new Date(currentDate);
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const handleDateSelect = (date) => {
    setSelected(date);
    if (onDateSelect) {
      onDateSelect(date);
    }
  };

  const handlePrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const isDateSelected = (date) => {
    return (
      selected.getDate() === date.getDate() &&
      selected.getMonth() === date.getMonth() &&
      selected.getFullYear() === date.getFullYear()
    );
  };

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const getDayName = (date) => {
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    return days[date.getDay()];
  };

  return (
    <View style={[styles.container, { paddingHorizontal: Spacing.lg }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePrevWeek} activeOpacity={0.6}>
          <Ionicons name="chevron-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.monthYear, { color: colors.text }]}>
          {currentDate.toLocaleDateString('fr-FR', {
            month: 'long',
            year: 'numeric',
          })}
        </Text>
        <TouchableOpacity onPress={handleNextWeek} activeOpacity={0.6}>
          <Ionicons name="chevron-forward" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.datesContainer}
      >
        {weekDates.map((date, index) => {
          const isSelected = isDateSelected(date);
          const todayFlag = isToday(date);

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dateButton,
                {
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderColor: todayFlag ? colors.primary : colors.border,
                  borderWidth: todayFlag ? 2 : 1,
                },
                Shadows.sm,
              ]}
              onPress={() => handleDateSelect(date)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dayName,
                  { color: isSelected ? '#fff' : colors.textSecondary },
                  Typography.caption2,
                ]}
              >
                {getDayName(date)}
              </Text>
              <Text
                style={[
                  styles.dayNumber,
                  { color: isSelected ? '#fff' : colors.text },
                  Typography.headline,
                ]}
              >
                {date.getDate()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  monthYear: {
    ...Typography.callout,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  datesContainer: {
    flexDirection: 'row',
  },
  dateButton: {
    width: 70,
    height: 80,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  dayName: {
    fontWeight: '500',
  },
  dayNumber: {
    fontWeight: '700',
  },
});

export default DateStrip;
