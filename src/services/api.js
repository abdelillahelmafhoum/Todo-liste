import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// Backend API Configuration
// ============================================
// Change this to your computer's IP address when testing on physical device
// For emulator/simulator, use localhost
// Using localhost for web, update IP for mobile device testing
const API_BASE_URL = 'http://192.168.1.51:3000/api';

// Toggle between backend API and local storage
const USE_BACKEND = true; // Backend enabled - using SQLite database

// Network timeout configuration (in milliseconds)
const REQUEST_TIMEOUT = 10000; // 10 seconds

const STORAGE_KEY = '@todo_tasks';
const USER_KEY = '@todo_user';

// ============================================
// Helper Functions
// ============================================

/**
 * Get stored user credentials
 * @returns {Promise<Object|null>}
 */
const getStoredUser = async () => {
  try {
    const userJson = await AsyncStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Error getting stored user:', error);
    return null;
  }
};

/**
 * Store user credentials
 * @param {Object} user
 */
const storeUser = async (user) => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Error storing user:', error);
  }
};

/**
 * Get auth headers for API requests
 * @returns {Promise<Object>}
 */
const getAuthHeaders = async () => {
  const user = await getStoredUser();
  if (!user) {
    return {
      'Content-Type': 'application/json',
    };
  }

  return {
    'Content-Type': 'application/json',
    'x-user-email': user.email,
    'x-user-role': user.role,
  };
};

/**
 * Fetch with timeout wrapper
 * @param {string} url
 * @param {Object} options
 * @param {number} timeout
 * @returns {Promise<Response>}
 */
const fetchWithTimeout = async (url, options = {}, timeout = REQUEST_TIMEOUT) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Network request timed out');
    }
    throw error;
  }
};

// ============================================
// Backend API Functions
// ============================================

/**
 * Login to backend API
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object>}
 */
export const loginToBackend = async (email, password) => {
  try {
    console.log('🌐 API: Sending login request to:', `${API_BASE_URL}/auth/login`);
    console.log('📧 API: Email:', email);

    const response = await fetchWithTimeout(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    console.log('📡 API: Response status:', response.status);

    const data = await response.json();
    console.log('📦 API: Response data:', data);

    if (data.success) {
      // Store user credentials for subsequent requests
      await storeUser(data.user);
      console.log('✅ API: User stored successfully');
    }

    return data;
  } catch (error) {
    console.error('❌ API: Login error:', error);
    throw new Error('Erreur de connexion au serveur');
  }
};

/**
 * Signup to backend API
 * Register a new user account
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object>}
 */
export const signupUser = async (email, password) => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Signup error:', error);
    throw new Error('Erreur de connexion au serveur');
  }
};

/**
 * Fetch tasks from backend API
 * @returns {Promise<Array>}
 */
const fetchTasksFromBackend = async () => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    return data.tasks;
  } catch (error) {
    console.error('Fetch tasks error:', error);
    throw error;
  }
};

/**
 * Create task on backend
 * @param {Object} task
 * @returns {Promise<Object>}
 */
const createTaskOnBackend = async (task) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify(task),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    return data.task;
  } catch (error) {
    console.error('Create task error:', error);
    throw error;
  }
};

/**
 * Update task on backend
 * @param {string} taskId
 * @param {Object} updates
 * @returns {Promise<Object>}
 */
const updateTaskOnBackend = async (taskId, updates) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    return data.task;
  } catch (error) {
    console.error('Update task error:', error);
    throw error;
  }
};

/**
 * Delete task from backend
 * @param {string} taskId
 * @returns {Promise<boolean>}
 */
const deleteTaskFromBackend = async (taskId) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    return true;
  } catch (error) {
    console.error('Delete task error:', error);
    throw error;
  }
};

// ============================================
// Local Storage Functions (Fallback)
// ============================================

const INITIAL_TASKS = [
  {
    id: '1',
    title: 'Réviser React Native',
    description: 'Revoir les concepts de base et les hooks',
    category: 'Travail',
    priority: 'haute',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Faire les courses',
    description: 'Acheter des légumes et fruits frais',
    category: 'Perso',
    priority: 'moyenne',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Préparer présentation PFE',
    description: 'Créer les slides pour la soutenance',
    category: 'Travail',
    priority: 'haute',
    completed: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

/**
 * Fetch tasks from local storage
 * @returns {Promise<Array>}
 */
const fetchTasksFromStorage = async () => {
  try {
    const storedTasks = await AsyncStorage.getItem(STORAGE_KEY);

    if (storedTasks) {
      return JSON.parse(storedTasks);
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TASKS));
      return INITIAL_TASKS;
    }
  } catch (error) {
    console.error('Error fetching from storage:', error);
    return INITIAL_TASKS;
  }
};

