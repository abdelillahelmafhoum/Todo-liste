import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CategoryBadge = ({ category }) => {
  const getCategoryConfig = () => {
    switch (category) {
      case 'Travail':
        return {
          icon: 'briefcase',
          backgroundColor: '#dbeafe',
          color: '#1e40af',
        };
      case 'Perso':
        return {
          icon: 'person',
          backgroundColor: '#fce7f3',
          color: '#be185d',
        };
      case 'Études':
        return {
          icon: 'school',
          backgroundColor: '#e0e7ff',
          color: '#4338ca',
        };
      case 'Urgente':
        return {
          icon: 'alert-circle',
          backgroundColor: '#fee2e2',
          color: '#991b1b',
        };
      case 'Autre':
      default:
        return {
          icon: 'ellipsis-horizontal',
          backgroundColor: '#f3f4f6',
          color: '#4b5563',
        };
    }
  };

  const config = getCategoryConfig();

  return (
    <View style={[styles.container, { backgroundColor: config.backgroundColor }]}>
      <Ionicons name={config.icon} size={12} color={config.color} />
      <Text style={[styles.text, { color: config.color }]}>{category}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default CategoryBadge;
