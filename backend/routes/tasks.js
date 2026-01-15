const express = require('express');
const router = express.Router();
const { getDatabase } = require('../config/database');
const { isAuthenticated, isRoot } = require('../middleware/auth');

/**
 * GET /api/tasks
 * Get all tasks
 */
router.get('/', isAuthenticated, async (req, res) => {
  try {
    console.log('📥 [Backend] GET /api/tasks - Request received');
    console.log('👤 [Backend] User:', req.user);

    const db = getDatabase();
    const tasks = db.prepare(`
      SELECT 
        id, 
        title, 
        description, 
        category, 
        priority, 
        completed, 
        createdBy, 
        createdAt, 
        updatedAt 
      FROM Tasks 
      ORDER BY createdAt DESC
    `).all();

    console.log(`✅ [Backend] Found ${tasks.length} tasks in database`);

    res.json({
      success: true,
      tasks: tasks,
      count: tasks.length,
    });

  } catch (error) {
    console.error('❌ [Backend] Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tâches',
      error: error.message,
    });
  }
});

/**
 * GET /api/tasks/:id
 * Get a single task by ID
 */
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;

    const db = getDatabase();
    const task = db.prepare('SELECT * FROM Tasks WHERE id = ?').get(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tâche non trouvée',
      });
    }

    res.json({
      success: true,
      task: task,
    });

  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la tâche',
      error: error.message,
    });
  }
});

/**
 * POST /api/tasks
 * Create a new task
 */
router.post('/', isAuthenticated, async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    const createdBy = req.user.email;

    // Validation
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Le titre est requis',
      });
    }

    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO Tasks (title, description, category, priority, createdBy) 
      VALUES (?, ?, ?, ?, ?)
    `).run(title, description || null, category || 'Général', priority || 'moyenne', createdBy);

    const newTask = db.prepare('SELECT * FROM Tasks WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Tâche créée avec succès',
      task: newTask,
    });

  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la tâche',
      error: error.message,
    });
  }
});

/**
 * PUT /api/tasks/:id
 * Update a task
 */
router.put('/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, priority, completed } = req.body;
    const userEmail = req.user.email;
    const userRole = req.user.role;

    const db = getDatabase();

    // Check if task exists
    const task = db.prepare('SELECT id, createdBy FROM Tasks WHERE id = ?').get(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tâche non trouvée',
      });
    }

    // Check permissions: ROOT can edit any task, NORMAL users only their own
    if (userRole !== 'root' && task.createdBy !== userEmail) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez modifier que vos propres tâches',
      });
    }

    // Update task
    db.prepare(`
      UPDATE Tasks 
      SET 
        title = ?,
        description = ?,
        category = ?,
        priority = ?,
        completed = ?,
        updatedAt = datetime('now')
      WHERE id = ?
    `).run(title, description, category, priority, completed ? 1 : 0, id);

    const updatedTask = db.prepare('SELECT * FROM Tasks WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Tâche mise à jour avec succès',
      task: updatedTask,
    });

  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la tâche',
      error: error.message,
    });
  }
});

/**
 * PATCH /api/tasks/:id/toggle
 * Toggle task completion status
 */
router.patch('/:id/toggle', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    const userRole = req.user.role;

    const db = getDatabase();

    // Check if task exists
    const task = db.prepare('SELECT id, createdBy FROM Tasks WHERE id = ?').get(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tâche non trouvée',
      });
    }

    // Check permissions
    if (userRole !== 'root' && task.createdBy !== userEmail) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez modifier que vos propres tâches',
      });
    }

    // Toggle completion
    db.prepare(`
      UPDATE Tasks 
      SET 
        completed = CASE WHEN completed = 1 THEN 0 ELSE 1 END,
        updatedAt = datetime('now')
      WHERE id = ?
    `).run(id);

    const updatedTask = db.prepare('SELECT * FROM Tasks WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Statut de la tâche mis à jour',
      task: updatedTask,
    });

  } catch (error) {
    console.error('Toggle task error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du changement de statut',
      error: error.message,
    });
  }
});

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
router.delete('/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    const userRole = req.user.role;

    const db = getDatabase();

    // Check if task exists
    const task = db.prepare('SELECT id, title, createdBy FROM Tasks WHERE id = ?').get(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tâche non trouvée',
      });
    }

    // Check permissions: ROOT can delete any task, NORMAL users only their own
    if (userRole !== 'root' && task.createdBy !== userEmail) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez supprimer que vos propres tâches',
      });
    }

    // Delete task
    db.prepare('DELETE FROM Tasks WHERE id = ?').run(id);

    res.json({
      success: true,
      message: `Tâche "${task.title}" supprimée avec succès`,
      deletedTask: task,
    });

  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la tâche',
      error: error.message,
    });
  }
});

module.exports = router;