/**
 * Save tasks to local storage
 * @param {Array} tasks
 * @returns {Promise<boolean>}
 */
export const saveTasksToStorage = async (tasks) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error('Error saving to storage:', error);
    return false;
  }
};

// ============================================
// Exported API Functions
// ============================================

/**
 * Fetch all tasks
 * @returns {Promise<Array>}
 */
export const fetchTasks = async () => {
  if (USE_BACKEND) {
    try {
      return await fetchTasksFromBackend();
    } catch (error) {
      console.warn('Backend unavailable, using local storage');
      return await fetchTasksFromStorage();
    }
  }
  return await fetchTasksFromStorage();
};

/**
 * Create a new task
 * @param {Object} task
 * @returns {Promise<Object>}
 */
export const createTask = async (task) => {
  if (USE_BACKEND) {
    try {
      return await createTaskOnBackend(task);
    } catch (error) {
      console.warn('Backend unavailable, using local storage');
      const newTask = {
        id: Date.now().toString(),
        ...task,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      // Save to local storage as fallback
      const tasks = await fetchTasksFromStorage();
      tasks.push(newTask);
      await saveTasksToStorage(tasks);
      return newTask;
    }
  }

  // Local storage only
  const newTask = {
    id: Date.now().toString(),
    ...task,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  const tasks = await fetchTasksFromStorage();
  tasks.push(newTask);
  await saveTasksToStorage(tasks);
  return newTask;
};

/**
 * Update a task
 * @param {string} taskId
 * @param {Object} updates
 * @returns {Promise<Object>}
 */
export const updateTaskAPI = async (taskId, updates) => {
  if (USE_BACKEND) {
    try {
      return await updateTaskOnBackend(taskId, updates);
    } catch (error) {
      console.warn('Backend unavailable, using local storage');
      const tasks = await fetchTasksFromStorage();
      const updatedTasks = tasks.map(t =>
        t.id === taskId ? { ...t, ...updates } : t
      );
      await saveTasksToStorage(updatedTasks);
      return { id: taskId, ...updates };
    }
  }

  // Local storage only
  const tasks = await fetchTasksFromStorage();
  const updatedTasks = tasks.map(t =>
    t.id === taskId ? { ...t, ...updates } : t
  );
  await saveTasksToStorage(updatedTasks);
  return { id: taskId, ...updates };
};

/**
 * Delete a task
 * @param {string} taskId
 * @returns {Promise<boolean>}
 */
export const deleteTaskAPI = async (taskId) => {
  if (USE_BACKEND) {
    try {
      return await deleteTaskFromBackend(taskId);
    } catch (error) {
      console.warn('Backend unavailable, using local storage');
      const tasks = await fetchTasksFromStorage();
      const filteredTasks = tasks.filter(t => t.id !== taskId);
      await saveTasksToStorage(filteredTasks);
      return true;
    }
  }

  // Local storage only
  const tasks = await fetchTasksFromStorage();
  const filteredTasks = tasks.filter(t => t.id !== taskId);
  await saveTasksToStorage(filteredTasks);
  return true;
};

/**
 * Clear all data (for development)
 * @returns {Promise<boolean>}
 */
export const clearAllData = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    await AsyncStorage.removeItem(USER_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

/**
 * Update user profile
 * @param {Object} updateData - Profile data to update (name, email, password)
 * @returns {Promise<Object>}
 */
export const updateProfile = async (updateData) => {
  if (USE_BACKEND) {
    try {
      const headers = await getAuthHeaders();
      const response = await fetchWithTimeout(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (data.success && data.user) {
        // Update stored user
        await storeUser(data.user);
      }

      return data;
    } catch (error) {
      console.warn('Backend unavailable for profile update');
      // Update local storage only
      const user = await getStoredUser();
      if (user) {
        const updatedUser = {
          ...user,
          name: updateData.name || user.name,
          email: updateData.email || user.email,
        };
        await storeUser(updatedUser);
        return { success: true, user: updatedUser, message: 'Profil mis à jour localement' };
      }
      return { success: false, message: 'Utilisateur non trouvé' };
    }
  }

  // Local storage only
  const user = await getStoredUser();
  if (user) {
    const updatedUser = {
      ...user,
      name: updateData.name || user.name,
      email: updateData.email || user.email,
    };
    await storeUser(updatedUser);
    return { success: true, user: updatedUser, message: 'Profil mis à jour' };
  }
  return { success: false, message: 'Utilisateur non trouvé' };
};
