# MediQueue Pro - Hospital Queue Management System

A modern, full-stack MERN application for managing hospital queues with **17 categorized medical services**, real-time updates, and a beautiful, intuitive interface.

## 🌟 Features

### 🎯 NEW: Landing Page with Role Selection
- **Choose Your Path** - Select Admin or Patient role before login
- **Visual Role Cards** - Beautiful gradient cards with feature lists
- **No Manual Navigation** - Automatic routing based on selected role
- **Admin Validation** - Security check prevents unauthorized admin access

### User Features
- **📱 Categorized Service Selection** - Browse 17 medical services organized in 5 categories
- **🎫 Digital Queue Tickets** - Get instant queue tickets with estimated wait times
- **📊 Live Queue Status** - Real-time position updates without refresh
- **⏱️ Wait Time Estimates** - Know exactly how long you'll wait
- **✨ Beautiful Modern UI** - Gradient designs, smooth animations, collapsible categories

### Admin Features
- **🏪 Counter Management** - Create and manage service counters
- **👨‍⚕️ Service Administration** - Add/edit services with categories and icons
- **📢 Queue Operations** - Call next, complete, or mark tickets as no-show
- **📊 Live Dashboard** - Monitor all counters and their status in real-time
- **⚡ Real-Time Updates** - Socket.io powered instant updates

### System Features
- **🔄 Real-Time Communication** - Socket.io for instant queue updates
- **🎨 Category-Based Organization** - 5 medical service categories
- **💊 17 Medical Services** - Comprehensive hospital service coverage
- **🔐 JWT Authentication** - Secure user and admin access
- **📱 Responsive Design** - Works on all devices

## 🏥 Service Categories

### Consultations (5 services)
- 👨‍⚕️ General Physician
- 🩺 Specialist Consultation
- 👶 Pediatrics
- 💆 Dermatology
- ❤️ Cardiology

### Diagnostics (5 services)
- 🦴 X-Ray
- 💉 Blood Test
- 📈 ECG
- 🔊 Ultrasound
- 🧲 MRI Scan

### Pharmacy (2 services)
- 💊 Medicine Collection
- 📋 Prescription Verification

### Emergency (1 service)
- 🚑 Emergency Care

### Administration (4 services)
- 📝 Patient Registration
- 💳 Billing & Payment
- 🏥 Insurance Claims
- 📂 Medical Records

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Utility-first styling
- **Socket.io Client** - Real-time updates
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (Running locally or remote)
- npm or yarn

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Queue_Pro
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create `.env` file:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart_queue_db
JWT_SECRET=supersecretkey123
```

**Seed the database with hospital services:**
```bash
node seedServices.js
```

Expected output:
```
✅ Connected to MongoDB
✅ Successfully seeded 17 hospital services!

📊 Services by Category:
   Consultations: 5 services
   Diagnostics: 5 services
   Pharmacy: 2 services
   Emergency: 1 service
   Administration: 4 services
```

**Start the backend server:**
```bash
npm run dev
```
Server runs on: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```
Client runs on: `http://localhost:5173`

## 📖 Usage Guide

### New User Flow (with Landing Page)

#### First Time Users
1. **Navigate to** `http://localhost:5173`
2. **Choose Your Role**:
   - Click **"Continue as Patient →"** for medical appointments
   - Click **"Continue as Admin →"** for administrative access
3. **Login or Register**:
   - Login if you have an account
   - Click "Register here" to create new account
4. **Automatic Routing**:
   - Patients → User Dashboard with services
   - Admins → Admin Dashboard with controls

### For Patients/Users

1. **Landing Page** - Click "Continue as Patient"
2. **Login/Register** - Enter credentials (blue gradient theme)
3. **Browse Services** - View all medical services by category
4. **Expand Categories** - Click category headers to expand/collapse
5. **Get Ticket** - Click "Get Ticket" on your desired service
6. **Track Status** - View your position, estimated wait time, and ticket status
7. **Live Updates** - Watch your queue position update in real-time

### For Admin/Staff

1. **Navigate to** `http://localhost:5173/admin`
2. **Login** with admin credentials
3. **Create Services** (if needed):
   - Enter service name and prefix
   - Add description
   - Select category and icon
   - Set estimated service time
4. **Create Counters**:
   - Name the counter (e.g., "Desk 1")
   - Assign multiple services
5. **Operate Queue**:
   - Select your counter
   - Click "Call Next" to serve the next patient
   - Mark tickets as "Complete" or "No Show"

### Creating an Admin User

**Option 1: Promote existing user via script**
```bash
cd server
node promote-admin.js
```
Follow the prompts to enter user email.

**Option 2: Manually in MongoDB**
Update user document: `{ role: 'admin' }`

## 🎨 UI Features

### Modern Design Elements
- **Gradient Backgrounds** - Beautiful blue/indigo gradients
- **Category Color Coding** - Each category has unique gradient colors
- **Smooth Animations** - Hover effects, transitions, and micro-animations
- **Interactive Cards** - Service cards with hover effects and shadows
- **Collapsible Sections** - Expandable category panels
- **Responsive Layout** - Mobile-friendly grid system

### Color Scheme
- **Consultations**: Blue → Indigo
- **Diagnostics**: Purple → Pink
- **Pharmacy**: Green → Teal
- **Emergency**: Red → Orange
- **Administration**: Gray → Slate

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Queue Management
- `POST /api/queue/ticket` - Book a ticket
- `GET /api/queue/status/:serviceId` - Get queue status
- `GET /api/queue/services` - Get all services
- `GET /api/queue/services/categories` - Get services by category

### Admin (Protected)
- `POST /api/admin/services` - Create service
- `POST /api/admin/counters` - Create counter
- `GET /api/admin/counters` - Get all counters
- `POST /api/queue/next` - Call next ticket
- `PUT /api/queue/ticket/:id` - Update ticket status

## 📡 Real-Time Events

### Socket.io Events
- `queue_update` - Emitted when queue status changes
  - Payload: `{ serviceId, type: 'new_ticket' | 'status_change' }`
- Clients automatically receive updates when:
  - New tickets are booked
  - Tickets are called/served
  - Tickets are completed

## 🗂️ Project Structure

```
Queue_Pro/
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # Context providers (Auth)
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utilities (API client)
│   │   └── App.jsx        # Main app component
│   └── package.json
│
├── server/                # Backend Node.js app
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Auth middleware
│   ├── models/           # Mongoose models
│   ├── routes/           # Express routes
│   ├── seedServices.js   # Database seeder
│   └── server.js         # Entry point
│
└── README.md
```

## 🔒 Security

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt encryption
- **Protected Routes** - Middleware-based access control
- **Role-Based Access** - Admin vs User permissions

## 🚀 Production Deployment

### Environment Variables
Set these in production:
```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<strong-random-secret>
NODE_ENV=production
```

### Build Frontend
```bash
cd client
npm run build
```

### Serve Static Files
Update `server.js` to serve built React app in production.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

## 👨‍💻 Developed With

This modern queue management system was built with:
- ❤️ Passion for great UX
- ⚡ Focus on performance
- 🎨 Eye for beautiful design
- 🔧 Best coding practices

---

**MediQueue Pro** - Modern Queue Management for Modern Healthcare 🏥
