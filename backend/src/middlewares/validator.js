const { body, param, query, validationResult } = require('express-validator');

// Validation result handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User validation rules
const userValidation = {
  register: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain uppercase, lowercase, and number'),
    body('role').isIn(['staff', 'donor', 'adopter']).withMessage('Invalid role'),
    body('phone').optional().isMobilePhone().withMessage('Invalid phone number')
  ],
  
  login: [
    body().custom((_, { req }) => {
      if (!req.body.identifier && !req.body.email) {
        throw new Error('Username or email is required');
      }
      return true;
    }),
    body('identifier').optional().trim().notEmpty().withMessage('Username or email is required'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],

  updateProfile: [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
    body('address').optional().trim()
  ],

  createUser: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').optional()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role').isIn(['admin', 'donor', 'adopter', 'nurse', 'storekeeper', 'caregiver', 'cleaner', 'security', 'staff', 'beneficiary']).withMessage('Invalid role'),
    body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
    body('address').optional().trim()
  ],

  updateUser: [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('role').optional().isIn(['admin', 'donor', 'adopter', 'nurse', 'storekeeper', 'caregiver', 'cleaner', 'security', 'staff', 'beneficiary']).withMessage('Invalid role'),
    body('phone').optional(),
    body('address').optional().trim(),
    body('status').optional().isIn(['active', 'pending', 'blocked']).withMessage('Invalid status')
  ]
};

// Child validation rules
const childValidation = {
  create: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('dob').isISO8601().withMessage('Valid date of birth is required'),
    body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
    body('health_status').optional().trim(),
    body('education_status').optional().trim(),
    body('background_story').optional().trim(),
    body('special_needs').optional().trim()
  ],

  update: [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('dob').optional().isISO8601().withMessage('Valid date of birth required'),
    body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
    body('status').optional().isIn(['active', 'adopted', 'fostered', 'inactive'])
  ]
};

// Donation validation rules
const donationValidation = {
  create: [
    body('amount').isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),
    body('currency').optional().isIn(['ETB', 'USD', 'EUR']).withMessage('Invalid currency'),
    body('payment_method').isIn(['stripe', 'paypal', 'CBE', 'Telebirr']).withMessage('Invalid payment method'),
    body('child_id').optional().isUUID().withMessage('Invalid child ID'),
    body('is_recurring').optional().isBoolean(),
    body('recurring_frequency').optional().isIn(['weekly', 'monthly', 'yearly'])
  ]
};

// Content validation rules
const contentValidation = {
  create: [
    body('type').isIn(['news', 'event', 'announcement', 'blog']).withMessage('Invalid content type'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('body').trim().notEmpty().withMessage('Body is required'),
    body('excerpt').optional().trim(),
    body('published').optional().isBoolean()
  ],

  update: [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('body').optional().trim().notEmpty().withMessage('Body cannot be empty'),
    body('published').optional().isBoolean()
  ]
};

// Foster request validation
const fosterValidation = {
  create: [
    body('child_id').isUUID().withMessage('Valid child ID is required'),
    body('requester_name').trim().notEmpty().withMessage('Name is required'),
    body('requester_email').isEmail().withMessage('Valid email is required'),
    body('requester_phone').isMobilePhone().withMessage('Valid phone is required'),
    body('request_type').isIn(['foster', 'adoption']).withMessage('Invalid request type'),
    body('notes').optional().trim()
  ]
};

// UUID param validation
const uuidParam = [
  param('id').isUUID().withMessage('Invalid ID format')
];

module.exports = {
  validate,
  userValidation,
  childValidation,
  donationValidation,
  contentValidation,
  fosterValidation,
  uuidParam
};
