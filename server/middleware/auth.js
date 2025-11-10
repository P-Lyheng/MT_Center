const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Protect routes - check if user is logged in
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in session (for EJS templates)
    if (req.session && req.session.token) {
      token = req.session.token;
    }

    // If no token found
    if (!token) {
      return res.redirect('/admin/login');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from token
    req.user = await User.findById(decoded.id).select('-password');
    
    // If user not found
    if (!req.user) {
      req.session.destroy();
      return res.redirect('/admin/login');
    }
    
    // Make user available to all views
    res.locals.user = req.user;
    
    next();
  } catch (error) {
    console.error('Auth Error:', error);
    req.session.destroy();
    return res.redirect('/admin/login');
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).render('error', {
        title: 'Unauthorized',
        message: 'Please log in to access this page'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).render('error', {
        title: 'Forbidden',
        message: 'You do not have permission to access this page'
      });
    }
    
    next();
  };
};

// Optional: Check if user is logged in (doesn't redirect)
exports.isAuth = async (req, res, next) => {
  try {
    let token;

    if (req.session && req.session.token) {
      token = req.session.token;
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      res.locals.user = req.user;
    }
    
    next();
  } catch (error) {
    // If error, just continue without user
    next();
  }
};