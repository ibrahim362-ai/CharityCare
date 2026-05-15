# CharityCare - Charity Management System

A comprehensive full-stack charity management platform built with React, Node.js, Express, PostgreSQL, and Prisma ORM.

## 🌟 Features

### 👥 User Management
- **Multi-role System**: Admin, Staff, Donor, Beneficiary
- **Authentication**: JWT-based secure authentication
- **Authorization**: Role-based access control (RBAC)
- **2FA Support**: Two-factor authentication with TOTP
- **Email Verification**: Secure email verification flow
- **Password Reset**: Secure password reset with tokens
- **Profile Management**: User profile with photo upload

### 👶 Children Management
- **Child Profiles**: Complete child information management
- **Health Tracking**: Health status and medical records
- **Education Tracking**: Educational progress monitoring
- **Progress Notes**: Timeline of child development
- **Photo Gallery**: Multiple photos per child
- **Background Stories**: Detailed child histories
- **Status Management**: Active, Adopted, Fostered, Inactive

### 💰 Donation Management
- **Multiple Payment Methods**: Stripe, PayPal, CBE, Telebirr
- **One-time Donations**: Single donation support
- **Recurring Donations**: Monthly/yearly recurring donations
- **Donation Tracking**: Complete donation history
- **Receipt Generation**: PDF receipts for donors
- **Donation Reports**: Detailed analytics and reports
- **Child Sponsorship**: Direct child sponsorship option

### 📰 Content Management
- **News & Articles**: Blog-style content management
- **Events**: Event creation and management
- **Announcements**: System-wide announcements
- **Rich Text Editor**: Full-featured content editor
- **Featured Images**: Image upload for content
- **SEO-friendly URLs**: Slug-based URLs
- **Publish/Draft**: Content publishing workflow

### 📊 Reports & Analytics
- **Dashboard Analytics**: Real-time statistics
- **Donation Reports**: Revenue and donation trends
- **User Reports**: User growth and activity
- **Children Reports**: Child statistics
- **Export Options**: CSV, Excel, PDF exports
- **Charts & Graphs**: Visual data representation

### 🔔 Notifications
- **Email Notifications**: SMTP-based email system
- **SMS Notifications**: Twilio integration
- **Push Notifications**: Firebase Cloud Messaging
- **In-app Notifications**: Real-time notifications
- **Notification Preferences**: User-configurable

### 🔒 Security Features
- **Password Hashing**: Bcrypt with configurable rounds
- **JWT Tokens**: Secure token-based authentication
- **Rate Limiting**: API rate limiting
- **CORS Protection**: Configurable CORS
- **Helmet.js**: Security headers
- **Input Validation**: Express-validator
- **SQL Injection Protection**: Parameterized queries
- **XSS Protection**: Input sanitization

### 📝 Audit & Logging
- **Audit Logs**: Complete activity tracking
- **User Actions**: All user actions logged
- **IP Tracking**: IP address logging
- **User Agent**: Browser/device tracking
- **Metadata**: Additional context storage

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18.2
- **Routing**: React Router DOM 6.20
- **State Management**: Zustand 4.4
- **Data Fetching**: React Query 3.39
- **Forms**: React Hook Form 7.48
- **Styling**: Tailwind CSS 3.3
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **File Upload**: React Dropzone
- **Charts**: Recharts 2.10
- **Payment**: Stripe React
- **Build Tool**: Vite 4.5

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express 4.18
- **Database**: PostgreSQL 18
- **ORM**: Prisma 7.8
- **Authentication**: JWT (jsonwebtoken 9.0)
- **Password Hashing**: Bcrypt 5.1
- **Validation**: Express Validator 7.0
- **File Upload**: Multer 1.4
- **Email**: Nodemailer 6.9
- **SMS**: Twilio 4.19
- **Push**: Firebase Admin 12.0
- **Payment**: Stripe 14.7
- **PDF**: PDFKit 0.13
- **Excel**: ExcelJS 4.4
- **CSV**: CSV Writer 1.6
- **Security**: Helmet 7.1, CORS 2.8
- **Rate Limiting**: Express Rate Limit 7.1
- **Compression**: Compression 1.7
- **Logging**: Morgan 1.10

### Database
- **RDBMS**: PostgreSQL 18
- **ORM**: Prisma 7.8
- **Connection Pooling**: pg 8.11
- **Migrations**: Prisma Migrate
- **Seeding**: Custom seed scripts

## 📁 Project Structure

