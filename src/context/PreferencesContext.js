import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { getThemeColors } from '../theme/theme';

const PreferencesContext = createContext();

const PREFERENCES_STORAGE_KEY = '@todo_preferences';

export const usePreferences = () => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return context;
};

export const PreferencesProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState('light'); // 'light', 'dark', or 'system'
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [language, setLanguage] = useState('fr'); // 'fr' or 'ar'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPreferences();
    
    // Listen to system appearance changes
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (themeMode === 'system') {
        setIsDarkMode(colorScheme === 'dark');
      }
    });

    return () => subscription.remove();
  }, [themeMode]);

  const loadPreferences = async () => {
    try {
      const stored = await AsyncStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (stored) {
        const prefs = JSON.parse(stored);
        const savedMode = prefs.themeMode || 'light';
        setThemeMode(savedMode);
        setLanguage(prefs.language || 'fr');
        
        // Set initial dark mode state
        if (savedMode === 'system') {
          const systemScheme = Appearance.getColorScheme();
          setIsDarkMode(systemScheme === 'dark');
        } else {
          setIsDarkMode(savedMode === 'dark');
        }
      } else {
        // Default to system theme
        const systemScheme = Appearance.getColorScheme();
        setIsDarkMode(systemScheme === 'dark');
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async (prefs) => {
    try {
      await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  };

  const toggleTheme = async () => {
    const newMode = isDarkMode ? 'light' : 'dark';
    setThemeMode(newMode);
    setIsDarkMode(!isDarkMode);
    const prefs = { themeMode: newMode, language };
    await savePreferences(prefs);
  };

  const updateThemeMode = async (mode) => {
    setThemeMode(mode);
    
    if (mode === 'system') {
      const systemScheme = Appearance.getColorScheme();
      setIsDarkMode(systemScheme === 'dark');
    } else {
      setIsDarkMode(mode === 'dark');
    }
    
    const prefs = { themeMode: mode, language };
    await savePreferences(prefs);
  };

  const updateLanguage = async (newLanguage) => {
    setLanguage(newLanguage);
    const prefs = { themeMode, language: newLanguage };
    await savePreferences(prefs);
  };

  const colors = getThemeColors(isDarkMode ? 'dark' : 'light');

  const value = {
    themeMode,
    isDarkMode,
    colors,
    language,
    loading,
    toggleTheme,
    updateThemeMode,
    updateLanguage,
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
};
