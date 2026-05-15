const prisma = require('../../config/prisma');
const { createObjectCsvWriter } = require('csv-writer');
const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

// Generate donation report
exports.generateDonationReport = async (req, res, next) => {
  try {
    const { start_date, end_date, status, payment_method } = req.query;

    const where = {};
    
    if (start_date || end_date) {
      where.created_at = {};
      if (start_date) where.created_at.gte = new Date(start_date);
      if (end_date) where.created_at.lte = new Date(end_date);
    }
    
    if (status) where.status = status;
    if (payment_method) where.payment_method = payment_method;

    const donations = await prisma.donations.findMany({
      where,
      include: {
        users: {
          select: {
            name: true,
            email: true
          }
        },
        children: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Calculate summary
    const summary = await prisma.donations.aggregate({
      where,
      _count: {
        id: true
      },
      _sum: {
        amount: true
      },
      _avg: {
        amount: true
      }
    });

    const uniqueDonors = await prisma.donations.findMany({
      where,
      distinct: ['donor_id'],
      select: {
        donor_id: true
      }
    });

    res.json({
      success: true,
      data: {
        donations: donations.map(d => ({
          ...d,
          donor_name: d.users?.name,
          donor_email: d.users?.email,
          child_name: d.children?.name
        })),
        summary: {
          total_donations: summary._count.id,
          total_amount: summary._sum.amount || 0,
          average_donation: summary._avg.amount || 0,
          unique_donors: uniqueDonors.length
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Generate children report
exports.generateChildrenReport = async (req, res, next) => {
  try {
    const { status, gender, minAge, maxAge } = req.query;

    const where = {};
    
    if (status) where.status = status;
    if (gender) where.gender = gender;

    if (minAge || maxAge) {
      const today = new Date();
      where.dob = {};
      
      if (maxAge) {
        const minDate = new Date(today.getFullYear() - parseInt(maxAge), today.getMonth(), today.getDate());
        where.dob.gte = minDate;
      }
      
      if (minAge) {
        const maxDate = new Date(today.getFullYear() - parseInt(minAge), today.getMonth(), today.getDate());
        where.dob.lte = maxDate;
      }
    }

    const children = await prisma.children.findMany({
      where,
      include: {
        users: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Calculate age and donation stats for each child
    const childrenWithStats = await Promise.all(
      children.map(async (child) => {
        const age = Math.floor((new Date() - new Date(child.dob)) / (365.25 * 24 * 60 * 60 * 1000));
        
        const donationStats = await prisma.donations.aggregate({
          where: {
            child_id: child.id,
            status: 'completed'
          },
          _count: {
            id: true
          },
          _sum: {
            amount: true
          }
        });

        return {
          ...child,
          created_by_name: child.users?.name,
          age,
          total_donations: donationStats._count.id,
          total_donated: donationStats._sum.amount || 0
        };
      })
    );

    res.json({
      success: true,
      data: { children: childrenWithStats }
    });
  } catch (error) {
    next(error);
  }
};

// Generate user report
exports.generateUserReport = async (req, res, next) => {
  try {
    const { role, status } = req.query;

    const where = {};
    if (role) where.role = role;
    if (status) where.status = status;

    const users = await prisma.users.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        phone: true,
        is_verified: true,
        created_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      data: { users }
    });
  } catch (error) {
    next(error);
  }
};

// Get analytics dashboard data
exports.getAnalytics = async (req, res, next) => {
  try {
    // Overview stats
    const [activeChildren, activeDonors, donationStats, donationCount] = await Promise.all([
      prisma.children.count({
        where: { status: 'active' }
      }),
      prisma.users.count({
        where: { 
          role: 'donor',
          status: 'active'
        }
      }),
      prisma.donations.aggregate({
        where: { status: 'completed' },
        _sum: { amount: true }
      }),
      prisma.donations.count({
        where: { status: 'completed' }
      })
    ]);

    const overview = {
      active_children: activeChildren,
      active_donors: activeDonors,
      total_donations: donationStats._sum.amount || 0,
      donation_count: donationCount
    };

    // Monthly donation trends (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const donations = await prisma.donations.findMany({
      where: {
        status: 'completed',
        created_at: {
          gte: twelveMonthsAgo
        }
      },
      select: {
        created_at: true,
        amount: true
      }
    });

    // Group by month
    const monthlyTrends = donations.reduce((acc, donation) => {
      const month = donation.created_at.toISOString().substring(0, 7); // YYYY-MM
      if (!acc[month]) {
        acc[month] = { month, donation_count: 0, total_amount: 0 };
      }
      acc[month].donation_count++;
      acc[month].total_amount += Number(donation.amount);
      return acc;
    }, {});

    // Top donors
    const donationsGrouped = await prisma.donations.groupBy({
      by: ['donor_id'],
      where: {
        status: 'completed',
        donor_id: { not: null }
      },
      _count: {
        id: true
      },
      _sum: {
        amount: true
      },
      orderBy: {
        _sum: {
          amount: 'desc'
        }
      },
      take: 10
    });

    const topDonors = await Promise.all(
      donationsGrouped.map(async (d) => {
        const user = await prisma.users.findUnique({
          where: { id: d.donor_id },
          select: { name: true, email: true }
        });
        return {
          name: user?.name,
          email: user?.email,
          donation_count: d._count.id,
          total_donated: d._sum.amount
        };
      })
    );

    // Recent activities
    const recentActivities = await prisma.audit_logs.findMany({
      take: 20,
      orderBy: {
        created_at: 'desc'
      },
      include: {
        users: {
          select: {
            name: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        overview,
        monthlyTrends: Object.values(monthlyTrends).sort((a, b) => b.month.localeCompare(a.month)),
        topDonors,
        recentActivities: recentActivities.map(a => ({
          action: a.action,
          description: a.description,
          created_at: a.created_at,
          user_name: a.users?.name
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

// Export donations to CSV/Excel
exports.exportDonations = async (req, res, next) => {
  try {
    const { format = 'csv', start_date, end_date } = req.query;

    const where = {};
    if (start_date || end_date) {
      where.created_at = {};
      if (start_date) where.created_at.gte = new Date(start_date);
      if (end_date) where.created_at.lte = new Date(end_date);
    }

    const donations = await prisma.donations.findMany({
      where,
      include: {
        users: {
          select: {
            name: true,
            email: true
          }
        },
        children: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    const exportData = donations.map(d => ({
      id: d.id,
      donor_name: d.users?.name || '',
      donor_email: d.users?.email || '',
      amount: d.amount,
      currency: d.currency,
      payment_method: d.payment_method,
      status: d.status,
      transaction_id: d.transaction_id,
      child_name: d.children?.name || '',
      created_at: d.created_at
    }));

    if (format === 'csv') {
      const csvWriter = createObjectCsvWriter({
        path: path.join(__dirname, '../../uploads/donations-export.csv'),
        header: [
          { id: 'id', title: 'ID' },
          { id: 'donor_name', title: 'Donor Name' },
          { id: 'donor_email', title: 'Donor Email' },
          { id: 'amount', title: 'Amount' },
          { id: 'currency', title: 'Currency' },
          { id: 'payment_method', title: 'Payment Method' },
          { id: 'status', title: 'Status' },
          { id: 'transaction_id', title: 'Transaction ID' },
          { id: 'child_name', title: 'Child Name' },
          { id: 'created_at', title: 'Date' }
        ]
      });

      await csvWriter.writeRecords(exportData);
      res.download(path.join(__dirname, '../../uploads/donations-export.csv'));
    } else if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Donations');

      worksheet.columns = [
        { header: 'ID', key: 'id', width: 40 },
        { header: 'Donor Name', key: 'donor_name', width: 20 },
        { header: 'Donor Email', key: 'donor_email', width: 30 },
        { header: 'Amount', key: 'amount', width: 15 },
        { header: 'Currency', key: 'currency', width: 10 },
        { header: 'Payment Method', key: 'payment_method', width: 15 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Transaction ID', key: 'transaction_id', width: 30 },
        { header: 'Child Name', key: 'child_name', width: 20 },
        { header: 'Date', key: 'created_at', width: 20 }
      ];

      worksheet.addRows(exportData);

      const filePath = path.join(__dirname, '../../uploads/donations-export.xlsx');
      await workbook.xlsx.writeFile(filePath);
      res.download(filePath);
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid format. Use csv or excel.'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Export children to CSV/Excel
exports.exportChildren = async (req, res, next) => {
  try {
    const { format = 'csv' } = req.query;

    const children = await prisma.children.findMany({
      include: {
        users: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    const exportData = children.map(c => {
      const age = Math.floor((new Date() - new Date(c.dob)) / (365.25 * 24 * 60 * 60 * 1000));
      return {
        id: c.id,
        name: c.name,
        dob: c.dob,
        age,
        gender: c.gender,
        status: c.status,
        health_status: c.health_status,
        education_status: c.education_status,
        created_by_name: c.users?.name || '',
        created_at: c.created_at
      };
    });

    if (format === 'csv') {
      const csvWriter = createObjectCsvWriter({
        path: path.join(__dirname, '../../uploads/children-export.csv'),
        header: [
          { id: 'id', title: 'ID' },
          { id: 'name', title: 'Name' },
          { id: 'dob', title: 'Date of Birth' },
          { id: 'age', title: 'Age' },
          { id: 'gender', title: 'Gender' },
          { id: 'status', title: 'Status' },
          { id: 'health_status', title: 'Health Status' },
          { id: 'education_status', title: 'Education Status' },
          { id: 'created_by_name', title: 'Created By' },
          { id: 'created_at', title: 'Created Date' }
        ]
      });

      await csvWriter.writeRecords(exportData);
      res.download(path.join(__dirname, '../../uploads/children-export.csv'));
    } else if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Children');

      worksheet.columns = [
        { header: 'ID', key: 'id', width: 40 },
        { header: 'Name', key: 'name', width: 20 },
        { header: 'Date of Birth', key: 'dob', width: 15 },
        { header: 'Age', key: 'age', width: 10 },
        { header: 'Gender', key: 'gender', width: 10 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Health Status', key: 'health_status', width: 30 },
        { header: 'Education Status', key: 'education_status', width: 30 },
        { header: 'Created By', key: 'created_by_name', width: 20 },
        { header: 'Created Date', key: 'created_at', width: 20 }
      ];

      worksheet.addRows(exportData);

      const filePath = path.join(__dirname, '../../uploads/children-export.xlsx');
      await workbook.xlsx.writeFile(filePath);
      res.download(filePath);
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid format. Use csv or excel.'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Export daily reports to CSV/Excel
exports.exportDailyReports = async (req, res, next) => {
  try {
    const { format = 'csv', start_date, end_date, child_id } = req.query;

    const where = {};
    if (start_date || end_date) {
      where.report_date = {};
      if (start_date) where.report_date.gte = new Date(start_date);
      if (end_date) where.report_date.lte = new Date(end_date);
    }
    if (child_id) where.child_id = child_id;

    const reports = await prisma.daily_reports.findMany({
      where,
      include: {
        children: {
          select: {
            name: true
          }
        },
        users: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        report_date: 'desc'
      }
    });

    const exportData = reports.map(r => ({
      id: r.id,
      child_name: r.children?.name || '',
      caregiver_name: r.users?.name || '',
      report_date: r.report_date,
      mood: r.mood,
      food: r.food,
      health: r.health,
      activities: r.activities,
      note: r.note,
      created_at: r.created_at
    }));

    if (format === 'csv') {
      const csvWriter = createObjectCsvWriter({
        path: path.join(__dirname, '../../uploads/daily-reports-export.csv'),
        header: [
          { id: 'id', title: 'ID' },
          { id: 'child_name', title: 'Child Name' },
          { id: 'caregiver_name', title: 'Caregiver Name' },
          { id: 'report_date', title: 'Report Date' },
          { id: 'mood', title: 'Mood' },
          { id: 'food', title: 'Food' },
          { id: 'health', title: 'Health' },
          { id: 'activities', title: 'Activities' },
          { id: 'note', title: 'Notes' },
          { id: 'created_at', title: 'Created Date' }
        ]
      });

      await csvWriter.writeRecords(exportData);
      res.download(path.join(__dirname, '../../uploads/daily-reports-export.csv'));
    } else if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Daily Reports');

      worksheet.columns = [
        { header: 'ID', key: 'id', width: 40 },
        { header: 'Child Name', key: 'child_name', width: 20 },
        { header: 'Caregiver Name', key: 'caregiver_name', width: 20 },
        { header: 'Report Date', key: 'report_date', width: 15 },
        { header: 'Mood', key: 'mood', width: 12 },
        { header: 'Food', key: 'food', width: 30 },
        { header: 'Health', key: 'health', width: 30 },
        { header: 'Activities', key: 'activities', width: 30 },
        { header: 'Notes', key: 'note', width: 40 },
        { header: 'Created Date', key: 'created_at', width: 20 }
      ];

      worksheet.addRows(exportData);

      const filePath = path.join(__dirname, '../../uploads/daily-reports-export.xlsx');
      await workbook.xlsx.writeFile(filePath);
      res.download(filePath);
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid format. Use csv or excel.'
      });
    }
  } catch (error) {
    next(error);
  }
};
