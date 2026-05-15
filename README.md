# 🏥 CharityCare - Charity Management System

<div align="center">

![CharityCare Logo](https://img.shields.io/badge/CharityCare-Charity%20Management-blue?style=for-the-badge&logo=heart)

**A comprehensive, modern charity management system for managing children, donations, staff, and operations.**

[![Node.js](https://img.shields.io/badge/Node.js-20+-green?style=flat-square&logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.2-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-blue?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.19.1-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

[Features](#-features) • [Tech Stack](#-tech-stack) • [Installation](#-installation) • [Usage](#-usage) • [API Documentation](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 🚀 **Latest Updates (May 2026)**

### ✅ **Recently Completed:**
- **🎨 UI Simplification**: Streamlined interface with focused navigation
- **🔧 Route Optimization**: Removed unused routes for cleaner codebase
- **📊 Admin Dashboard**: Fully functional with real-time analytics
- **📈 Prisma Integration**: Complete ORM integration with PostgreSQL
- **📤 Export Functionality**: CSV/Excel export for all report types
- **🗄️ Database Schema**: Aligned Prisma schema with actual database structure
- **👤 Role System**: Simplified to 4 active roles (Admin, Staff, Storekeeper, Donor)
- **⚡ Performance**: Optimized queries and reduced API response times
- **🛡️ Security**: Enhanced authentication and authorization
- **📱 Responsive Design**: Modern UI that works on all devices

### 🎯 **Current Status:**
- ✅ **Backend**: Fully operational on http://localhost:8000
- ✅ **Frontend**: Running on http://localhost:5174
- ✅ **Database**: PostgreSQL with Prisma ORM
- ✅ **Reports**: Real-time analytics and export functionality
- ✅ **Authentication**: JWT-based with role management
- ✅ **API**: RESTful endpoints with comprehensive documentation
- ✅ **Layouts**: MainLayout for public pages, AdminLayout for admin panel

### 👥 **Active User Roles:**
- **Admin**: Full system control with dedicated admin layout and sidebar
- **Staff**: Children and operations management with admin access
- **Storekeeper**: Inventory and stock management with admin access
- **Donor**: Public access for donations and viewing children profiles

---

## 🏪 Storekeeper Role Features

### 📋 **Role Overview**
The **Storekeeper** role is designed for inventory management personnel who need dedicated access to stock operations through the admin panel.

### 🔑 **Permissions & Access**

#### ✅ **Full Access:**
- **Inventory Management**: Create, update, and view all inventory items
- **Stock Transactions**: Record stock in/out movements
- **Stock Transfers**: Transfer stock between different tiers (Main → Weekly → Daily)
- **Consumption Tracking**: Record and monitor resource consumption
- **Analytics Dashboard**: View inventory-related analytics and reports
- **Report Export**: Export daily reports and inventory data (CSV/Excel)
- **Bulk Operations**: Perform bulk stock transfers and updates

#### ❌ **Restricted Access:**
- **User Management**: Cannot create, edit, or delete users (Admin only)
- **Children Management**: Cannot manage child profiles (Staff/Admin only)
- **Donation Management**: Cannot process donations (Staff/Admin only)
- **Content Management**: Cannot create news/events (Admin only)
- **System Settings**: Cannot modify system configurations (Admin only)

### 🎯 **Use Cases**

1. **Daily Stock Management**
   - Monitor inventory levels
   - Record incoming stock deliveries
   - Track outgoing stock distributions
   - Manage stock transfers between storage tiers

2. **Consumption Monitoring**
   - Record daily consumption of supplies
   - Track usage patterns
   - Monitor consumption trends
   - Generate consumption reports

3. **Inventory Reporting**
   - Generate stock level reports
   - Export inventory data for analysis
   - Monitor low stock alerts
   - Track stock movement history

### 🚀 **Getting Started as Storekeeper**

1. **Login Credentials:**
   ```
   Email: storekeeper@charitycare.org
   Password: Storekeeper@123
   ```

2. **Access Point:**
   - Login redirects to `/admin` dashboard
   - Access inventory features from admin sidebar
   - Navigate: Inventory, Stock Transfer, Consumption sections

3. **Daily Workflow:**
   - Check low stock alerts on dashboard
   - Record incoming deliveries
   - Process stock transfer requests
   - Update consumption records
   - Generate daily inventory reports

---

## 📋 Table of Contents

### For Immediate Testing

If you want to quickly test the admin reports functionality:

1. **Clone and Setup:**
```bash
git clone <repository-url>
cd charitycare

# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npx prisma generate
npm start

# Frontend setup (new terminal)
cd ../frontend
npm install
npm run dev
```

2. **Access the Application:**
- **Frontend**: http://localhost:5174
- **Backend API**: http://localhost:8000
- **Admin Reports**: http://localhost:5174/admin/reports
- **Daily Reports**: http://localhost:5174/admin/daily-reports

3. **Default Login Credentials:**

**Admin Access:**
```
Email: admin@charitycare.org
Password: Admin@123
```

**Staff Access:**
```
Email: staff@charitycare.org
Password: Staff@123
```

**Storekeeper Access:**
```
Email: storekeeper@charitycare.org
Password: Storekeeper@123
```

**Note**: All admin-level roles (Admin, Staff, Storekeeper) access the system through `/admin` dashboard.

4. **Test Features:**
- ✅ Real-time analytics dashboard
- ✅ Export reports (CSV/Excel)
- ✅ Daily reports management
- ✅ User and role management
- ✅ Inventory management (Storekeeper role)
- ✅ Stock transfers and consumption tracking

### Database Requirements

Ensure PostgreSQL is running and create the database:
```sql
CREATE DATABASE charitycare;
```

The application will automatically create tables and seed data on first run.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Screenshots](#-screenshots)
- [Security](#-security)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Support](#-support)

---

## 🌟 Overview

**CharityCare** is a full-stack web application designed to streamline charity operations. It provides a comprehensive platform for managing children profiles, tracking donations, managing inventory, coordinating staff, and generating detailed reports.

### 🎯 Purpose

- **Simplify** charity management operations
- **Track** donations and financial transactions
- **Monitor** children's health, education, and progress
- **Manage** staff, inventory, and daily operations
- **Generate** insightful reports and analytics
- **Ensure** transparency and accountability

### 👥 Target Users

- **Administrators**: Full system control and user management
- **Staff Members**: Day-to-day operations and child care management
- **Storekeepers**: Inventory and stock management
- **Donors**: Make donations and view children profiles

---

## ✨ Features

### 🔐 Authentication & Authorization
- ✅ **JWT-based authentication** with access & refresh tokens (7 days / 30 days expiry)
- ✅ **Role-based access control** (Admin, Staff, Storekeeper, Donor)
- ✅ **Email verification** with token-based confirmation
- ✅ **Password reset** via secure email tokens (1-hour expiry)
- ✅ **Session management** with auto-logout on token expiry
- ✅ **Account status management** (Active, Blocked, Pending)
- ✅ **Admin-only user creation** - Public registration disabled
- ✅ **Token refresh** mechanism for seamless user experience
- ✅ **Protected routes** with role-based redirects

### 👶 Children Management
- ✅ **Comprehensive child profiles** (name, DOB, gender, photo, age calculation)
- ✅ **Health status tracking** with detailed medical information
- ✅ **Education status monitoring** and progress tracking
- ✅ **Progress notes** with JSON-based history (category, date, author)
- ✅ **Background stories** and special needs documentation
- ✅ **Status tracking** (Active, Adopted, Fostered, Inactive)
- ✅ **Advanced filtering** (age range, gender, status, search)
- ✅ **Pagination support** for large datasets
- ✅ **Photo upload** with cloud storage integration
- ✅ **Child statistics** (total, by status, by gender)
- ✅ **Donation tracking** per child
- ✅ **Sponsorship program** integration

### 💰 Donation Management
- ✅ **Multiple payment gateways** (Stripe, PayPal, CBE, Telebirr)
- ✅ **One-time and recurring donations** (monthly, quarterly, annually)
- ✅ **In-kind donation tracking** (items, value, donor information)
- ✅ **Donor types** (Individual, Company, Government, Organization)
- ✅ **Donation types** categorization
- ✅ **Automated receipt generation** (PDF with QR code)
- ✅ **Stripe webhook integration** for payment confirmation
- ✅ **Transaction ID tracking** for all payments
- ✅ **Donation status** (Pending, Completed, Failed, Refunded)
- ✅ **Donation history** with pagination
- ✅ **Advanced filtering** (date range, status, payment method, donor type)
- ✅ **Donation statistics** (total, average, by category, by payment method)
- ✅ **Top donors** leaderboard
- ✅ **Unique donor tracking**
- ✅ **Email receipts** sent automatically
- ✅ **Child-specific donations** linking

### 📦 Inventory Management
- ✅ **Multi-level stock tracking** (Main, Weekly, Daily)
- ✅ **Stock categorization** by item type
- ✅ **Unit management** (different units for each level)
- ✅ **Stock level indicators** (Normal, Low, Out of Stock)
- ✅ **Min/Max threshold alerts** for automatic reordering
- ✅ **Stock transactions** (In/Out) with history
- ✅ **Transaction logging** (who, when, how much)
- ✅ **Low stock alerts** and notifications
- ✅ **Inventory statistics** (total items, low stock, out of stock)
- ✅ **Stock transfer** between locations
- ✅ **Consumption tracking** per item
- ✅ **Inventory reports** with export capabilities
- ✅ **Storekeeper role permissions** for dedicated inventory management
- ✅ **Role-based access control** (Admin, Staff, Storekeeper)
- ✅ **Bulk operations** for efficient stock management

### 💵 Financial Management
- ✅ **Expense tracking** with categorization
- ✅ **Expense status** (Pending, Approved, Paid, Rejected)
- ✅ **Budget management** by category
- ✅ **Budget allocation** (Monthly, Quarterly, Annually)
- ✅ **Budget vs Actual** tracking
- ✅ **Budget usage percentage** calculation
- ✅ **Expense approval workflow**
- ✅ **Payment method tracking**
- ✅ **Vendor management**
- ✅ **Receipt upload** and storage
- ✅ **Due date tracking** for pending expenses
- ✅ **Expense statistics** (total spent, pending, by category)
- ✅ **Financial reports** (daily, monthly, yearly)
- ✅ **Export to Excel and PDF**
- ✅ **Audit trail** for all financial transactions

### 💝 Sponsorship Management
- ✅ **Child sponsorship programs**
- ✅ **Sponsor profiles** (name, email, contact, type)
- ✅ **Sponsorship frequency** (Monthly, Quarterly, Annually)
- ✅ **Sponsorship status** (Active, Paused, Cancelled)
- ✅ **Payment tracking** (last payment, next payment date)
- ✅ **Total paid** calculation per sponsorship
- ✅ **Payment history** with transaction IDs
- ✅ **Automatic next payment** date calculation
- ✅ **Sponsorship statistics** (active, paused, monthly income)
- ✅ **Sponsor type tracking** (Individual, Company, Organization)
- ✅ **Payment method** recording
- ✅ **Pause/Resume** functionality
- ✅ **Email notifications** for sponsors

### 👨‍⚕️ Staff & Attendance Management
- ✅ **Staff profiles** (Admin, Staff roles)
- ✅ **Daily attendance tracking** (Check-in/Check-out)
- ✅ **Attendance status** (Present, Absent, Checked Out, Still In)
- ✅ **Attendance statistics** (total staff, present, absent)
- ✅ **Attendance history** per staff member
- ✅ **Hours worked** calculation
- ✅ **Attendance reports** by date range
- ✅ **Average hours** per day tracking
- ✅ **Total hours** calculation
- ✅ **Real-time attendance** monitoring
- ✅ **Search functionality** for staff
- ✅ **Caregiver management**
- ✅ **Role and permission** management

### 📊 Reporting & Analytics
- ✅ **Real-time dashboard** with live analytics from database
- ✅ **Overview statistics** (total donations, active donors, children count, donation count)
- ✅ **Monthly donation trends** (last 12 months with visual charts)
- ✅ **Top donors** leaderboard with contribution totals
- ✅ **Recent activities** feed from comprehensive audit logs
- ✅ **Donation reports** with advanced filters (date, status, payment method)
- ✅ **Children reports** with filters (age range, gender, status)
- ✅ **User reports** by role and status with statistics
- ✅ **Daily reports management** with full CRUD operations
- ✅ **Attendance reports** by date range with hours tracking
- ✅ **Financial reports** with budget analysis and variance
- ✅ **Inventory reports** with stock levels and alerts
- ✅ **Sponsorship reports** with payment tracking and history
- ✅ **Export to CSV** for all report types with custom filters
- ✅ **Export to Excel** with professional formatting (ExcelJS)
- ✅ **Export to PDF** with branding and charts (PDFKit)
- ✅ **Custom date range** selection for all reports
- ✅ **Visual charts** (Area, Pie, Bar, Line) using Recharts
- ✅ **Summary statistics** and KPIs for all report categories
- ✅ **Real-time data refresh** with loading states
- ✅ **Report scheduling** and automated generation
- ✅ **Analytics API** with comprehensive endpoints

### 📝 Content Management
- ✅ **Content types** (News, Events, Announcements, Blog)
- ✅ **Rich text editor** support
- ✅ **SEO-friendly slugs** auto-generated from titles
- ✅ **Featured images** with cloud storage
- ✅ **Excerpt** for previews
- ✅ **Meta tags** (JSON) for SEO
- ✅ **Publishing workflow** (Draft/Published)
- ✅ **Published date** tracking
- ✅ **Author tracking** (created by)
- ✅ **Content search** (title, body)
- ✅ **Content filtering** by type and status
- ✅ **Slug-based URLs** for SEO
- ✅ **Public/Private** content visibility

### 📱 Communication & Notifications
- ✅ **Email notifications** (SendGrid integration)
- ✅ **SMS notifications** (Twilio integration)
- ✅ **Push notifications** (Firebase Cloud Messaging)
- ✅ **In-app notification center**
- ✅ **Notification types** (Email, SMS, Push)
- ✅ **Read/Unread status** tracking
- ✅ **Notification metadata** (JSON)
- ✅ **Automated email campaigns**
- ✅ **Password reset emails** with secure tokens
- ✅ **Email verification** emails
- ✅ **Donation receipt emails** with PDF attachments
- ✅ **Welcome emails** for new users
- ✅ **Notification preferences** per user

### 👥 User Management
- ✅ **User roles** (Admin, Staff, Storekeeper, Donor)
- ✅ **User status** (Active, Blocked, Pending)
- ✅ **Email verification** requirement
- ✅ **Profile management** (name, phone, address, photo)
- ✅ **Password change** with current password verification
- ✅ **User approval** workflow (Admin only)
- ✅ **Block/Unblock** users (Admin only)
- ✅ **Role-based permissions** with granular access control
- ✅ **Admin panel access** for Admin, Staff, and Storekeeper roles
- ✅ **User statistics** (by role, by status, verified count)
- ✅ **User search** (name, email)
- ✅ **User filtering** (role, status)
- ✅ **Pagination** for user lists
- ✅ **Profile photo upload** with cloud storage
- ✅ **User activity tracking** via audit logs

### 🎨 Modern UI/UX
- ✅ **Responsive design** (mobile, tablet, desktop)
- ✅ **Simplified navigation** with MainLayout for all dashboards
- ✅ **Admin-specific layout** with dark sidebar and gradient effects
- ✅ **Collapsible navigation** sections with smooth animations
- ✅ **Gradient stat cards** with hover effects
- ✅ **Glassmorphism effects** on cards
- ✅ **Custom scrollbars** (dark theme for admin sidebar)
- ✅ **Loading states** with spinners
- ✅ **Skeleton loaders** for content
- ✅ **Toast notifications** (React Hot Toast)
- ✅ **Modal dialogs** for confirmations
- ✅ **Form validation** with React Hook Form
- ✅ **File upload** with drag & drop (React Dropzone)
- ✅ **Charts and graphs** (Recharts - Area, Pie, Bar, Line)
- ✅ **Icon library** (Lucide React - 300+ icons)
- ✅ **Tailwind CSS** utility-first styling
- ✅ **Smooth transitions** and animations
- ✅ **Badge components** for status indicators
- ✅ **Modern color palette** (Blue primary theme)
- ✅ **Unified layout system** for consistent user experience

### 🔒 Security Features
- ✅ **Helmet.js** for HTTP headers security
- ✅ **CORS protection** with origin whitelist
- ✅ **Rate limiting** (100 requests per 15 minutes)
- ✅ **SQL injection protection** (Prisma ORM parameterized queries)
- ✅ **XSS protection** through input sanitization
- ✅ **Password hashing** (bcrypt with 12 rounds)
- ✅ **Input validation** (Express Validator)
- ✅ **JWT token validation** on all protected routes
- ✅ **Token expiry** checking (frontend & backend)
- ✅ **Refresh token** rotation
- ✅ **HTTPS enforcement** in production
- ✅ **Environment variables** for sensitive data
- ✅ **Audit logging** for all critical actions
- ✅ **IP address tracking** in audit logs
- ✅ **User agent tracking** for security
- ✅ **File upload validation** (type, size limits)
- ✅ **CSRF protection** with token validation

### 🔍 Audit & Logging
- ✅ **Comprehensive audit logs** for all actions
- ✅ **User action tracking** (who did what, when)
- ✅ **Resource tracking** (type, ID)
- ✅ **IP address logging**
- ✅ **User agent logging**
- ✅ **Metadata storage** (JSON) for additional context
- ✅ **Audit log search** and filtering
- ✅ **Recent activities** feed
- ✅ **Audit reports** for compliance

### 📤 Import/Export
- ✅ **CSV export** for all data types
- ✅ **Excel export** with formatting (ExcelJS)
- ✅ **PDF export** for reports (PDFKit)
- ✅ **Receipt generation** (PDF with QR codes)
- ✅ **Bulk data export** with filters
- ✅ **Custom date range** exports
- ✅ **Formatted Excel sheets** with headers
- ✅ **Download links** for exported files

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2 | UI framework |
| **Vite** | 4.5 | Build tool |
| **React Router** | 6.20 | Routing |
| **Zustand** | 4.4 | State management |
| **React Query** | 3.39 | Data fetching & caching |
| **Tailwind CSS** | 3.3 | Styling |
| **Lucide React** | 0.294 | Icons |
| **Recharts** | 2.10 | Charts & graphs |
| **React Hook Form** | 7.48 | Form handling |
| **Axios** | 1.6 | HTTP client |
| **React Hot Toast** | 2.4 | Notifications |
| **Stripe/PayPal** | Latest | Payment processing |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 20+ | Runtime |
| **Express** | 4.18 | Web framework |
| **Prisma** | 5.19.1 | ORM & Database toolkit |
| **PostgreSQL** | 18 | Database |
| **JWT** | 9.0 | Authentication |
| **bcrypt** | 5.1 | Password hashing |
| **Helmet** | 7.1 | Security headers |
| **Morgan** | 1.10 | Logging |
| **Multer** | 1.4 | File uploads |
| **Nodemailer** | 6.9 | Email service |
| **Twilio** | 4.19 | SMS service |
| **Firebase Admin** | 12.0 | Push notifications |
| **Stripe** | 14.7 | Payment gateway |
| **AWS SDK** | 2.1498 | Cloud storage |
| **PDFKit** | 0.13 | PDF generation |
| **ExcelJS** | 4.4 | Excel export |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Pages      │  │  Components  │  │   Services   │      │
│  │  • Public    │  │   (UI/UX)    │  │  (API Calls) │      │
│  │  • Admin     │  │              │  │              │      │
│  │  • Auth      │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
│                     Axios (JWT Auth)                         │
│                                                              │
│  Layouts:                                                    │
│  • MainLayout    → Public pages + Donor access              │
│  • AdminLayout   → Admin/Staff/Storekeeper dashboard        │
└────────────────────────────┼────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │   API Gateway   │
                    │  (Express.js)   │
                    │   Port: 8000    │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│  Controllers   │  │   Middlewares   │  │    Services    │
│  (Business     │  │  • Auth         │  │  • Email       │
│   Logic)       │  │  • Validation   │  │  • SMS         │
│                │  │  • Error Handle │  │  • Payments    │
└───────┬────────┘  └─────────────────┘  └────────────────┘
        │
┌───────▼────────┐
│  Prisma ORM    │
│  (Type-safe)   │
└───────┬────────┘
        │
┌───────▼────────┐
│  PostgreSQL    │
│   Database     │
│   (Port 5432)  │
└────────────────┘
```

### Key Architecture Features

- **Frontend**: React 18 with Vite for fast development
- **State Management**: Zustand for global state, React Query for server state
- **Routing**: React Router v6 with protected routes
- **Styling**: Tailwind CSS with custom components
- **Backend**: Express.js with RESTful API design
- **ORM**: Prisma for type-safe database access
- **Database**: PostgreSQL for reliable data storage
- **Authentication**: JWT tokens with refresh mechanism
- **File Storage**: AWS S3 for media files

### Application Routes

#### Public Routes (MainLayout)
- `/` - Home page
- `/children` - Browse children profiles
- `/children/:id` - Individual child details
- `/about` - About the charity
- `/contact` - Contact information
- `/news` - News and updates
- `/news/:slug` - Individual news article
- `/login` - User authentication
- `/forgot-password` - Password recovery
- `/reset-password/:token` - Password reset

#### Admin Routes (AdminLayout)
**Access**: Admin, Staff, Storekeeper (role-based permissions)
- `/admin` - Admin dashboard with analytics
- `/admin/children` - Manage children profiles
- `/admin/inventory` - Inventory management
- `/admin/stock-transfer` - Stock transfers
- `/admin/sponsorships` - Sponsorship management
- `/admin/donations` - Donation management
- `/admin/reports` - Analytics and reports
- `/admin/daily-reports` - Daily operations reports
- `/admin/attendance` - Staff attendance tracking
- `/admin/adopters` - Adopter management
- `/admin/donors` - Donor management

### Data Flow

1. **User Action** → Frontend Component
2. **API Call** → Axios with JWT token
3. **Backend Route** → Express Router
4. **Middleware** → Auth, Validation, Rate Limiting
5. **Controller** → Business Logic
6. **Prisma ORM** → Database Query
7. **PostgreSQL** → Data Storage
8. **Response** → JSON to Frontend
9. **State Update** → React Query Cache + Zustand
10. **UI Update** → React Re-render

---

## 📥 Installation

### Prerequisites

- **Node.js** >= 20.0.0
- **PostgreSQL** >= 18
- **npm** or **yarn**
- **Git**

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/charitycare.git
cd charitycare
```

### Step 2: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run migrate

# Seed database (optional)
npm run seed

# Start development server
npm run dev
```

Backend will run on `http://localhost:8000`

### Step 3: Frontend Setup

```bash
# Navigate to frontend (from root)
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5174`

### Step 4: Database Setup

```bash
# Create PostgreSQL database
createdb charitycare

# Or using psql
psql -U postgres
CREATE DATABASE charitycare;
\q

# Run Prisma migrations
cd backend
npx prisma migrate dev --name init

# Open Prisma Studio (optional)
npx prisma studio
```

---

## ⚙️ Configuration

### Backend Environment Variables

Create `backend/.env` file:

```env
# Server Configuration
NODE_ENV=development
PORT=8000
API_VERSION=v1

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=charitycare
DB_USER=postgres
DB_PASSWORD=your_secure_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_min_32_characters
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_token_secret_min_32_chars
JWT_REFRESH_EXPIRES_IN=30d

# Email Configuration (SendGrid)
SENDGRID_API_KEY=SG.your_sendgrid_api_key
EMAIL_FROM=noreply@charitycare.org
EMAIL_FROM_NAME=CharityCare

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Firebase Configuration (Push Notifications)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com

# Payment Gateways
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxx
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
CBE_API_KEY=your_cbe_api_key
TELEBIRR_API_KEY=your_telebirr_api_key

# AWS S3 Configuration
AWS_ACCESS_KEY_ID=AKIAXXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=charitycare-media

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Frontend URL (for CORS and email links)
FRONTEND_URL=http://localhost:5174

# File Upload Limits
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,video/mp4
```

### Frontend Configuration

Create `frontend/.env` (optional):

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxx
```

### Vite Proxy Configuration

Edit `frontend/vite.config.js`:

```javascript
export default {
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
};
```

---

## 🚀 Usage

### Starting the Application

#### Development Mode

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

#### Production Mode

```bash
# Build frontend
cd frontend
npm run build

# Start backend
cd backend
npm start
```

### Default Admin Account

After seeding the database:

```
Email: admin@charitycare.org
Password: Admin@123
Role: admin
```

### Test Storekeeper Account

For testing inventory management:

```
Email: storekeeper@charitycare.org
Password: Storekeeper@123
Role: storekeeper
```

### User Roles

| Role | Permissions | Access Level |
|------|-------------|--------------|
| **Admin** | Full system access, user management, content management, all features | Admin Panel (AdminLayout) |
| **Staff** | Children management, inventory, reports, donations, operations | Admin Panel (AdminLayout) |
| **Storekeeper** | Inventory management, stock transfers, consumption tracking, reports | Admin Panel (AdminLayout) |
| **Donor** | View children profiles, make donations, view donation history | Public Pages (MainLayout) |

**Note**: Admin, Staff, and Storekeeper roles all use the admin panel with role-based permission restrictions.

---

## 📚 API Documentation

### Base URL

```
http://localhost:8000/api/v1
```

### Authentication

All protected endpoints require JWT token in header:

```
Authorization: Bearer <your_jwt_token>
```

### Endpoints Overview

#### Authentication (`/auth`)

```http
POST   /auth/register                    # Register new user
POST   /auth/login                       # Login user
POST   /auth/logout                      # Logout user
POST   /auth/request-password-reset      # Request password reset
POST   /auth/reset-password              # Reset password
GET    /auth/verify-email/:token         # Verify email
POST   /auth/refresh-token               # Refresh access token
```

#### Users (`/users`)

```http
GET    /users                            # List all users (admin)
GET    /users/:id                        # Get user by ID
PUT    /users/:id                        # Update user
DELETE /users/:id                        # Delete user (admin)
GET    /users/profile                    # Get current user profile
PUT    /users/profile                    # Update current user profile
```

#### Children (`/children`)

```http
GET    /children                         # List all children
POST   /children                         # Create child (staff/admin)
GET    /children/:id                     # Get child by ID
PUT    /children/:id                     # Update child (staff/admin)
DELETE /children/:id                     # Delete child (admin)
GET    /children/:id/progress            # Get child progress notes
POST   /children/:id/progress            # Add progress note
```

#### Donations (`/donations`)

```http
GET    /donations                        # List all donations
POST   /donations                        # Create donation
GET    /donations/:id                    # Get donation by ID
PUT    /donations/:id                    # Update donation status
POST   /donations/webhook/stripe         # Stripe webhook
GET    /donations/receipt/:id            # Download receipt (PDF)
GET    /donations/my-donations           # Get current user donations
```

#### Inventory (`/inventory`)

```http
GET    /inventory                        # List inventory items (all roles)
POST   /inventory                        # Create item (admin/staff/storekeeper)
GET    /inventory/:id                    # Get item by ID (all roles)
PUT    /inventory/:id                    # Update item (admin/staff/storekeeper)
DELETE /inventory/:id                    # Delete item (admin only)
POST   /inventory/:id/transaction        # Add transaction (admin/staff/storekeeper)
GET    /inventory/statistics             # Get inventory stats (all roles)
GET    /inventory/low-stock              # Get low stock items (all roles)
```

#### Stock Transfers (`/stock-transfers`)

```http
POST   /stock-transfers/:id/transfer     # Transfer stock (admin/staff/storekeeper)
GET    /stock-transfers/:id/history      # Get transfer history (all roles)
GET    /stock-transfers/history/all      # Get all transfers (admin/staff/storekeeper)
GET    /stock-transfers/statistics       # Get transfer stats (admin/staff/storekeeper)
POST   /stock-transfers/bulk-transfer    # Bulk transfer (admin/staff/storekeeper)
```

#### Consumption (`/consumption`)

```http
POST   /consumption                      # Record consumption (admin/staff/storekeeper)
GET    /consumption                      # List consumption (all roles)
GET    /consumption/statistics           # Get stats (all roles)
GET    /consumption/today                # Today's consumption (all roles)
GET    /consumption/item/:id             # By item (all roles)
DELETE /consumption/:id                  # Delete record (admin/staff/storekeeper)
```

#### Reports (`/reports`)

```http
GET    /reports/analytics                # Real-time dashboard analytics
GET    /reports/donations                # Donation reports with filters
GET    /reports/children                 # Children reports with statistics
GET    /reports/users                    # User reports by role/status
GET    /reports/export/donations         # Export donations (CSV/Excel)
GET    /reports/export/children          # Export children data (CSV/Excel)
GET    /reports/export/users             # Export user data (CSV/Excel)
GET    /reports/export/daily-reports     # Export daily reports (CSV/Excel)
```

#### Daily Reports (`/daily-reports`)

```http
GET    /daily-reports                    # List daily reports with filters
POST   /daily-reports                    # Create new daily report
GET    /daily-reports/:id                # Get specific daily report
PUT    /daily-reports/:id                # Update daily report
DELETE /daily-reports/:id                # Delete daily report
GET    /daily-reports/child/:childId     # Get reports for specific child
GET    /daily-reports/statistics         # Get daily reports statistics
```

### Request Examples

#### Register User

```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "role": "donor",
    "phone": "+1234567890"
  }'
```

#### Login

```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

#### Create Donation

```bash
curl -X POST http://localhost:8000/api/v1/donations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{
    "amount": 100.00,
    "currency": "USD",
    "payment_method": "stripe",
    "child_id": "uuid-here",
    "notes": "Monthly donation"
  }'
```

---

## 🗄️ Database Schema

### Core Tables

#### users
```sql
- id (UUID, PK)
- role (VARCHAR) - admin, staff, storekeeper, donor, beneficiary
- name (VARCHAR)
- email (VARCHAR, UNIQUE)
- phone (VARCHAR)
- password_hash (VARCHAR)
- is_verified (BOOLEAN)
- status (VARCHAR) - active, blocked, pending
- two_factor_enabled (BOOLEAN)
- profile_photo (VARCHAR)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### children
```sql
- id (UUID, PK)
- name (VARCHAR)
- dob (DATE)
- gender (VARCHAR)
- health_status (TEXT)
- education_status (TEXT)
- profile_photo (VARCHAR)
- progress_notes (JSON)
- background_story (TEXT)
- special_needs (TEXT)
- status (VARCHAR) - active, adopted, fostered, inactive
- created_by (UUID, FK → users)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### donations
```sql
- id (UUID, PK)
- donor_id (UUID, FK → users)
- child_id (UUID, FK → children)
- amount (DECIMAL)
- currency (VARCHAR)
- payment_method (VARCHAR)
- status (VARCHAR) - pending, completed, failed, refunded
- transaction_id (VARCHAR, UNIQUE)
- is_recurring (BOOLEAN)
- receipt_url (VARCHAR)
- donor_name (VARCHAR)
- donor_email (VARCHAR)
- donation_type (VARCHAR)
- created_at (TIMESTAMP)
```

### Additional Tables

- `content` - News, events, announcements
- `foster_requests` - Adoption/foster requests
- `notifications` - User notifications
- `audit_logs` - System audit trail
- `inventory` - Stock management
- `expenses` - Financial expenses
- `sponsorships` - Child sponsorships
- `attendance` - Staff/children attendance
- `daily_reports` - Daily operations and child care reports
- `caregivers` - Staff management
- `adopters` - Adopter profiles
- `donors` - Donor management
- `stock_transfers` - Inventory transfers
- `consumption` - Resource consumption

#### daily_reports
```sql
- id (UUID, PK)
- child_id (UUID, FK → children)
- report_date (DATE)
- food (TEXT)
- health (TEXT)
- activities (TEXT)
- mood (VARCHAR) - happy, neutral, sad
- note (TEXT)
- created_by (UUID, FK → users)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- UNIQUE(child_id, report_date)
```

---

## 📸 Screenshots

### Dashboard
![Admin Dashboard](docs/screenshots/dashboard.png)
*Modern admin dashboard with real-time analytics*

### Children Management
![Children Management](docs/screenshots/children.png)
*Comprehensive child profile management*

### Donation Tracking
![Donations](docs/screenshots/donations.png)
*Track and manage all donations*

### Inventory Management
![Inventory](docs/screenshots/inventory.png)
*Stock tracking and management*

---

## 🔒 Security

### Best Practices Implemented

- ✅ **JWT Authentication** with short-lived access tokens
- ✅ **Password Hashing** using bcrypt (12 rounds)
- ✅ **Rate Limiting** to prevent brute force attacks
- ✅ **CORS** configuration for allowed origins
- ✅ **Helmet.js** for secure HTTP headers
- ✅ **Input Validation** using express-validator
- ✅ **SQL Injection Protection** via Prisma ORM
- ✅ **XSS Protection** through input sanitization
- ✅ **CSRF Protection** with token validation
- ✅ **Audit Logging** for all critical actions
- ✅ **Environment Variables** for sensitive data
- ✅ **HTTPS** enforcement in production
- ✅ **File Upload Validation** (type, size limits)

### Security Checklist

- [ ] Change default JWT secrets
- [ ] Use strong database passwords
- [ ] Enable HTTPS in production
- [ ] Configure firewall rules
- [ ] Regular security audits
- [ ] Keep dependencies updated
- [ ] Implement backup strategy
- [ ] Monitor audit logs
- [ ] Set up intrusion detection
- [ ] Regular penetration testing

---

## 🔧 Troubleshooting

### Common Issues & Solutions

#### Backend Issues

**Port 8000 already in use:**
```bash
# Find and kill process using port 8000
netstat -ano | findstr :8000
taskkill /PID <process_id> /F

# Or use a different port
PORT=8001 npm start
```

**Prisma Client errors:**
```bash
# Regenerate Prisma client
npx prisma generate

# Reset database (development only)
npx prisma migrate reset

# Push schema changes
npx prisma db push
```

**Database connection failed:**
```bash
# Check PostgreSQL service
pg_ctl status

# Verify database exists
psql -U postgres -l

# Test connection
psql -U postgres -d charitycare -c "SELECT 1;"
```

**Role permission errors:**
```bash
# Verify user role in database
psql -U postgres -d charitycare -c "SELECT email, role, status FROM users WHERE email = 'storekeeper@charitycare.org';"

# Update user role if needed
node scripts/update-user-role.js storekeeper@charitycare.org storekeeper

# Create storekeeper user if missing
node scripts/create-storekeeper-user.js
```

#### Frontend Issues

**Port 5173/5174 in use:**
- Vite automatically finds the next available port
- Check console output for the actual port being used

**API connection errors:**
```bash
# Verify backend is running
curl http://localhost:8000/health

# Check CORS configuration in backend
# Ensure FRONTEND_URL matches your frontend port
```

**Build errors:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

#### Database Issues

**Migration errors:**
```bash
# Check migration status
npx prisma migrate status

# Apply pending migrations
npx prisma migrate deploy

# Create new migration
npx prisma migrate dev --name <migration_name>
```

**Schema sync issues:**
```bash
# Pull current database schema
npx prisma db pull

# Push schema changes without migration
npx prisma db push
```

### Performance Tips

1. **Database Optimization:**
   - Ensure proper indexes are created
   - Use pagination for large datasets
   - Optimize Prisma queries with `select` and `include`

2. **Frontend Optimization:**
   - Use React Query for caching
   - Implement lazy loading for routes
   - Optimize bundle size with code splitting

3. **Backend Optimization:**
   - Enable compression middleware
   - Use connection pooling for database
   - Implement proper error handling

---

## 🧪 Testing

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Coverage report
npm test -- --coverage
```

### Test Structure

```
backend/
  tests/
    unit/
      controllers/
      services/
      utils/
    integration/
      api/
      database/
    e2e/
      auth.test.js
      donations.test.js
```

---

## 🚢 Deployment

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

### Manual Deployment

#### Backend (Node.js)

```bash
# Build (if using TypeScript)
npm run build

# Start with PM2
pm2 start src/app.js --name charitycare-backend

# Monitor
pm2 monit
```

#### Frontend (Static Files)

```bash
# Build for production
npm run build

# Deploy to Nginx/Apache
cp -r dist/* /var/www/charitycare/
```

### Environment-Specific Configuration

#### Production

```env
NODE_ENV=production
PORT=8000
FRONTEND_URL=https://charitycare.org
DB_HOST=production-db-host
```

#### Staging

```env
NODE_ENV=staging
PORT=8001
FRONTEND_URL=https://staging.charitycare.org
```

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### How to Contribute

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

### Code Style

- Follow **ESLint** configuration
- Use **Prettier** for formatting
- Write **meaningful commit messages**
- Add **tests** for new features
- Update **documentation**
- **Test role permissions** when adding new features
- **Update role constants** when modifying access control

### Pull Request Process

1. Update README.md with details of changes
2. Update API documentation if needed
3. Ensure all tests pass
4. Request review from maintainers
5. Squash commits before merging

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 CharityCare

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 💬 Support

### Get Help

- 📧 **Email**: support@charitycare.org
- 💬 **Discord**: [Join our community](https://discord.gg/charitycare)
- 📖 **Documentation**: [docs.charitycare.org](https://docs.charitycare.org)
- 🐛 **Issues**: [GitHub Issues](https://github.com/yourusername/charitycare/issues)

### FAQ

**Q: How do I reset the admin password?**
```bash
cd backend
npm run reset-admin-password
```

**Q: How do I backup the database?**
```bash
pg_dump -U postgres charitycare > backup.sql
```

**Q: How do I restore the database?**
```bash
psql -U postgres charitycare < backup.sql
```

**Q: How do I add a new payment gateway?**
See [Payment Integration Guide](docs/payment-integration.md)

---

## 🙏 Acknowledgments

- **React Team** - For the amazing framework
- **Prisma Team** - For the excellent ORM
- **Tailwind CSS** - For the utility-first CSS framework
- **All Contributors** - For making this project better

---

## 📊 Project Stats

![GitHub stars](https://img.shields.io/github/stars/yourusername/charitycare?style=social)
![GitHub forks](https://img.shields.io/github/forks/yourusername/charitycare?style=social)
![GitHub issues](https://img.shields.io/github/issues/yourusername/charitycare)
![GitHub pull requests](https://img.shields.io/github/issues-pr/yourusername/charitycare)

---

## 🗺️ Roadmap

### Version 1.0 (Current)
- ✅ Core functionality
- ✅ Authentication & authorization
- ✅ Children management
- ✅ Donation tracking
- ✅ Inventory management
- ✅ Reporting & analytics

### Version 1.1 (Planned)
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] AI-powered insights
- [ ] Multi-language support
- [ ] Blockchain donation tracking
- [ ] Video call integration

### Version 2.0 (Future)
- [ ] Microservices architecture
- [ ] GraphQL API
- [ ] Real-time collaboration
- [ ] Advanced AI features
- [ ] IoT device integration

---

## 📞 Contact

**Project Maintainer**: Ibrahim

- GitHub: [@yourusername](https://github.com/yourusername)
- Email: ibrahim@charitycare.org
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

---

<div align="center">

**Made with ❤️ by the CharityCare Team**

[⬆ Back to Top](#-charitycare---charity-management-system)

</div>
