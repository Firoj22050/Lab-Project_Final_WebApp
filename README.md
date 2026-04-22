# 📚 Smart Student Management System (SMS)

A modern, intelligent, and comprehensive web-based platform designed to digitize and simplify academic activities between teachers and students. Built with Node.js, Express, MySQL, HTML, CSS, and JavaScript.

## 🎯 Key Features

### Teacher Features
- **Student Management**: Complete CRUD operations for student records
- **Attendance Tracking**: Mark attendance daily with automatic percentage calculations
- **Marks & Grades**: Enter marks for various exam types with automatic grade calculation
- **Performance Analysis**: View student performance, identify weakest/strongest subjects
- **Analytics Dashboard**: Class statistics, average marks, toppers, and at-risk students
- **Intelligent Warnings**: Automatic alerts for low attendance (<75%) and performance issues
- **Excel Export**: Export student data, marks, and attendance to Excel

### Student Features
- **Personal Dashboard**: Personalized view with key metrics and alerts
- **Attendance History**: Complete attendance record with percentage calculation
- **Digital Marksheet**: View subject-wise marks, grades, and GPA
- **Performance Trends**: Visual graphs showing performance improvement/decline
- **Smart Predictions**: AI-style risk assessment based on attendance and marks
- **Strength & Weakness Analysis**: Automatic identification of strongest and weakest subjects
- **Motivational Alerts**: Positive encouragement messages for good performance

### Advanced Features
- **Performance Trend Analysis**: Chart.js graphs showing mark progression
- **AI-Style Failure Prediction**: Predictive alerts for at-risk students
- **Role-Based Access Control**: Separate dashboards for teachers and students
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **PDF Export**: Download marksheet as PDF (Implementation in progress)
- **Beautiful UI**: Modern gradient design with smooth animations

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Charts**: Chart.js v3.9.1
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Export**: ExcelJS

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL Server (v5.7 or higher)
- npm or yarn package manager

## 🚀 Installation & Setup

### Step 1: Clone or Extract Project
```bash
# Extract the project folder
cd "Student Management System"
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Database

1. Open MySQL client:
```bash
mysql -u root -p
```

2. Run the schema file:
```bash
source schema.sql
```

Or copy and execute the SQL commands from `schema.sql` file in your MySQL client.

### Step 4: Configure Environment Variables

1. Create a `.env` file in the project root (copy from `.env.example`):
```bash
cp .env.example .env
```

2. Edit `.env` file with your configuration:
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=student_management_system
JWT_SECRET=your_super_secret_key_here
```

### Step 5: Start the Server

```bash
node backend/server.js
```

The server will start on `http://localhost:3000`

### Step 6: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 📝 Default Login Credentials

### Demo Teacher Account
- **Email**: `teacher@school.com`
- **Password**: `teacher123`

Or use the "Seed Demo Teacher" button on the login page.

### Creating Student Accounts
1. Login as Teacher
2. Go to "Manage Students"
3. Click "Add New Student"
4. Fill the form - a student account will be automatically created with default password `student123`

## 🎨 Project Structure

```
Student Management System/
├── backend/
│   ├── server.js                 # Main server file
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification
│   └── routes/
│       ├── auth.js               # Authentication routes
│       ├── student.js            # Student management routes
│       ├── attendance.js         # Attendance routes
│       ├── performance.js        # Performance & marks routes
│       └── export.js             # Export to Excel
├── frontend/
│   └── public/
│       ├── index.html            # Main SPA shell
│       ├── css/
│       │   └── style.css         # All styles
│       ├── js/
│       │   ├── api.js            # API service
│       │   ├── auth.js           # Authentication service
│       │   ├── router.js         # Client-side router
│       │   └── app.js            # Main app initialization
│       └── pages/
│           ├── login.js          # Login page
│           ├── teacher-dashboard.js
│           ├── manage-students.js
│           ├── attendance.js
│           ├── manage-marks.js
│           ├── class-analytics.js
│           ├── student-dashboard.js
│           ├── my-profile.js
│           └── my-marksheet.js
├── schema.sql                    # Database schema
├── package.json                  # Dependencies
└── .env.example                  # Environment template
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/seed` - Seed demo teacher account

