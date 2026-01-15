const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { getDatabase } = require('../config/database');

// Salt rounds for bcrypt hashing (10 is recommended)
const SALT_ROUNDS = 10;

/**
 * POST /api/auth/login
 * Secure login endpoint with bcrypt password verification
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Backend: Login attempt - Email:', email);

    // Validation
    if (!email || !password) {
      console.log('❌ Backend: Missing email or password');
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis',
      });
    }

    const db = getDatabase();

    // ROOT USER LOGIN (HARDCODED - Special Case)
    if (email === 'root' && password === '123456') {
      console.log('👑 Backend: ROOT user login detected');

      let user = db.prepare('SELECT id, email, role, name FROM Users WHERE email = ?').get('root');

      // If ROOT user doesn't exist, create it
      if (!user) {
        console.log('👑 Backend: Creating ROOT user in database');
        db.prepare('INSERT INTO Users (email, role, name) VALUES (?, ?, ?)').run('root', 'root', 'Administrateur');
        user = db.prepare('SELECT id, email, role, name FROM Users WHERE email = ?').get('root');
      }

      console.log('✅ Backend: ROOT login successful');
      return res.json({
        success: true,
        message: 'Connexion réussie - Administrateur',
        user: {
          id: user.id,
          email: user.email,
          role: 'root',
          name: user.name,
        },
      });
    }

    // NORMAL USER LOGIN (SECURE DATABASE AUTHENTICATION)
    console.log('👤 Backend: Normal user login - querying database');

    const user = db.prepare('SELECT id, email, password, role, name FROM Users WHERE email = ?').get(email.toLowerCase().trim());

    // Check if user exists
    if (!user) {
      console.log('❌ Backend: User not found in database');
      return res.status(401).json({
        success: false,
        message: 'Connexion échouée',
      });
    }

    // Check if password exists in database
    if (!user.password) {
      console.log('❌ Backend: No password set for user');
      return res.status(401).json({
        success: false,
        message: 'Connexion échouée',
      });
    }

    console.log('🔑 Backend: Verifying password with bcrypt');

    // Verify password using bcrypt
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      console.log('❌ Backend: Password verification failed');
      return res.status(401).json({
        success: false,
        message: 'Connexion échouée',
      });
    }

    // Return user data on successful login
    console.log('✅ Backend: Login successful for user:', user.email);
    return res.json({
      success: true,
      message: 'Connexion réussie',
      user: {
        id: user.id,
        email: user.email,
        role: user.role || 'user',
        name: user.name,
      },
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la connexion',
      error: error.message,
    });
  }
});

/**
 * POST /api/auth/logout
 */
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Déconnexion réussie',
  });
});

/**
 * POST /api/auth/signup
 * Secure user registration with bcrypt password hashing
 */
router.post('/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    console.log('📝 Backend: Signup attempt - Email:', email);

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis',
      });
    }

    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format d\'email invalide',
      });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 6 caractères',
      });
    }

    // Prevent registration of root email
    if (email.toLowerCase().trim() === 'root') {
      return res.status(400).json({
        success: false,
        message: 'Cet email ne peut pas être utilisé',
      });
    }

    const db = getDatabase();
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = db.prepare('SELECT id FROM Users WHERE email = ?').get(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Cet email est déjà utilisé',
      });
    }

    // Hash password with bcrypt
    console.log('🔐 Backend: Hashing password');
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Extract username from email or use provided name
    const userName = name || email.split('@')[0] || 'Utilisateur';

    // Insert new user
    db.prepare('INSERT INTO Users (email, password, role, name) VALUES (?, ?, ?, ?)').run(normalizedEmail, hashedPassword, 'user', userName);

    console.log('✅ Backend: User created successfully:', normalizedEmail);

    return res.status(201).json({
      success: true,
      message: 'Compte créé avec succès! Vous pouvez maintenant vous connecter.',
    });

  } catch (error) {
    console.error('❌ Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du compte',
      error: error.message,
    });
  }
});

/**
 * PUT /api/auth/profile
 * Update user profile
 */
router.put('/profile', async (req, res) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body;
    const userEmail = req.headers['x-user-email'];

    if (!userEmail) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise',
      });
    }

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Le nom et l\'email sont requis',
      });
    }

    const db = getDatabase();

    // Get current user
    const user = db.prepare('SELECT id, email, password, role, name FROM Users WHERE email = ?').get(userEmail.toLowerCase().trim());

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    const normalizedNewEmail = email.toLowerCase().trim();

    // If email is being changed, check if new email already exists
    if (normalizedNewEmail !== userEmail.toLowerCase().trim()) {
      const existingUser = db.prepare('SELECT id FROM Users WHERE email = ?').get(normalizedNewEmail);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Cet email est déjà utilisé',
        });
      }
    }

    // If password is being changed
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Le mot de passe actuel est requis',
        });
      }

      // Verify current password
      const passwordMatch = await bcrypt.compare(currentPassword, user.password);

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: 'Mot de passe actuel incorrect',
        });
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

      // Update with new password
      db.prepare('UPDATE Users SET name = ?, email = ?, password = ?, updatedAt = datetime(\'now\') WHERE id = ?').run(name, normalizedNewEmail, hashedNewPassword, user.id);
    } else {
      // Update without changing password
      db.prepare('UPDATE Users SET name = ?, email = ?, updatedAt = datetime(\'now\') WHERE id = ?').run(name, normalizedNewEmail, user.id);
    }

    return res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      user: {
        id: user.id,
        email: normalizedNewEmail,
        role: user.role,
        name: name,
      },
    });

  } catch (error) {
    console.error('❌ Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du profil',
      error: error.message,
    });
  }
});

module.exports = router;
