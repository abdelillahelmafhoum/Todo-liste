import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  loadTasksWithSync, 
  addTask as addTaskService, 
  updateTask as updateTaskService, 
  deleteTask as deleteTaskService,
  toggleTaskCompletion as toggleTaskService,
  processPendingSyncQueue,
  getSyncStatus,
  forceFullSync,
} from '../services/taskService';

// Création du contexte
const TaskContext = createContext();

// Hook personnalisé pour utiliser le contexte
export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks doit être utilisé à l\'intérieur de TaskProvider');
  }
  return context;
};

// Provider pour gérer l'état global des tâches
export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'todo', 'done'
  const [syncStatus, setSyncStatus] = useState({ hasUnsynced: false });

  // Charger les tâches au démarrage
  useEffect(() => {
    loadTasks();
    
    // Process pending sync queue on mount
    processPendingSyncQueue();
    
    // Check sync status periodically
    const syncInterval = setInterval(async () => {
      const status = await getSyncStatus();
      setSyncStatus(status);
    }, 10000); // Check every 10 seconds

    return () => clearInterval(syncInterval);
  }, []);

  const loadTasks = async () => {
    try {
      console.log('🔄 [TaskContext] Loading tasks...');
      setLoading(true);
      
      // Load local tasks immediately, sync in background
      // Pass callback to reload tasks after merge
      const data = await loadTasksWithSync(async (mergedTasks) => {
        console.log('🔔 [TaskContext] Merge complete callback received with', mergedTasks.length, 'tasks');
        // Update state with merged tasks
        setTasks(mergedTasks);
        console.log('✅ [TaskContext] State updated with merged tasks');
        
        // Update sync status
        const status = await getSyncStatus();
        setSyncStatus(status);
      });
      
      console.log(`📱 [TaskContext] Initial tasks loaded: ${data.length}`);
      setTasks(data);
      
      // Update sync status
      const status = await getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('❌ [TaskContext] Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  // Ajouter une nouvelle tâche
  const addTask = async (task) => {
    try {
      // Service handles local save + background sync
      const newTask = await addTaskService(task);
      
      // Update UI immediately with local task
      setTasks(prevTasks => [...prevTasks, newTask]);
      
      // Update sync status
      const status = await getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la tâche:', error);
      throw error;
    }
  };

  // Modifier une tâche existante
  const updateTask = async (taskId, updatedData) => {
    try {
      // Service handles local update + background sync
      const updatedTask = await updateTaskService(taskId, updatedData);
      
      // Update UI immediately
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === taskId ? { ...task, ...updatedData } : task
        )
      );
      
      // Update sync status
      const status = await getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Erreur lors de la modification de la tâche:', error);
      throw error;
    }
  };

  // Supprimer une tâche
  const deleteTask = async (taskId) => {
    try {
      // Service handles local delete + background sync
      await deleteTaskService(taskId);
      
      // Update UI immediately
      setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
      
      // Update sync status
      const status = await getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Erreur lors de la suppression de la tâche:', error);
      throw error;
    }
  };

  // Marquer une tâche comme terminée/non terminée
  const toggleTaskCompletion = async (taskId) => {
    try {
      // Service handles local update + background sync
      await toggleTaskService(taskId);
      
      // Update UI immediately
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        )
      );
      
      // Update sync status
      const status = await getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Erreur lors du changement d\'état de la tâche:', error);
      throw error;
    }
  };

  // Filtrer les tâches
  const getFilteredTasks = () => {
    switch (filter) {
      case 'todo':
        return tasks.filter(task => !task.completed);
      case 'done':
        return tasks.filter(task => task.completed);
      default:
        return tasks;
    }
  };

  // Statistiques
  const getStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  };

  // Force sync with backend
  const syncNow = async () => {
    try {
      setLoading(true);
      const success = await forceFullSync();
      
      if (success) {
        // Reload tasks after sync
        await loadTasks();
      }
      
      return success;
    } catch (error) {
      console.error('Erreur lors de la synchronisation:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    tasks,
    loading,
    filter,
    setFilter,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    getFilteredTasks,
    getStats,
    refreshTasks: loadTasks,
    syncStatus,
    syncNow,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
