# 📁 Project File Guide

## Root Level Files

| File | Purpose |
|------|---------|
| `package.json` | Node.js dependencies and scripts |
| `schema.sql` | MySQL database schema and table definitions |
| `.env.example` | Environment variables template |
| `README.md` | **START HERE** - Main documentation |
| `QUICKSTART.md` | Fast setup guide (5 minutes) |
| `FEATURES.md` | Complete features list |
| `ARCHITECTURE.md` | System design and architecture |

---

## Backend Directory `/backend/`

### Main Files

| File | Purpose | Lines |
|------|---------|-------|
| `server.js` | Express app initialization and middleware setup | ~25 |
| `config/db.js` | MySQL connection pool configuration | ~12 |
| `middleware/authMiddleware.js` | JWT verification and role-based access control | ~25 |

### Routes (`/routes/`)

| File | Purpose | Endpoints |
|------|---------|-----------|
| `auth.js` | User authentication | POST /login, POST /seed |
| `student.js` | Student management CRUD + analytics | GET /, POST /, PUT /:id, DELETE /:id, GET /profile, GET /analytics/* |
| `attendance.js` | Attendance marking and tracking | POST /mark, GET /date/:date, GET /my-stats, GET /today-present |
| `performance.js` | Marks entry, grading, and analytics | POST /marks, GET /my-analytics, GET /class-stats, GET /all-marks |
| `export.js` | Excel and PDF export functionality | GET /excel, GET /pdf/marksheet, GET /excel/attendance |

---

## Frontend Directory `/frontend/public/`

### Core HTML & Assets

| File | Purpose |
|------|---------|
| `index.html` | Main SPA shell with script loading |
| `css/style.css` | All styling (CSS variables, responsive design, components) |

### JavaScript Services (`/js/`)

| File | Purpose | Key Functions |
|------|---------|----------------|
| `api.js` | API client wrapper for all backend calls | `request()`, `login()`, `getStudents()`, `markAttendance()`, etc. |
| `auth.js` | Authentication state management | `login()`, `logout()`, `isLoggedIn()`, `isTeacher()`, `isStudent()` |
| `router.js` | Client-side routing and UI helpers | `navigate()`, `register()`, `showError()`, `showSuccess()`, `openModal()` |
| `app.js` | App initialization and route registration | `registerRoutes()`, `updateNavbar()`, `initializeApp()` |

### Page Components (`/pages/`)

| File | Role | Description |
|------|------|-------------|
| `login.js` | Public | Login page with demo credentials |
| `teacher-dashboard.js` | Teacher | Main dashboard with statistics and alerts |
| `manage-students.js` | Teacher | Student CRUD operations (Add, Edit, Delete) |
| `attendance.js` | Teacher | Mark daily attendance for students |
| `manage-marks.js` | Teacher | Enter subject marks and grades |
| `class-analytics.js` | Teacher | Class-wide performance analytics |
| `student-dashboard.js` | Student | Personal dashboard overview |
| `my-profile.js` | Student | View profile and attendance history |
| `my-marksheet.js` | Student | Digital marksheet with grades and GPA |
| `my-attendance.js` | Student | Alias for attendance page routing |
| `my-performance.js` | Student | Alias for performance page routing |

---

## Database Schema

### `/schema.sql` Contents

```sql
CREATE TABLE users (
    - Primary user authentication table
    - Stores login credentials and role
    - Used by all system users
)

CREATE TABLE students (
    - Student-specific information
    - Links to users table via user_id
    - Stores academic details and contact info
)

CREATE TABLE attendance (
    - Daily attendance records
    - Links to students via student_id
    - Unique constraint on (student_id, date)
)

CREATE TABLE marks (
    - Exam scores and grades
    - Links to students via student_id
    - Stores subject-wise marks
)
```

---

## Configuration Files

### `.env` (Create from `.env.example`)

```
# Database Connection
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=student_management_system

# Server
PORT=3000

# Security
JWT_SECRET=your_super_secret_key
```

### `package.json` Scripts

```json
"start": "node backend/server.js"    // Start production
"dev": "node backend/server.js"      // Start development
```

---

## Request/Response Flow Examples

### Example 1: Login Request

**Frontend** → `frontend/public/pages/login.js`
```javascript
await api.login(email, password)
```

**Backend** → `backend/routes/auth.js`
```
POST /api/auth/login
Response: { success: true, token, user }
```

**Frontend** → Stored in localStorage, navigates to dashboard

---

### Example 2: Add Student

**Frontend** → `frontend/public/pages/manage-students.js`
```javascript
await api.addStudent(studentData)
```

**Backend** → `backend/routes/student.js`
```
POST /api/student
- Validates data
- Creates user account
- Creates student profile
Response: { success: true, message }
```

---

### Example 3: View Analytics

**Frontend** → `frontend/public/pages/student-dashboard.js`
```javascript
const analytics = await api.getMyAnalytics()
```

**Backend** → `backend/routes/performance.js`
```
GET /api/performance/my-analytics
- Fetches all marks for student
- Calculates grades and GPA
- Analyzes strengths/weaknesses
- Generates prediction
Response: { success: true, marksheet, analytics }
```

---

## Dependencies

### `package.json` Dependencies

```json
{
  "bcryptjs": "Password hashing",
  "cors": "Cross-Origin Resource Sharing",
  "dotenv": "Environment variables",
  "express": "Web framework",
  "exceljs": "Excel file generation",
  "jsonwebtoken": "JWT token management",
  "mysql2": "MySQL database driver",
  "pdfkit": "PDF file generation"
}
```

### Frontend Libraries (CDN)

```html
Chart.js v3.9.1       - Charts and graphs
html2pdf.js           - PDF export (currently unused, using pdfkit)
```

---

## Data Models

### User Model
```javascript
{
  id: int,
  name: string,
  email: string (unique),
  password_hash: string,
  role: 'teacher' | 'student',
  created_at: timestamp
}
```

### Student Model
```javascript
{
  id: int,
  user_id: int (FK),
  roll_number: string (unique),
  registration_number: string (unique),
  department: string,
  semester: string,
  phone: string,
  address: text,
  guardian_name: string
}
```

### Attendance Model
```javascript
{
  id: int,
  student_id: int (FK),
  date: date,
  status: 'present' | 'absent',
  unique: (student_id, date)
}
```

### Marks Model
```javascript
{
  id: int,
  student_id: int (FK),
  subject_name: string,
  exam_category: string,
  full_marks: decimal,
  obtained_marks: decimal,
  date_entered: timestamp
}
```

---

## Code Organization by Feature

### Authentication
- Frontend: `login.js`
- Backend: `auth.js`
- Service: `auth.js`

### Student Management
- Frontend: `manage-students.js`
- Backend: `student.js` (GET /, POST /, PUT /, DELETE /)
- API: `api.js` - `getStudents()`, `addStudent()`, `updateStudent()`, `deleteStudent()`

### Attendance
- Frontend: `attendance.js` (teacher), `my-profile.js` (student)
- Backend: `attendance.js`
- API: `api.js` - `markAttendance()`, `getMyAttendanceStats()`

### Marks & Performance
- Frontend: `manage-marks.js` (teacher), `my-marksheet.js` (student)
- Backend: `performance.js`
- API: `api.js` - `addMarks()`, `getMyAnalytics()`, `getClassStats()`

### Analytics
- Frontend: `class-analytics.js` (teacher), `my-performance.js` (student)
- Backend: `student.js`, `performance.js`
- API: `api.js` - `getToppersFailed()`, `getAverageAttendance()`

### Export
- Frontend: Export buttons in dashboards
- Backend: `export.js`
- API: `api.js` - `exportToExcel()`, `exportMarksheetPDF()`, `exportAttendanceExcel()`

---

## Development Checklist

When adding a new feature:

- [ ] Define API endpoint in `/backend/routes/`
- [ ] Add API method in `/frontend/public/js/api.js`
- [ ] Create page component in `/frontend/public/pages/`
- [ ] Register route in `/frontend/public/js/app.js`
- [ ] Add styling to `/frontend/public/css/style.css`
- [ ] Test in browser (F12 console for errors)
- [ ] Update documentation

---

## Useful Locations

| Need | Location |
|------|----------|
| Database Connection | `backend/config/db.js` |
| JWT Configuration | `backend/middleware/authMiddleware.js` |
| API Routes | `backend/routes/` |
| Page Components | `frontend/public/pages/` |
| Styling | `frontend/public/css/style.css` |
| API Client | `frontend/public/js/api.js` |
| App Configuration | `frontend/public/js/app.js` |
| Environment Settings | `.env` |

---

## Common File Modifications

### To Add a New Route
1. Create handler in appropriate file in `backend/routes/`
2. Add API method in `frontend/public/js/api.js`
3. Export and use in page components

### To Add a New Page
1. Create `frontend/public/pages/newpage.js`
2. Add route registration in `frontend/public/js/app.js`
3. Add styling in `frontend/public/css/style.css`
4. Link from navigation in other pages

### To Modify Styling
1. Edit `frontend/public/css/style.css`
2. Use CSS variables for consistency
3. Use responsive grid for mobile support

---

## File Sizes (Approximate)

```
index.html              3 KB
css/style.css          15 KB
api.js                  3 KB
auth.js                 1 KB
router.js               3 KB
app.js                  2 KB
pages/                 30 KB (total)
backend/routes/        15 KB (total)
backend/config/db.js    1 KB
backend/middleware/     1 KB
schema.sql              2 KB
─────────────────────
Total                  76 KB
```

---

## Next Steps

1. Read `README.md` for complete documentation
2. Follow `QUICKSTART.md` to get running
3. Review `FEATURES.md` to understand capabilities
4. Study `ARCHITECTURE.md` to understand design
5. Explore the code following this file guide
6. Start customizing and extending!

---

**Happy Coding!** 🚀
