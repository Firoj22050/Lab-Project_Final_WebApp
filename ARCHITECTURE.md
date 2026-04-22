# 🏗️ Smart SMS - System Architecture

## Overview
Smart Student Management System follows a three-tier architecture with a clean separation of concerns.

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT TIER (Frontend)                  │
│              HTML5 + CSS3 + Vanilla JavaScript              │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Pages (Components)                                  │  │
│  │  - Login | Dashboards | Management | Analytics      │  │
│  └──────────────────────────────────────────────────────┘  │
│                            ↑                                │
│                   API Communication                        │
│                            ↓                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Core Services                                       │  │
│  │  - api.js | auth.js | router.js                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│              CSS Framework | Chart.js | html2pdf           │
└─────────────────────────────────────────────────────────────┘
                              ↕
              HTTP REST API (JSON over HTTPS)
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION TIER (Backend)                │
│                 Node.js + Express.js Server                 │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  API Routes                                          │  │
│  │  /auth | /student | /attendance | /performance | /export │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Middleware                                          │  │
│  │  - JWT Verification | Role Authorization | Error    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Business Logic                                      │  │
│  │  - Authentication | Data Processing | Analytics     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↕
                   Database Driver (mysql2)
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                      DATA TIER (Database)                   │
│                    MySQL Relational Database                │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Tables                                              │  │
│  │  - users | students | attendance | marks             │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  - Referential Integrity (Foreign Keys)                    │
│  - Unique Constraints (Email, Roll Number)                 │
│  - Cascade Delete for Data Safety                          │
│  - Automatic Timestamps                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Detailed Architecture

### 1. FRONTEND ARCHITECTURE

```
/frontend/public/
├── index.html           # Main SPA shell
├── css/
│   └── style.css       # All styling (CSS variables, responsive)
├── js/
│   ├── api.js          # API Service - Fetch wrapper
│   ├── auth.js         # Authentication Service - Token management
│   ├── router.js       # Client Router - Page routing & UI helpers
│   └── app.js          # Main App - Route registration & initialization
└── pages/
    ├── login.js                    # Login component
    ├── teacher-dashboard.js        # Teacher overview
    ├── manage-students.js          # Student CRUD
    ├── attendance.js               # Attendance marking
    ├── manage-marks.js             # Marks entry
    ├── class-analytics.js          # Analytics dashboard
    ├── student-dashboard.js        # Student overview
    ├── my-profile.js               # Student profile & attendance
    ├── my-marksheet.js             # Marksheet & performance
    └── (other page components)
```

#### Flow
```
browser
    ↓
index.html (loads all scripts)
    ↓
app.js (initializes app)
    ↓
router.navigate() (loads page component)
    ↓
api.js (calls backend endpoints)
    ↓
Response → Page renders
```

### 2. BACKEND ARCHITECTURE

```
/backend/
├── server.js           # Express app initialization
├── config/
│   └── db.js          # MySQL connection pool
├── middleware/
│   └── authMiddleware.js  # JWT verification & role checks
└── routes/
    ├── auth.js        # Login, registration
    ├── student.js     # Student management, profile
    ├── attendance.js  # Attendance marking, stats
    ├── performance.js # Marks, analytics, grades
    └── export.js      # Excel & PDF exports
```

#### Request Flow
```
HTTP Request
    ↓
Express Router (Match route)
    ↓
Middleware (Verify JWT, check role)
    ↓
Route Handler (Business logic)
    ↓
Database Query (MySQL)
    ↓
Data Processing (Calculations, aggregation)
    ↓
JSON Response
    ↓
HTTP Response
```

### 3. DATABASE SCHEMA

```sql
users (Core authentication)
├── id (PK)
├── name
├── email (UNIQUE)
├── password_hash
├── role (teacher/student)
└── created_at

students (Student profiles)
├── id (PK)
├── user_id (FK→users)
├── roll_number (UNIQUE)
├── registration_number (UNIQUE)
├── department
├── semester
├── phone
├── address
└── guardian_name

attendance (Daily attendance)
├── id (PK)
├── student_id (FK→students)
├── date
├── status (present/absent)
└── UNIQUE(student_id, date)

marks (Exam scores)
├── id (PK)
├── student_id (FK→students)
├── subject_name
├── exam_category
├── full_marks
├── obtained_marks
└── date_entered
```

---

## Data Flow Examples

### Example 1: Student Login
```
1. User enters email & password
2. Frontend: api.login(email, password)
3. Backend: POST /api/auth/login
4. Backend: Query users table
5. Backend: bcrypt.compare(password)
6. Backend: jwt.sign() creates token
7. Backend: Returns { token, user }
8. Frontend: localStorage.setItem('token')
9. Frontend: auth.isTeacher() → navigate to dashboard
10. Dashboard loads with user context
```

### Example 2: Marking Attendance
```
1. Teacher selects date & students' status
2. Frontend: api.markAttendance(date, attendanceList)
3. Backend: POST /api/attendance/mark
4. Middleware: verifyToken() + isTeacher()
5. Backend: Loop through attendanceList
6. Backend: db.execute() - INSERT OR UPDATE
7. Backend: Returns success message
8. Frontend: showSuccess() & reload page
9. Database: attendance table updated
10. New records available for analytics
```

