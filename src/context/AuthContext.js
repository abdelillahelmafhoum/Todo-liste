import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginToBackend } from '../services/api';

// Création du contexte d'authentification
const AuthContext = createContext();

const USER_STORAGE_KEY = '@todo_user';

// Hook personnalisé pour utiliser le contexte
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de AuthProvider');
  }
  return context;
};

// Provider pour gérer l'authentification et les rôles
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from storage on mount
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        console.log('📱 AuthContext: Loaded user from storage:', userData);
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('❌ AuthContext: Error loading user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveUser = async (userData) => {
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
      console.log('💾 AuthContext: User saved to storage');
    } catch (error) {
      console.error('❌ AuthContext: Error saving user:', error);
    }
  };

  const clearUser = async () => {
    try {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      console.log('🗑️ AuthContext: User removed from storage');
    } catch (error) {
      console.error('❌ AuthContext: Error clearing user:', error);
    }
  };

  // Fonction de connexion with backend
  const login = async (email, password) => {
    try {
      console.log('🔄 AuthContext: Calling backend login API...');
      
      // Call backend API
      const response = await loginToBackend(email, password);
      
      console.log('📦 AuthContext: Backend response:', response);
      
      if (response.success) {
        console.log('✅ AuthContext: Login successful, user:', response.user);
        setUser(response.user);
        setIsAuthenticated(true);
        await saveUser(response.user); // Save to AsyncStorage
        return { success: true, role: response.user.role, message: response.message };
      }
      
      console.warn('⚠️ AuthContext: Login failed:', response.message);
      return { success: false, role: null, message: response.message || 'Connexion échouée' };
    } catch (error) {
      console.error('❌ AuthContext: Login error:', error);
      
      // Fallback to client-side logic if backend unavailable
      console.warn('⚠️ Backend unavailable, using client-side authentication');
      
      // ROOT USER LOGIN
      if (email === 'root' && password === '123456') {
        const rootUser = {
          email: 'root',
          role: 'root',
          name: 'Administrateur',
        };
        setUser(rootUser);
        setIsAuthenticated(true);
        await saveUser(rootUser);
        return { success: true, role: 'root' };
      }
      
      // NORMAL USER LOGIN
      if (email && password) {
        const normalUser = {
          email: email,
          role: 'user',
          name: email.split('@')[0] || 'Utilisateur',
        };
        setUser(normalUser);
        setIsAuthenticated(true);
        await saveUser(normalUser);
        return { success: true, role: 'user' };
      }

      return { success: false, role: null, message: 'Erreur de connexion' };
    }
  };

  // Fonction de déconnexion
  const logout = async () => {
    try {
      console.log('👋 AuthContext: Logging out');
      setUser(null);
      setIsAuthenticated(false);
      await clearUser();
    } catch (error) {
      console.error('❌ AuthContext: Logout error:', error);
    }
  };

  // Mettre à jour le profil utilisateur
  const updateUserProfile = async (updatedUser) => {
    try {
      console.log('🔄 AuthContext: Updating user profile');
      setUser(updatedUser);
      await saveUser(updatedUser);
      console.log('✅ AuthContext: Profile updated successfully');
    } catch (error) {
      console.error('❌ AuthContext: Update profile error:', error);
      throw error;
    }
  };

  // Vérifier si l'utilisateur est ROOT
  const isRoot = () => {
    return user?.role === 'root';
  };

  // Vérifier si l'utilisateur peut éditer
  const canEdit = () => {
    return user?.role === 'root';
  };

  // Vérifier si l'utilisateur peut supprimer
  const canDelete = () => {
    return user?.role === 'root';
  };

  // Vérifier si l'utilisateur peut ajouter
  const canAdd = () => {
    // Les deux types d'utilisateurs peuvent ajouter
    return isAuthenticated;
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    updateUserProfile,
    isRoot,
    canEdit,
    canDelete,
    canAdd,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