### Students (Teacher Only)
- `GET /api/student` - Get all students
- `POST /api/student` - Add new student
- `PUT /api/student/:id` - Update student
- `DELETE /api/student/:id` - Delete student
- `GET /api/student/profile` - Get my profile (Student)

### Attendance
- `POST /api/attendance/mark` - Mark attendance (Teacher)
- `GET /api/attendance/date/:date` - Get attendance by date (Teacher)
- `GET /api/attendance/my-stats` - Get my attendance (Student)
- `GET /api/attendance/today-present` - Today's attendance count (Teacher)

### Performance & Marks
- `POST /api/performance/marks` - Add marks (Teacher)
- `GET /api/performance/my-analytics` - Get my analytics (Student)
- `GET /api/performance/class-stats` - Class statistics (Teacher)
- `GET /api/performance/all-marks` - All marks (Teacher)

### Export
- `GET /api/export/excel` - Export to Excel (Teacher)

## 🎓 Using the System

### For Teachers

1. **Login** with teacher credentials
2. **Manage Students**: Add, edit, or delete student records
3. **Mark Attendance**: Daily attendance marking with date selection
4. **Enter Marks**: Add marks for different subjects and exam types
5. **View Analytics**: Check class performance, toppers, and at-risk students
6. **Export Data**: Export student data and marks to Excel

### For Students

1. **Login** with your email and password (created by teacher)
2. **View Dashboard**: See your overall performance summary
3. **Check Attendance**: View your attendance history and percentage
4. **View Marksheet**: Check subject-wise marks and grades
5. **Performance Analysis**: See your strengths and weaknesses
6. **Review Alerts**: Get suggestions based on your performance

## 📊 Understanding the Prediction System

### Performance Tiers
- **Safe Zone**: Good attendance (>75%) and marks (>60%) ✅
- **Moderate Risk**: Attendance or marks below safe zone threshold ⚠️
- **High Risk**: Critical attendance (<60%) or very low marks (<40%) 🔴

### Automatic Warnings
- **Low Attendance**: Shown when attendance falls below 75%
- **Weakest Subject**: Identifies the subject with lowest performance
- **Failure Prediction**: AI-style alert when student is likely to fail

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- Secure API endpoints
- Input validation
- CORS protection

## 🐛 Troubleshooting

### Connection Issues
```bash
# Check if MySQL is running
mysql -u root -p

# Reset package dependencies
rm -rf node_modules package-lock.json
npm install
```

### Database Issues
```bash
# Create database manually
mysql -u root -p
CREATE DATABASE student_management_system;
```

### Port Already in Use
Edit `.env` file and change PORT to a different number (e.g., 3001)

## 📦 Dependencies

- `express` - Web framework
- `mysql2` - Database driver
- `jsonwebtoken` - JWT authentication
- `bcryptjs` - Password hashing
- `cors` - Cross-Origin requests
- `dotenv` - Environment variables
- `exceljs` - Excel export

## 🚀 Future Enhancements

- [ ] PDF marksheet download
- [ ] Email notifications
- [ ] SMS alerts for attendance
- [ ] Mobile app
- [ ] Advanced analytics dashboard
- [ ] Student-Teacher messaging
- [ ] Parent portal
- [ ] Behavior & conduct tracking
- [ ] Online assignment submission
- [ ] Video lesson integration

## 📄 License

This project is for educational purposes.

## 👨‍💻 Developer Notes

### Adding New Features

1. Create new route in `backend/routes/`
2. Add corresponding API method in `frontend/public/js/api.js`
3. Create page component in `frontend/public/pages/`
4. Register route in `frontend/public/js/app.js`

### Code Style

- Use async/await for asynchronous operations
- Always wrap API calls in try-catch
- Add proper error handling
- Use meaningful variable names
- Comment complex logic

## 📞 Support

For issues or questions, refer to the code comments or reach out to the development team.

---

**Smart Student Management System** - Making Academic Management Intelligent & Efficient! 📚✨
