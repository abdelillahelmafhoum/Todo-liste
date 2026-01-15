import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// Task Service - Local First + Backend Sync
// ============================================

const TASKS_STORAGE_KEY = '@todo_tasks';
const PENDING_SYNC_KEY = '@todo_pending_sync';
const API_BASE_URL = 'http://20.20.0.134:3000/api';
const SYNC_TIMEOUT = 5000; // 5 seconds

// ============================================
// Local Storage Functions (Primary Layer)
// ============================================

/**
 * Load tasks from local storage
 * This is the primary source of truth
 */
export const loadTasksLocal = async () => {
  try {
    const tasksJson = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (tasksJson) {
      return JSON.parse(tasksJson);
    }
    return [];
  } catch (error) {
    console.error('Error loading tasks from local storage:', error);
    return [];
  }
};

/**
 * Save tasks to local storage
 * Always succeeds or fails gracefully
 */
export const saveTasksLocal = async (tasks) => {
  try {
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error('Error saving tasks to local storage:', error);
    return false;
  }
};

/**
 * Get pending sync queue
 */
const getPendingSyncQueue = async () => {
  try {
    const queueJson = await AsyncStorage.getItem(PENDING_SYNC_KEY);
    return queueJson ? JSON.parse(queueJson) : [];
  } catch (error) {
    console.error('Error loading sync queue:', error);
    return [];
  }
};

/**
 * Save pending sync queue
 */
const savePendingSyncQueue = async (queue) => {
  try {
    await AsyncStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(queue));
  } catch (error) {
    console.error('Error saving sync queue:', error);
  }
};

/**
 * Add task to sync queue
 */
const addToSyncQueue = async (operation, taskData) => {
  const queue = await getPendingSyncQueue();
  queue.push({
    id: Date.now().toString(),
    operation, // 'create', 'update', 'delete'
    taskData,
    timestamp: new Date().toISOString(),
  });
  await savePendingSyncQueue(queue);
};

// ============================================
// Backend Sync Functions (Secondary Layer)
// ============================================

/**
 * Get auth headers for API requests
 */
const getAuthHeaders = async () => {
  try {
    const userJson = await AsyncStorage.getItem('@todo_user');
    const user = userJson ? JSON.parse(userJson) : null;
    
    if (user) {
      return {
        'Content-Type': 'application/json',
        'x-user-email': user.email,
        'x-user-role': user.role,
      };
    }
  } catch (error) {
    console.error('Error getting auth headers:', error);
  }
  
  return {
    'Content-Type': 'application/json',
  };
};

/**
 * Fetch with timeout
 */
const fetchWithTimeout = async (url, options = {}, timeout = SYNC_TIMEOUT) => {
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
    throw error;
  }
};

/**
 * Sync task to backend (create)
 * Non-blocking, returns immediately
 */
const syncTaskCreate = async (task) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        category: task.category,
        priority: task.priority,
      }),
    });

    const data = await response.json();
    
    if (data.success && data.task) {
      return { success: true, backendId: data.task.id };
    }
    
    return { success: false };
  } catch (error) {
    console.log('Backend sync failed (create):', error.message);
    return { success: false };
  }
};

/**
 * Sync task to backend (update)
 */
const syncTaskUpdate = async (taskId, updates) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });

    const data = await response.json();
    return { success: data.success };
  } catch (error) {
    console.log('Backend sync failed (update):', error.message);
    return { success: false };
  }
};

/**
 * Sync task to backend (delete)
 */
const syncTaskDelete = async (taskId) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();
    return { success: data.success };
  } catch (error) {
    console.log('Backend sync failed (delete):', error.message);
    return { success: false };
  }
};

/**
 * Fetch tasks from backend
 */
const fetchTasksFromBackend = async () => {
  try {
    console.log('🔍 [TaskService] Fetching tasks from backend:', API_BASE_URL);
    const headers = await getAuthHeaders();
    console.log('🔑 [TaskService] Auth headers:', headers);
    
    const response = await fetchWithTimeout(`${API_BASE_URL}/tasks`, {
      method: 'GET',
      headers,
    });

    console.log('📡 [TaskService] Backend response status:', response.status);
    const data = await response.json();
    console.log('📦 [TaskService] Backend response data:', JSON.stringify(data, null, 2));
    
    if (data.success && data.tasks) {
      console.log(`✅ [TaskService] Fetched ${data.tasks.length} tasks from backend`);
      console.log('📋 [TaskService] First task sample:', data.tasks[0]);
      return { success: true, tasks: data.tasks };
    }
    
    console.warn('⚠️ [TaskService] Backend response invalid or no tasks');
    return { success: false, tasks: [] };
  } catch (error) {
    console.log('Backend fetch failed:', error.message);
    return { success: false, tasks: [] };
  }
};

// ============================================
// Public API - Local First with Background Sync
// ============================================