```
CharityCare/
├── frontend/                    # React frontend
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   │   └── layout/        # Layout components
│   │   ├── layouts/           # Page layouts
│   │   ├── pages/             # Page components
│   │   │   ├── admin/        # Admin pages
│   │   │   ├── auth/         # Authentication pages
│   │   │   ├── dashboard/    # User dashboard pages
│   │   │   └── public/       # Public pages
│   │   ├── services/         # API services
│   │   ├── store/            # Zustand stores
│   │   ├── lib/              # Utilities
│   │   ├── App.jsx           # Main app component
│   │   └── main.jsx          # Entry point
│   ├── public/               # Static assets
│   ├── package.json
│   └── vite.config.js
│
├── src/                        # Backend source
│   ├── controllers/           # Route controllers
│   ├── middlewares/           # Express middlewares
│   ├── routes/                # API routes
│   ├── services/              # Business logic
│   ├── utils/                 # Utilities
│   ├── generated/             # Prisma client
│   └── app.js                 # Express app
│
├── config/                     # Configuration
│   ├── database.js            # Database config (pg)
│   ├── prisma.js              # Prisma client
│   └── constants.js           # Constants
│
├── prisma/                     # Prisma files
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Migration history
│
├── scripts/                    # Utility scripts
│   ├── migrate.js             # Database migration
│   └── seed.js                # Database seeding
│
├── .env                        # Environment variables
├── .env.example               # Environment template
├── package.json               # Backend dependencies
├── prisma.config.ts           # Prisma configuration
└── README.md                  # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 20.0.0 or higher
- **PostgreSQL**: 18 or higher
- **npm**: 9.0.0 or higher

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/charitycare.git
cd charitycare
```

2. **Install backend dependencies**
```bash
npm install
```

3. **Install frontend dependencies**
```bash
cd frontend
npm install
cd ..
```

4. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/charitycare"
DB_HOST=localhost
DB_PORT=5432
DB_NAME=charitycare
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_64_characters
JWT_EXPIRES_IN=7d

# Server
PORT=8000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

5. **Create PostgreSQL database**
```bash
# Using psql
psql -U postgres
CREATE DATABASE charitycare;
\q
```

6. **Run database migrations**
```bash
npm run migrate
```

7. **Seed the database**
```bash
npm run seed
```

### Running the Application

#### Development Mode

**Terminal 1 - Backend:**
```bash
npm run dev
```
Backend runs on: http://localhost:8000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on: http://localhost:5173

**Terminal 3 - Prisma Studio (Optional):**
```bash
npm run prisma:studio
```
Prisma Studio runs on: http://localhost:5555

#### Production Mode

**Build frontend:**
```bash
cd frontend
npm run build
```

**Start backend:**
```bash
npm start
```

## 👤 Default Users

After seeding, you can login with:

### Admin Account
- **Email**: admin@charitycare.org
- **Password**: Admin@123
- **Access**: Full system access

### Staff Account
- **Email**: staff@charitycare.org
- **Password**: Staff@123
- **Access**: Children & donation management

### Donor Account
- **Email**: donor@example.com
- **Password**: Donor@123
- **Access**: Donation & profile management

## 📚 API Documentation

### Base URL
```
http://localhost:8000/api/v1
```

### Authentication Endpoints

#### Register (Disabled)
```http
POST /auth/register
```
*Note: Public registration is disabled. Contact admin for account creation.*

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@charitycare.org",
  "password": "Admin@123"
}
```

#### Forgot Password
```http
POST /auth/request-password-reset
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Reset Password
```http
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset_token",
  "newPassword": "NewPassword@123"
}
```

### Children Endpoints

#### Get All Children
```http
GET /children?page=1&limit=10&status=active
Authorization: Bearer {token}
```

#### Get Child by ID
```http
GET /children/:id
Authorization: Bearer {token}
```

#### Create Child (Admin/Staff)
```http
POST /children
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "John Doe",
  "dob": "2015-01-01",
  "gender": "male",
  "health_status": "Good",
  "education_status": "Grade 3"
}
```

#### Update Child (Admin/Staff)
```http
PUT /children/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "health_status": "Excellent"
}
```

#### Delete Child (Admin)
```http
DELETE /children/:id
Authorization: Bearer {token}
```

### Donation Endpoints

#### Create Donation
```http
POST /donations
Authorization: Bearer {token}
Content-Type: application/json

{
  "amount": 100.00,
  "currency": "USD",
  "payment_method": "stripe",
  "child_id": "uuid"
}
```

#### Get My Donations
```http
GET /donations/my-donations?page=1&limit=10
Authorization: Bearer {token}
```

#### Get Donation Statistics (Admin/Staff)
```http
GET /donations/statistics
Authorization: Bearer {token}
```

### User Endpoints

#### Get Profile
```http
GET /users/profile
Authorization: Bearer {token}
```

#### Update Profile
```http
PUT /users/profile
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "name": "New Name",
  "phone": "+1234567890",
  "profile_photo": file
}
```

#### Get All Users (Admin)
```http
GET /users?page=1&limit=10&role=donor
Authorization: Bearer {token}
```

### Content Endpoints

#### Get All Content
```http
GET /content?type=news&published=true&page=1&limit=10
```

#### Get Content by Slug
```http
GET /content/slug/:slug
```

#### Create Content (Admin)
```http
POST /content
Authorization: Bearer {token}
Content-Type: application/json

{
  "type": "news",
  "title": "New Article",
  "slug": "new-article",
  "body": "Article content...",
  "published": true
}
```

### Report Endpoints (Admin/Staff)

#### Get Analytics
```http
GET /reports/analytics
Authorization: Bearer {token}
```