### Example 3: Viewing Student Analytics
```
1. Student navigates to performance page
2. Frontend: api.getMyAnalytics()
3. Backend: GET /api/performance/my-analytics
4. Middleware: verifyToken() - Check auth
5. Backend: Query marks table for student
6. Backend: Calculate: percentages, grades, GPA
7. Backend: Find strongest/weakest subjects
8. Backend: Calculate attendance percentage
9. Backend: Generate prediction (risk level)
10. Backend: Returns complete analytics object
11. Frontend: Charts render with data
12. Page displays all analytics & predictions
```

---

## Key Design Patterns

### 1. MVC Pattern (Backend)
```
Model: Database tables (users, students, etc.)
View: JSON responses to frontend
Controller: Route handlers in /routes/
```

### 2. Service Pattern (Frontend)
```
ApiService: Wraps fetch() calls
AuthService: Manages authentication state
Router: Manages page navigation
```

### 3. Middleware Pattern (Backend)
```
Middleware chain:
- CORS middleware
- Body parsing
- JWT verification
- Role authorization
- Error handling
```

### 4. Component Pattern (Frontend)
```
Each page is a component:
- Export async function(params)
- Returns HTML string
- Router renders component
- Events attached via event delegation
```

---

## Authentication Flow

```
┌─────────────────────────────────────────┐
│ User enters credentials                 │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ POST /api/auth/login                    │
│ { email, password }                     │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ Backend: Hash password with salt        │
│ Compare with stored hash                │
└──────────────┬──────────────────────────┘
               ↓
        ┌──────┴──────┐
        ↓             ↓
    Success       Failure
        ↓             ↓
    ┌────────┐   ┌──────────────┐
    │Generate│   │Return 401    │
    │JWT     │   │Unauthorized  │
    │Token   │   └──────────────┘
    └────┬───┘
         ↓
   ┌────────────────────┐
   │Return token & user │
   │in JSON response    │
   └────┬───────────────┘
        ↓
   ┌─────────────────────┐
   │Frontend stores      │
   │token in localStorage│
   │Sets Authorization   │
   │header for future    │
   │requests             │
   └─────────────────────┘
```

---

## Error Handling

```
Try-Catch Blocks:
  ├── API Layer (frontend)
  │   └── Catch network errors
  │
  └── Route Handlers (backend)
      ├── Catch database errors
      ├── Catch validation errors
      └── Return appropriate HTTP status
```

### HTTP Status Codes
```
200 OK              - Success
201 Created         - Resource created
400 Bad Request     - Validation error
401 Unauthorized    - Invalid credentials
403 Forbidden       - Insufficient permissions
404 Not Found       - Resource doesn't exist
500 Server Error    - Database/server error
```

---

## Performance Considerations

### Frontend
- **Lazy Loading**: Pages loaded on demand
- **Caching**: API responses cached where appropriate
- **Chart.js**: Efficient chart rendering
- **Event Delegation**: Attach events to parent elements

### Backend
- **Connection Pool**: Reuse database connections
- **Query Optimization**: Indexed columns for faster queries
- **Pagination Ready**: Can add limit/offset to queries
- **Async Operations**: Non-blocking database calls

---

## Security Measures

### Frontend
- **Token Storage**: localStorage (alternative: secure cookie)
- **HTTPS Ready**: Works with HTTPS in production
- **XSS Prevention**: Data properly escaped in HTML
- **CSRF**: Stateless JWT-based auth

### Backend
- **JWT Verification**: All routes require token
- **Bcrypt Hashing**: Passwords never stored plaintext
- **Input Validation**: All inputs validated before use
- **SQL Injection Prevention**: Parameterized queries
- **CORS**: Controlled cross-origin requests
- **Role-Based Access**: Middleware checks user role

---

## Scalability Path

### Current
- Single server
- MySQL database
- In-memory session (JWT)

### Future Improvements
1. **Load Balancing**: Multiple backend instances
2. **Caching Layer**: Redis for session/data caching
3. **Database Replication**: Master-slave MySQL setup
4. **CDN**: Static files on CDN
5. **Message Queue**: For email/notifications
6. **Microservices**: Split into smaller services

---

## Development Workflow

```
1. Define API endpoint in backend/routes/
2. Test API with Postman or curl
3. Create page component in frontend/pages/
4. Add API method in frontend/js/api.js
5. Register route in frontend/js/app.js
6. Add styling in frontend/css/style.css
7. Test in browser
8. Handle errors & edge cases
```

---

## File Size Summary

```
Frontend:
├── index.html           ~3 KB
├── css/style.css        ~15 KB
├── js/api.js            ~3 KB
├── js/auth.js           ~1 KB
├── js/router.js         ~3 KB
├── js/app.js            ~2 KB
└── pages/*.js           ~30 KB total

Backend:
├── server.js            ~1 KB
├── routes/*.js          ~15 KB total
└── middleware/          ~1 KB

Database:
└── schema.sql           ~2 KB

Total: ~75 KB (excluding node_modules)
```

---

## Integration Points

```
Frontend ← HTTP/REST → Backend ← MySQL → Database
   ↓                      ↓
Charts.js             bcryptjs
html2pdf              jsonwebtoken
                      exceljs
                      pdfkit
```

---

## Conclusion

Smart SMS uses a clean, scalable architecture with:
- **Clear separation of concerns** (Frontend/Backend/Database)
- **Modern standards** (REST API, JWT, async/await)
- **Security best practices** (Password hashing, role-based access)
- **Extensible design** (Easy to add new features)
- **Professional structure** (Ready for team development)

The system is built for both functionality and maintainability! 🚀