/**
 * Add a new task
 * 1. Save locally immediately
 * 2. Try to sync with backend
 * 3. Mark as pendingSync if sync fails
 */
export const addTask = async (taskData) => {
  // Step 1: Create task locally
  const newTask = {
    id: Date.now().toString(),
    title: taskData.title,
    description: taskData.description || '',
    category: taskData.category || 'Général',
    priority: taskData.priority || 'moyenne',
    completed: false,
    createdAt: new Date().toISOString(),
    pendingSync: true, // Mark as pending until sync succeeds
  };

  // Step 2: Save to local storage immediately
  const existingTasks = await loadTasksLocal();
  const updatedTasks = [...existingTasks, newTask];
  await saveTasksLocal(updatedTasks);

  // Step 3: Try to sync with backend (non-blocking)
  syncTaskCreate(newTask).then(async (result) => {
    if (result.success) {
      // Sync successful, remove pendingSync flag
      const tasks = await loadTasksLocal();
      const syncedTasks = tasks.map(t => 
        t.id === newTask.id 
          ? { ...t, pendingSync: false, backendId: result.backendId }
          : t
      );
      await saveTasksLocal(syncedTasks);
      console.log('✅ Task synced to backend');
    } else {
      // Sync failed, add to queue for later retry
      await addToSyncQueue('create', newTask);
      console.log('📝 Task added to sync queue');
    }
  });

  // Return immediately with local task
  return newTask;
};

/**
 * Update a task
 * 1. Update locally immediately
 * 2. Try to sync with backend
 * 3. Mark as pendingSync if sync fails
 */
export const updateTask = async (taskId, updates) => {
  // Step 1: Update locally immediately
  const tasks = await loadTasksLocal();
  const updatedTasks = tasks.map(task => {
    if (task.id === taskId) {
      return { 
        ...task, 
        ...updates, 
        pendingSync: true,
        updatedAt: new Date().toISOString(),
      };
    }
    return task;
  });
  
  await saveTasksLocal(updatedTasks);

  // Step 2: Try to sync with backend (non-blocking)
  const task = updatedTasks.find(t => t.id === taskId);
  const backendId = task.backendId || taskId;
  
  syncTaskUpdate(backendId, updates).then(async (result) => {
    if (result.success) {
      // Sync successful, remove pendingSync flag
      const currentTasks = await loadTasksLocal();
      const syncedTasks = currentTasks.map(t => 
        t.id === taskId ? { ...t, pendingSync: false } : t
      );
      await saveTasksLocal(syncedTasks);
      console.log('✅ Task update synced to backend');
    } else {
      // Sync failed, add to queue
      await addToSyncQueue('update', { id: taskId, ...updates });
      console.log('📝 Task update added to sync queue');
    }
  });

  return updatedTasks.find(t => t.id === taskId);
};

/**
 * Delete a task
 * 1. Delete locally immediately
 * 2. Try to sync with backend
 */
export const deleteTask = async (taskId) => {
  // Step 1: Delete locally immediately
  const tasks = await loadTasksLocal();
  const task = tasks.find(t => t.id === taskId);
  const filteredTasks = tasks.filter(t => t.id !== taskId);
  
  await saveTasksLocal(filteredTasks);

  // Step 2: Try to sync with backend (non-blocking)
  if (task && !task.pendingSync) {
    const backendId = task.backendId || taskId;
    
    syncTaskDelete(backendId).then(async (result) => {
      if (result.success) {
        console.log('✅ Task deletion synced to backend');
      } else {
        // Sync failed, add to queue
        await addToSyncQueue('delete', { id: taskId });
        console.log('📝 Task deletion added to sync queue');
      }
    });
  }

  return true;
};

/**
 * Toggle task completion
 */
export const toggleTaskCompletion = async (taskId) => {
  const tasks = await loadTasksLocal();
  const task = tasks.find(t => t.id === taskId);
  
  if (task) {
    return await updateTask(taskId, { completed: !task.completed });
  }
  
  return null;
};

/**
 * Load tasks on app start
 * 1. Load from local storage immediately (fast)
 * 2. Fetch from backend in background
 * 3. Merge safely without overwriting local changes
 * @param {Function} onMergeComplete - Optional callback when merge is done
 */
