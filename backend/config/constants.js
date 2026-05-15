module.exports = {
  ROLES: {
    ADMIN: 'admin',
    DONOR: 'donor',
    ADOPTER: 'adopter', // Qabbattuu
    // Staff Sub-roles
    NURSE: 'nurse', // Hojjetaa Fayyaa
    STOREKEEPER: 'storekeeper',
    CAREGIVER: 'caregiver', // Warra Jollee Eegu
    CLEANER: 'cleaner', // Qulqullina
    SECURITY: 'security', // Zabanyaa
    // Legacy roles (keeping for backward compatibility)
    STAFF: 'staff',
    BENEFICIARY: 'beneficiary'
  },

  // Role categories for easier permission management
  ROLE_CATEGORIES: {
    ADMIN_ROLES: ['admin'],
    DONOR_ROLES: ['donor'],
    ADOPTER_ROLES: ['adopter'],
    STAFF_ROLES: ['nurse', 'storekeeper', 'caregiver', 'cleaner', 'security', 'staff'],
    BENEFICIARY_ROLES: ['beneficiary']
  },

  // Specific permissions for each role
  ROLE_PERMISSIONS: {
    admin: {
      users: ['create', 'read', 'update', 'delete'],
      children: ['create', 'read', 'update', 'delete'],
      donations: ['create', 'read', 'update', 'delete'],
      inventory: ['create', 'read', 'update', 'delete'],
      reports: ['create', 'read', 'update', 'delete'],
      medical: ['create', 'read', 'update', 'delete'],
      foster_requests: ['create', 'read', 'update', 'delete'],
      maintenance: ['create', 'read', 'update', 'delete'],
      security_logs: ['create', 'read', 'update', 'delete']
    },
    donor: {
      profile: ['read', 'update'],
      donations: ['create', 'read'],
      children: ['read']
    },
    adopter: {
      profile: ['read', 'update'],
      children: ['read'], // Only eligible children
      foster_requests: ['create', 'read', 'update']
    },
    nurse: {
      profile: ['read', 'update'],
      children: ['read', 'update'], // Medical aspects only
      medical: ['create', 'read', 'update'],
      reports: ['create', 'read']
    },
    storekeeper: {
      profile: ['read', 'update'],
      inventory: ['create', 'read', 'update'],
      reports: ['create', 'read']
    },
    caregiver: {
      profile: ['read', 'update'],
      children: ['read', 'update'], // Daily care aspects
      attendance: ['create', 'read', 'update'],
      daily_reports: ['create', 'read', 'update'],
      reports: ['read']
    },
    cleaner: {
      profile: ['read', 'update'],
      maintenance: ['create', 'read', 'update'],
      inventory: ['read'] // Cleaning supplies only
    },
    security: {
      profile: ['read', 'update'],
      security_logs: ['create', 'read', 'update'],
      visitors: ['create', 'read', 'update']
    }
  },

  USER_STATUS: {
    ACTIVE: 'active',
    BLOCKED: 'blocked',
    PENDING: 'pending'
  },

  CHILD_STATUS: {
    ACTIVE: 'active',
    ADOPTED: 'adopted',
    FOSTERED: 'fostered',
    INACTIVE: 'inactive'
  },

  DONATION_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REFUNDED: 'refunded'
  },

  PAYMENT_METHODS: {
    STRIPE: 'stripe',
    PAYPAL: 'paypal',
    CBE: 'CBE',
    TELEBIRR: 'Telebirr'
  },

  CONTENT_TYPES: {
    NEWS: 'news',
    EVENT: 'event',
    ANNOUNCEMENT: 'announcement',
    BLOG: 'blog'
  },

  NOTIFICATION_TYPES: {
    EMAIL: 'email',
    SMS: 'sms',
    PUSH: 'push'
  },

  CURRENCIES: {
    ETB: 'ETB',
    USD: 'USD',
    EUR: 'EUR'
  }
};
