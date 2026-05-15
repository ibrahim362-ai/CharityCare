const prisma = require('../../config/prisma');
const bcrypt = require('bcrypt');

// Helper function to generate username from name
const generateUsername = (name) => {
  return name.toLowerCase().replace(/\s+/g, '.');
};

// Helper function to generate random password
const generatePassword = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

// @desc    Register new staff
// @route   POST /api/admin/staff
// @access  Admin only
exports.registerStaff = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      role,
      address,
      emergency_contact,
      id_number,
      bio
    } = req.body;

    // Validate required fields
    if (!name || !email || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and role are required'
      });
    }

    // Check if email already exists
    const existingStaff = await prisma.staff.findUnique({
      where: { email }
    });

    if (existingStaff) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Generate username and password
    const username = generateUsername(name);
    const password = generatePassword();
    const password_hash = await bcrypt.hash(password, 12);

    // Check if username already exists, if so, add number
    let finalUsername = username;
    let counter = 1;
    while (await prisma.staff.findUnique({ where: { username: finalUsername } })) {
      finalUsername = `${username}${counter}`;
      counter++;
    }

    // Create staff
    const staff = await prisma.staff.create({
      data: {
        name,
        email,
        phone,
        username: finalUsername,
        password_hash,
        role,
        address,
        emergency_contact,
        id_number,
        bio,
        status: 'active',
        last_password_change: new Date()
      }
    });

    // Log audit
    try {
      await prisma.audit_logs.create({
        data: {
          user_id: req.user.id,
          action: 'STAFF_REGISTERED',
          resource_type: 'staff',
          resource_id: staff.id,
          description: `Registered new staff: ${name} (${role})`,
          ip_address: req.ip || '0.0.0.0',
          user_agent: req.get('user-agent') || 'Unknown'
        }
      });
    } catch (auditError) {
      console.error('Audit log error:', auditError);
      // Continue even if audit fails
    }

    res.status(201).json({
      success: true,
      message: 'Staff registered successfully',
      data: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        username: finalUsername,
        password: password, // Send plain password only once
        role: staff.role,
        status: staff.status
      }
    });
  } catch (error) {
    console.error('Register staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register staff',
      error: error.message
    });
  }
};

// @desc    Get all staff
// @route   GET /api/admin/staff
// @access  Admin only
exports.getAllStaff = async (req, res) => {
  try {
    const { role, status, search, page = 1, limit = 10 } = req.query;

    const where = {};

    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [staff, total] = await Promise.all([
      prisma.staff.findMany({
        where,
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
          created_at: true,
          updated_at: true
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.staff.count({ where })
    ]);

    res.json({
      success: true,
      data: staff,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get all staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch staff',
      error: error.message
    });
  }
};

// @desc    Get staff by ID
// @route   GET /api/admin/staff/:id
// @access  Admin only
exports.getStaffById = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await prisma.staff.findUnique({
      where: { id },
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
        updated_at: true,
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
    console.error('Get staff by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch staff',
      error: error.message
    });
  }
};

// @desc    Update staff
// @route   PUT /api/admin/staff/:id
// @access  Admin only
exports.updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      role,
      address,
      emergency_contact,
      id_number,
      bio,
      status
    } = req.body;

    // Check if staff exists
    const existingStaff = await prisma.staff.findUnique({
      where: { id }
    });

    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: 'Staff not found'
      });
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== existingStaff.email) {
      const emailExists = await prisma.staff.findUnique({
        where: { email }
      });

      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
    }

    // Update staff
    const updatedStaff = await prisma.staff.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        role,
        address,
        emergency_contact,
        id_number,
        bio,
        status,
        updated_at: new Date()
      },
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
        updated_at: true
      }
    });

    // Log audit
    try {
      await prisma.audit_logs.create({
        data: {
          user_id: req.user.id,
          action: 'STAFF_UPDATED',
          resource_type: 'staff',
          resource_id: id,
          description: `Updated staff: ${updatedStaff.name}`,
          ip_address: req.ip || '0.0.0.0',
          user_agent: req.get('user-agent') || 'Unknown'
        }
      });
    } catch (auditError) {
      console.error('Audit log error:', auditError);
    }

    res.json({
      success: true,
      message: 'Staff updated successfully',
      data: updatedStaff
    });
  } catch (error) {
    console.error('Update staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update staff',
      error: error.message
    });
  }
};

// @desc    Delete staff
// @route   DELETE /api/admin/staff/:id
// @access  Admin only
exports.deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if staff exists
    const staff = await prisma.staff.findUnique({
      where: { id }
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff not found'
      });
    }

    // Delete staff
    await prisma.staff.delete({
      where: { id }
    });

    // Log audit
    try {
      await prisma.audit_logs.create({
        data: {
          user_id: req.user.id,
          action: 'STAFF_DELETED',
          resource_type: 'staff',
          resource_id: id,
          description: `Deleted staff: ${staff.name}`,
          ip_address: req.ip || '0.0.0.0',
          user_agent: req.get('user-agent') || 'Unknown'
        }
      });
    } catch (auditError) {
      console.error('Audit log error:', auditError);
    }

    res.json({
      success: true,
      message: 'Staff deleted successfully'
    });
  } catch (error) {
    console.error('Delete staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete staff',
      error: error.message
    });
  }
};

// @desc    Reset staff password
// @route   PUT /api/admin/staff/:id/reset-password
// @access  Admin only
exports.resetStaffPassword = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if staff exists
    const staff = await prisma.staff.findUnique({
      where: { id }
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff not found'
      });
    }

    // Generate new password
    const newPassword = generatePassword();
    const password_hash = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.staff.update({
      where: { id },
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
          user_id: req.user.id,
          action: 'STAFF_PASSWORD_RESET',
          resource_type: 'staff',
          resource_id: id,
          description: `Reset password for staff: ${staff.name}`,
          ip_address: req.ip || '0.0.0.0',
          user_agent: req.get('user-agent') || 'Unknown'
        }
      });
    } catch (auditError) {
      console.error('Audit log error:', auditError);
    }

    res.json({
      success: true,
      message: 'Password reset successfully',
      data: {
        username: staff.username,
        password: newPassword // Send plain password only once
      }
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password',
      error: error.message
    });
  }
};

// @desc    Get staff statistics
// @route   GET /api/admin/staff/stats
// @access  Admin only
exports.getStaffStats = async (req, res) => {
  try {
    const [
      totalStaff,
      activeStaff,
      caregivers,
      inventoryManagers,
      nurses,
      security
    ] = await Promise.all([
      prisma.staff.count(),
      prisma.staff.count({ where: { status: 'active' } }),
      prisma.staff.count({ where: { role: 'caregiver' } }),
      prisma.staff.count({ where: { role: 'inventory_manager' } }),
      prisma.staff.count({ where: { role: 'nurse' } }),
      prisma.staff.count({ where: { role: 'security' } })
    ]);

    res.json({
      success: true,
      data: {
        total: totalStaff,
        active: activeStaff,
        inactive: totalStaff - activeStaff,
        byRole: {
          caregiver: caregivers,
          inventory_manager: inventoryManagers,
          nurse: nurses,
          security: security
        }
      }
    });
  } catch (error) {
    console.error('Get staff stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch staff statistics',
      error: error.message
    });
  }
};
