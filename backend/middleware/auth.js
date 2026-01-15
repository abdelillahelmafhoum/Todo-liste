/**
 * Authentication Middleware
 * Handles role-based access control for API routes
 */

/**
 * Middleware to check if user is authenticated
 * For this simple demo, we check if userEmail and userRole are in headers
 */
const isAuthenticated = (req, res, next) => {
  const userEmail = req.headers['x-user-email'];
  const userRole = req.headers['x-user-role'];

  if (!userEmail || !userRole) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié. Veuillez vous connecter.',
    });
  }

  // Attach user info to request object
  req.user = {
    email: userEmail,
    role: userRole,
  };

  next();
};

/**
 * Middleware to check if user is ROOT (administrator)
 * ROOT users have full permissions:
 * - Can create tasks
 * - Can edit any task
 * - Can delete any task
 */
const isRoot = (req, res, next) => {
  // First check if user is authenticated
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié.',
    });
  }

  // Check if user has ROOT role
  if (req.user.role !== 'root') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Permission administrateur requise.',
      requiredRole: 'root',
      userRole: req.user.role,
    });
  }

  next();
};

/**
 * Middleware to check if user is a NORMAL user
 * NORMAL users have limited permissions:
 * - Can view tasks
 * - Can add tasks
 * - CANNOT edit tasks
 * - CANNOT delete tasks
 */
const isUser = (req, res, next) => {
  // First check if user is authenticated
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié.',
    });
  }

  // Both ROOT and NORMAL users can access routes with isUser middleware
  // ROOT has all permissions, NORMAL has limited permissions
  next();
};

module.exports = {
  isAuthenticated,
  isRoot,
  isUser,
};
