const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');

// Protect staff routes
exports.protectStaff = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if it's a staff token
      if (decoded.type !== 'staff') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token type'
        });
      }

      // Get staff from database
      const staff = await prisma.staff.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          role: true,
          status: true
        }
      });

      if (!staff) {
        return res.status(401).json({
          success: false,
          message: 'Staff not found'
        });
      }

      // Check if staff is active
      if (staff.status !== 'active') {
        return res.status(403).json({
          success: false,
          message: 'Your account is not active'
        });
      }

      // Attach staff to request
      req.staff = staff;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }
  } catch (error) {
    console.error('Staff auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error',
      error: error.message
    });
  }
};

// Authorize staff by role
exports.authorizeStaffRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.staff.role)) {
      return res.status(403).json({
        success: false,
        message: `Role ${req.staff.role} is not authorized to access this route`
      });
    }
    next();
  };
};
