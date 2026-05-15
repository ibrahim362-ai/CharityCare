const prisma = require('../../config/prisma');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// @desc    Staff login
// @route   POST /api/staff/login
// @access  Public
exports.staffLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Find staff by username
    const staff = await prisma.staff.findUnique({
      where: { username }
    });

    if (!staff) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Check if staff is active
    if (staff.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Your account is not active. Please contact administrator.'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, staff.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: staff.id,
        username: staff.username,
        role: staff.role,
        type: 'staff'
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Generate refresh token
    const refreshToken = jwt.sign(
      {
        id: staff.id,
        type: 'staff'
      },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
    );

    // Log audit
    try {
      await prisma.audit_logs.create({
        data: {
          user_id: staff.id,
          action: 'STAFF_LOGIN',
          resource_type: 'staff',
          resource_id: staff.id,
          description: `Staff logged in: ${staff.name}`,
          ip_address: req.ip || '0.0.0.0',
          user_agent: req.get('user-agent') || 'Unknown'
        }
      });
    } catch (auditError) {
      console.error('Audit log error:', auditError);
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        staff: {
          id: staff.id,
          name: staff.name,
          email: staff.email,
          username: staff.username,
          role: staff.role,
          profile_photo: staff.profile_photo
        },
        token,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Staff login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// @desc    Get staff profile
// @route   GET /api/staff/profile
// @access  Staff only
exports.getStaffProfile = async (req, res) => {
  try {
    const staff = await prisma.staff.findUnique({
      where: { id: req.staff.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        username: true,
        role: true,
        status: true,
        id_number: true,
        address: true,
        emergency_contact: true,
        bio: true,
        profile_photo: true,
        created_at: true,
        last_password_change: true
      }
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff not found'
      });
    }

    res.json({
      success: true,
      data: staff
    });
  } catch (error) {
    console.error('Get staff profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message
    });
  }
};

// @desc    Update staff profile
// @route   PUT /api/staff/profile
// @access  Staff only
exports.updateStaffProfile = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      emergency_contact,
      bio
    } = req.body;

    // Check if email is being changed and if it's already taken
    if (email) {
      const existingStaff = await prisma.staff.findFirst({
        where: {
          email,
          NOT: { id: req.staff.id }
        }
      });

      if (existingStaff) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
    }

    // Update profile
    const updatedStaff = await prisma.staff.update({
      where: { id: req.staff.id },
      data: {
        name,
        email,
        phone,
        address,
        emergency_contact,
        bio,
        updated_at: new Date()
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        username: true,
        role: true,
        address: true,
        emergency_contact: true,
        bio: true,
        profile_photo: true,
        updated_at: true
      }
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedStaff
    });
  } catch (error) {
    console.error('Update staff profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// @desc    Change staff password
// @route   PUT /api/staff/password
// @access  Staff only
exports.changeStaffPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All password fields are required'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long'
      });
    }

    // Get staff with password
    const staff = await prisma.staff.findUnique({
      where: { id: req.staff.id }
    });

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, staff.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const password_hash = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.staff.update({
      where: { id: req.staff.id },
      data: {
        password_hash,
        last_password_change: new Date(),
        updated_at: new Date()
      }
    });

    // Log audit
    try {
      await prisma.audit_logs.create({
        data: {
          user_id: req.staff.id,
          action: 'STAFF_PASSWORD_CHANGED',
          resource_type: 'staff',
          resource_id: req.staff.id,
          description: `Staff changed password: ${staff.name}`,
          ip_address: req.ip || '0.0.0.0',
          user_agent: req.get('user-agent') || 'Unknown'
        }
      });
    } catch (auditError) {
      console.error('Audit log error:', auditError);
    }

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message
    });
  }
};

// @desc    Staff logout
// @route   POST /api/staff/logout
// @access  Staff only
exports.staffLogout = async (req, res) => {
  try {
    // Log audit
    try {
      await prisma.audit_logs.create({
        data: {
          user_id: req.staff.id,
          action: 'STAFF_LOGOUT',
          resource_type: 'staff',
          resource_id: req.staff.id,
          description: `Staff logged out`,
          ip_address: req.ip || '0.0.0.0',
          user_agent: req.get('user-agent') || 'Unknown'
        }
      });
    } catch (auditError) {
      console.error('Audit log error:', auditError);
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Staff logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed',
      error: error.message
    });
  }
};