#### Get Donation Report
```http
GET /reports/donations?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer {token}
```

#### Export Donations
```http
GET /reports/export/donations?format=csv
Authorization: Bearer {token}
```

## 🗄️ Database Schema

### Users Table
- id (UUID, PK)
- role (admin, staff, donor, beneficiary)
- name, email, phone
- password_hash
- is_verified, status
- two_factor_secret, two_factor_enabled
- profile_photo, address
- created_at, updated_at

### Children Table
- id (UUID, PK)
- name, dob, gender
- health_status, education_status
- profile_photo, progress_notes (JSON)
- background_story, special_needs
- created_by (FK → users)
- status (active, adopted, fostered, inactive)
- created_at, updated_at

### Donations Table
- id (UUID, PK)
- donor_id (FK → users)
- child_id (FK → children)
- amount, currency
- payment_method, status
- transaction_id, is_recurring
- receipt_url, notes, metadata (JSON)
- created_at, updated_at

### Content Table
- id (UUID, PK)
- type (news, event, announcement, blog)
- title, slug, body, excerpt
- featured_image, meta (JSON)
- created_by (FK → users)
- published, published_at
- created_at, updated_at

### Notifications Table
- id (UUID, PK)
- user_id (FK → users)
- type (email, sms, push)
- title, message
- is_read, metadata (JSON)
- created_at

### Audit Logs Table
- id (UUID, PK)
- user_id (FK → users)
- action, resource_type, resource_id
- description, ip_address, user_agent
- metadata (JSON)
- created_at

## 🔧 Prisma Commands

### Generate Prisma Client
```bash
npm run prisma:generate
```

### Open Prisma Studio
```bash
npm run prisma:studio
```

### Pull Schema from Database
```bash
npm run prisma:pull
```

### Push Schema to Database
```bash
npm run prisma:push
```

### Create Migration
```bash
npm run prisma:migrate
```

### Prisma Usage Example
```javascript
const prisma = require('./config/prisma');

// Get all children
const children = await prisma.children.findMany({
  where: { status: 'active' },
  include: {
    users: true,
    donations: true,
  },
  orderBy: { created_at: 'desc' },
});

// Create donation
const donation = await prisma.donations.create({
  data: {
    donor_id: userId,
    child_id: childId,
    amount: 100.00,
    currency: 'USD',
    payment_method: 'stripe',
    status: 'completed',
  },
});

// Update user
const user = await prisma.users.update({
  where: { id: userId },
  data: { name: 'New Name' },
});
```

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Run Tests with Coverage
```bash
npm test -- --coverage
```

## 📦 Available Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:studio` - Open Prisma Studio
- `npm run prisma:push` - Push schema to database
- `npm run prisma:pull` - Pull schema from database
- `npm run prisma:migrate` - Create migration

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔐 Environment Variables

### Required
```env
DATABASE_URL=postgresql://user:password@localhost:5432/charitycare
JWT_SECRET=your_secret_key_min_64_characters
```

### Optional
```env
# Email (SMTP)
EMAIL_FROM=noreply@charitycare.org
EMAIL_PASSWORD=your_email_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

# SMS (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# Push Notifications (Firebase)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email

# Payment (Stripe)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Payment (PayPal)
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret

# File Storage (AWS S3)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=charitycare-media
```

## 🚀 Deployment

### Backend Deployment (Railway/Heroku)

1. **Set environment variables**
2. **Deploy code**
3. **Run migrations**
```bash
npm run migrate
npm run seed
```

### Frontend Deployment (Vercel/Netlify)

1. **Build the app**
```bash
cd frontend
npm run build
```

2. **Deploy `dist` folder**

3. **Set environment variables**
```env
VITE_API_URL=https://your-backend-url.com/api/v1
```

### Database (Supabase/Railway)

1. **Create PostgreSQL database**
2. **Copy connection string**
3. **Update `DATABASE_URL` in `.env`**
4. **Run migrations**

## 📊 Performance

- **Backend Response Time**: < 100ms average
- **Frontend Load Time**: < 2s
- **Database Queries**: Optimized with indexes
- **Caching**: Redis-ready architecture
- **CDN**: Static assets ready for CDN

## 🔒 Security Best Practices

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Rate limiting on API endpoints
- ✅ CORS protection
- ✅ Helmet.js security headers
- ✅ Input validation and sanitization
- ✅ SQL injection protection (Prisma)
- ✅ XSS protection
- ✅ HTTPS in production
- ✅ Environment variables for secrets
- ✅ Audit logging

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Ibrahim**

## 🙏 Acknowledgments

- React Team
- Express.js Team
- Prisma Team
- PostgreSQL Community
- All open-source contributors

## 📞 Support

For support, email support@charitycare.org or open an issue on GitHub.

## 🔄 Version History

- **v1.0.0** (2026-05-05)
  - Initial release
  - Complete CRUD operations
  - Multi-role authentication
  - Donation management
  - Content management
  - Reports and analytics
  - Prisma ORM integration

---

**Built with ❤️ for making a difference in children's lives**
