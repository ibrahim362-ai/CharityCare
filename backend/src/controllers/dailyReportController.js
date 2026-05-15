const prisma = require('../../config/prisma');

// Get all daily reports with filters
exports.getAllReports = async (req, res, next) => {
  try {
    const { 
      date, 
      child_id,
      mood,
      search,
      page = 1, 
      limit = 50 
    } = req.query;

    const skip = (page - 1) * limit;
    const where = {};

    // Filter by date
    if (date) {
      where.report_date = new Date(date);
    }

    // Filter by child
    if (child_id) {
      where.child_id = child_id;
    }

    // Filter by mood
    if (mood) {
      where.mood = mood;
    }

    // Search in child name or caregiver name
    if (search) {
      where.OR = [
        {
          children: {
            name: {
              contains: search,
              mode: 'insensitive'
            }
          }
        },
        {
          users: {
            name: {
              contains: search,
              mode: 'insensitive'
            }
          }
        }
      ];
    }

    const [reports, totalCount] = await Promise.all([
      prisma.daily_reports.findMany({
        where,
        include: {
          children: {
            select: {
              id: true,
              name: true,
              profile_photo: true
            }
          },
          users: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: {
          report_date: 'desc'
        },
        skip: parseInt(skip),
        take: parseInt(limit)
      }),
      prisma.daily_reports.count({ where })
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      success: true,
      data: {
        reports: reports.map(report => ({
          ...report,
          child_name: report.children?.name,
          child_photo: report.children?.profile_photo,
          caregiver_name: report.users?.name,
          child: report.children,
          caregiver: report.users
        })),
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalCount,
          hasNext: page < totalPages,
          hasPrev: page > 1,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get single report
exports.getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const report = await prisma.daily_reports.findUnique({
      where: { id },
      include: {
        children: {
          select: {
            id: true,
            name: true,
            profile_photo: true
          }
        },
        users: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      data: { 
        report: {
          ...report,
          child: report.children,
          caregiver: report.users
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create daily report
exports.createReport = async (req, res, next) => {
  try {
    const {
      child_id,
      report_date,
      food,
      health,
      activities,
      mood,
      note
    } = req.body;

    const created_by = req.user.id;

    // Check if report already exists for this child and date
    const existing = await prisma.daily_reports.findFirst({
      where: {
        child_id,
        report_date: new Date(report_date)
      }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Report already exists for this child on this date'
      });
    }

    const report = await prisma.daily_reports.create({
      data: {
        child_id,
        created_by,
        report_date: new Date(report_date),
        food,
        health,
        activities,
        mood,
        note
      },
      include: {
        children: {
          select: {
            id: true,
            name: true,
            profile_photo: true
          }
        },
        users: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Daily report created successfully',
      data: { report }
    });
  } catch (error) {
    next(error);
  }
};

// Update daily report
exports.updateReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if report exists
    const existingReport = await prisma.daily_reports.findUnique({
      where: { id }
    });

    if (!existingReport) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Prepare update data
    const updateData = {};
    const allowedFields = ['food', 'health', 'activities', 'mood', 'note'];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    const report = await prisma.daily_reports.update({
      where: { id },
      data: updateData,
      include: {
        children: {
          select: {
            id: true,
            name: true,
            profile_photo: true
          }
        },
        users: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Daily report updated successfully',
      data: { report }
    });
  } catch (error) {
    next(error);
  }
};

// Delete daily report
exports.deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    const report = await prisma.daily_reports.findUnique({
      where: { id }
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    await prisma.daily_reports.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Daily report deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get reports by child
exports.getReportsByChild = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { startDate, endDate, limit = 30 } = req.query;

    const where = { child_id: childId };

    if (startDate || endDate) {
      where.report_date = {};
      if (startDate) where.report_date.gte = new Date(startDate);
      if (endDate) where.report_date.lte = new Date(endDate);
    }

    const reports = await prisma.daily_reports.findMany({
      where,
      include: {
        users: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        report_date: 'desc'
      },
      take: parseInt(limit)
    });

    res.json({
      success: true,
      data: { 
        reports: reports.map(report => ({
          ...report,
          caregiver_name: report.users?.name
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get statistics
exports.getReportStatistics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const where = {};
    if (startDate || endDate) {
      where.report_date = {};
      if (startDate) where.report_date.gte = new Date(startDate);
      if (endDate) where.report_date.lte = new Date(endDate);
    }

    const [
      totalReports,
      childrenReported,
      moodStats,
      daysReported
    ] = await Promise.all([
      prisma.daily_reports.count({ where }),
      prisma.daily_reports.findMany({
        where,
        distinct: ['child_id'],
        select: { child_id: true }
      }),
      prisma.daily_reports.groupBy({
        by: ['mood'],
        where,
        _count: { mood: true }
      }),
      prisma.daily_reports.findMany({
        where,
        distinct: ['report_date'],
        select: { report_date: true }
      })
    ]);

    const moodCounts = moodStats.reduce((acc, stat) => {
      acc[`${stat.mood}_count`] = stat._count.mood;
      return acc;
    }, {
      happy_count: 0,
      neutral_count: 0,
      sad_count: 0,
      excited_count: 0,
      anxious_count: 0
    });

    const statistics = {
      total_reports: totalReports,
      children_reported: childrenReported.length,
      days_reported: daysReported.length,
      ...moodCounts
    };

    res.json({
      success: true,
      data: { statistics }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