export const loadTasksWithSync = async (onMergeComplete) => {
  console.log('🚀 [TaskService] loadTasksWithSync started');
  
  // Step 1: Load local tasks immediately
  const localTasks = await loadTasksLocal();
  console.log(`💾 [TaskService] Loaded ${localTasks.length} tasks from local storage`);
  if (localTasks.length > 0) {
    console.log('📋 [TaskService] First local task:', localTasks[0]);
  }

  // Step 2: Fetch from backend in background (non-blocking)
  fetchTasksFromBackend().then(async (result) => {
    console.log('🔄 [TaskService] Backend fetch completed, success:', result.success);
    
    if (result.success && result.tasks && result.tasks.length > 0) {
      console.log(`📥 [TaskService] Processing ${result.tasks.length} backend tasks`);
      
      // Step 3: Merge backend tasks with local tasks
      const currentLocal = await loadTasksLocal();
      console.log(`💾 [TaskService] Current local tasks: ${currentLocal.length}`);
      
      // Create a map of local tasks that have pending changes
      const localMap = new Map();
      currentLocal.forEach(task => {
        localMap.set(task.id, task);
      });

      // Merge: prefer local tasks with pendingSync, add new backend tasks
      const mergedTasks = [];
      const processedIds = new Set();

      // Add all local tasks first (they have priority)
      currentLocal.forEach(task => {
        mergedTasks.push(task);
        processedIds.add(task.id);
        if (task.backendId) {
          processedIds.add(task.backendId.toString());
        }
      });

      console.log(`🔍 [TaskService] Processing ${result.tasks.length} backend tasks for merge`);
      
      // Add backend tasks that don't exist locally
      let newTasksAdded = 0;
      result.tasks.forEach(backendTask => {
        const backendIdStr = backendTask.id.toString();
        console.log(`🔍 [TaskService] Checking backend task ID: ${backendIdStr}`);
        
        if (!processedIds.has(backendIdStr)) {
          const mappedTask = {
            id: backendIdStr,
            backendId: backendTask.id,
            title: backendTask.title,
            description: backendTask.description || '',
            category: backendTask.category || 'Général',
            priority: backendTask.priority || 'moyenne',
            completed: backendTask.completed || false,
            createdAt: backendTask.createdAt,
            pendingSync: false,
          };
          console.log('➕ [TaskService] Adding new backend task:', mappedTask);
          mergedTasks.push(mappedTask);
          newTasksAdded++;
        } else {
          console.log(`⏭️ [TaskService] Skipping backend task ${backendIdStr} (already exists locally)`);
        }
      });

      console.log(`📊 [TaskService] Merge summary: ${currentLocal.length} local + ${newTasksAdded} new backend = ${mergedTasks.length} total`);
      
      await saveTasksLocal(mergedTasks);
      console.log('✅ [TaskService] Tasks merged and saved to AsyncStorage');
      
      // Call callback to notify UI to reload
      if (onMergeComplete && typeof onMergeComplete === 'function') {
        console.log('🔔 [TaskService] Calling onMergeComplete callback');
        onMergeComplete(mergedTasks);
      }
    } else {
      console.log('ℹ️ [TaskService] No backend tasks to merge or fetch failed');
    }
  }).catch(error => {
    console.error('❌ [TaskService] Error in background fetch:', error);
  });

  // Return local tasks immediately (don't wait for backend)
  console.log(`↩️ [TaskService] Returning ${localTasks.length} local tasks immediately`);
  return localTasks;
};

/**
 * Process pending sync queue
 * Can be called periodically or on app resume
 */
export const processPendingSyncQueue = async () => {
  const queue = await getPendingSyncQueue();
  
  if (queue.length === 0) {
    return;
  }

  console.log(`📤 Processing ${queue.length} pending sync operations...`);
  
  const remainingQueue = [];

  for (const operation of queue) {
    let success = false;

    switch (operation.operation) {
      case 'create':
        const createResult = await syncTaskCreate(operation.taskData);
        success = createResult.success;
        break;
      case 'update':
        const updateResult = await syncTaskUpdate(operation.taskData.id, operation.taskData);
        success = updateResult.success;
        break;
      case 'delete':
        const deleteResult = await syncTaskDelete(operation.taskData.id);
        success = deleteResult.success;
        break;
    }

    if (!success) {
      remainingQueue.push(operation);
    }
  }

  await savePendingSyncQueue(remainingQueue);
  
  if (remainingQueue.length < queue.length) {
    console.log(`✅ Synced ${queue.length - remainingQueue.length} operations`);
  }
};

/**
 * Get sync status
 */
export const getSyncStatus = async () => {
  const tasks = await loadTasksLocal();
  const queue = await getPendingSyncQueue();
  
  const pendingSyncCount = tasks.filter(t => t.pendingSync).length;
  
  return {
    totalTasks: tasks.length,
    pendingSyncTasks: pendingSyncCount,
    queuedOperations: queue.length,
    hasUnsynced: pendingSyncCount > 0 || queue.length > 0,
  };
};

/**
 * Force full sync with backend
 * Use this when user explicitly requests sync
 */
export const forceFullSync = async () => {
  console.log('🔄 Starting full sync...');
  
  // Process pending queue first
  await processPendingSyncQueue();
  
  // Then fetch latest from backend
  const result = await fetchTasksFromBackend();
  
  if (result.success) {
    // Merge with local
    await loadTasksWithSync();
    console.log('✅ Full sync completed');
    return true;
  }
  
  console.log('❌ Full sync failed - backend unavailable');
  return false;
};
