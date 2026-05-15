const prisma = require('../../config/prisma');
const fileUploadService = require('../services/fileUploadService');

// Get all children (with pagination and filters) - Prisma version
exports.getAllChildren = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      gender,
      minAge,
      maxAge,
      search 
    } = req.query;

    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    // Build where clause
    const where = {};

    if (status) {
      where.status = status;
    }

    if (gender) {
      where.gender = gender;
    }

    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (minAge || maxAge) {
      const today = new Date();
      where.dob = {};
      
      if (maxAge) {
        const minDate = new Date(today.getFullYear() - maxAge, today.getMonth(), today.getDate());
        where.dob.gte = minDate;
      }
      
      if (minAge) {
        const maxDate = new Date(today.getFullYear() - minAge, today.getMonth(), today.getDate());
        where.dob.lte = maxDate;
      }
    }

    // Get total count
    const totalItems = await prisma.children.count({ where });

    // Get children with creator info
    const children = await prisma.children.findMany({
      where,
      skip,
      take,
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Calculate age for each child
    const childrenWithAge = children.map(child => ({
      ...child,
      age: Math.floor((new Date() - new Date(child.dob)) / (365.25 * 24 * 60 * 60 * 1000)),
      created_by_name: child.users?.name,
    }));

    res.json({
      success: true,
      data: {
        children: childrenWithAge,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: take,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get single child - Prisma version
exports.getChildById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const child = await prisma.children.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        donations: {
          select: {
            id: true,
            amount: true,
            currency: true,
            created_at: true,
          },
          orderBy: {
            created_at: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found',
      });
    }

    // Calculate age
    const age = Math.floor((new Date() - new Date(child.dob)) / (365.25 * 24 * 60 * 60 * 1000));

    res.json({
      success: true,
      data: {
        child: {
          ...child,
          age,
          created_by_name: child.users?.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Create new child - Prisma version
exports.createChild = async (req, res, next) => {
  try {
    const {
      name,
      dob,
      gender,
      health_status,
      education_status,
      background_story,
      special_needs,
    } = req.body;

    const createdBy = req.user.id;

    // Handle file upload if present
    let profilePhoto = null;
    if (req.file) {
      profilePhoto = await fileUploadService.uploadFile(req.file);
    }

    const child = await prisma.children.create({
      data: {
        name,
        dob: new Date(dob),
        gender,
        health_status,
        education_status,
        background_story,
        special_needs,
        profile_photo: profilePhoto,
        created_by: createdBy,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Child profile created successfully',
      data: { child },
    });
  } catch (error) {
    next(error);
  }
};

// Update child - Prisma version
exports.updateChild = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if child exists
    const existingChild = await prisma.children.findUnique({
      where: { id },
    });

    if (!existingChild) {
      return res.status(404).json({
        success: false,
        message: 'Child not found',
      });
    }

    // Handle file upload if present
    if (req.file) {
      updates.profile_photo = await fileUploadService.uploadFile(req.file);
    }

    // Convert dob to Date if present
    if (updates.dob) {
      updates.dob = new Date(updates.dob);
    }

    const child = await prisma.children.update({
      where: { id },
      data: {
        ...updates,
        updated_at: new Date(),
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: 'Child profile updated successfully',
      data: { child },
    });
  } catch (error) {
    next(error);
  }
};

// Delete child - Prisma version
exports.deleteChild = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.children.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Child profile deleted successfully',
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Child not found',
      });
    }
    next(error);
  }
};

// Get child statistics - Prisma version
exports.getChildStatistics = async (req, res, next) => {
  try {
    const [
      totalChildren,
      activeChildren,
      adoptedChildren,
      fosteredChildren,
      maleChildren,
      femaleChildren,
    ] = await Promise.all([
      prisma.children.count(),
      prisma.children.count({ where: { status: 'active' } }),
      prisma.children.count({ where: { status: 'adopted' } }),
      prisma.children.count({ where: { status: 'fostered' } }),
      prisma.children.count({ where: { gender: 'male' } }),
      prisma.children.count({ where: { gender: 'female' } }),
    ]);

    res.json({
      success: true,
      data: {
        statistics: {
          total_children: totalChildren,
          active_children: activeChildren,
          adopted_children: adoptedChildren,
          fostered_children: fosteredChildren,
          male_children: maleChildren,
          female_children: femaleChildren,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
