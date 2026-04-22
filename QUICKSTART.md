# 🚀 Quick Start Guide

## Installation (5 minutes)

### 1. Extract Project
```bash
# Navigate to project directory
cd "Student Management System"
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Database

**Option A: Using MySQL Command Line**
```bash
mysql -u root -p < schema.sql
```

**Option B: Using MySQL Client GUI**
1. Open MySQL Workbench or phpMyAdmin
2. Create new database: `student_management_system`
3. Copy and paste contents of `schema.sql`
4. Execute the SQL

### 4. Configure Environment
```bash
# Copy template
cp .env.example .env

# Edit .env file with your database credentials
# Most important: DB_HOST, DB_USER, DB_PASSWORD, JWT_SECRET
```

### 5. Start Server
```bash
npm start
```

Server runs on: **http://localhost:3000**

---

## First Time Setup (2 minutes)

### 1. Login Page
- Navigate to http://localhost:3000
- You'll see the login page

### 2. Seed Demo Teacher
- Click "Seed Demo Teacher" button
- This creates a teacher account:
  - **Email**: teacher@school.com
  - **Password**: teacher123

### 3. Login as Teacher
- Use credentials above to login
- You'll see the Teacher Dashboard

---

## Quick Tour

### 👨‍🏫 Teacher Features
1. **Manage Students** - Add/Edit/Delete student records
2. **Mark Attendance** - Daily attendance marking
3. **Enter Marks** - Add subject-wise marks
4. **View Analytics** - Class performance dashboard
5. **Export Data** - Excel export of reports

### 🎓 Student Features
1. **View Profile** - Personal information
2. **Check Attendance** - Attendance history & percentage
3. **View Marks** - Digital marksheet with grades
4. **Performance Analysis** - Strength/weakness analysis
5. **Download Marksheet** - PDF export

---

## Common Tasks

### Adding a Student (as Teacher)
1. Go to "Manage Students"
2. Click "+ Add New Student"
3. Fill all required fields
4. Click "Add Student"
5. Student account auto-created with password: **student123**

### Marking Attendance
1. Go to "Mark Attendance"
2. Select date (defaults to today)
3. Select "Present" or "Absent" for each student
4. Click "Submit Attendance"

### Entering Marks
1. Go to "Enter Marks"
2. Select student and subject
3. Choose exam type (Quiz, Midterm, Final, etc.)
4. Enter full marks and obtained marks
5. Click "Add Marks"

### Viewing Analytics
1. Go to "View Analytics" (as Teacher)
2. See class statistics and performance distribution
3. View toppers and at-risk students

### Student Checking Marks
1. Login as student
2. Click "View Marksheet"
3. See subject-wise marks and grades
4. Download PDF if needed

---

## Default Accounts

### Teacher Account
```
Email: teacher@school.com
Password: teacher123
```

### Sample Student Accounts
Created automatically when teacher adds students
- Default password: `student123`
- Email: As entered by teacher

---

## Troubleshooting

### Port Already in Use
Edit `.env` and change PORT to 3001 or another available port

### Database Connection Error
```bash
# Check MySQL is running
# Edit .env with correct credentials
# Ensure database exists: student_management_system
```

### Dependencies Missing
```bash
rm -rf node_modules
npm install
```

### Routes Not Working
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh (Ctrl+Shift+R)
- Check console for errors (F12)

---

## File Locations

| Purpose | Location |
|---------|----------|
| Frontend | `/frontend/public/` |
| Backend Server | `/backend/server.js` |
| Database Schema | `/schema.sql` |
| Environment Config | `/.env` |
| API Routes | `/backend/routes/` |

---

## Next Steps

1. ✅ Add some students
2. ✅ Mark attendance for a few days
3. ✅ Add marks for students
4. ✅ View student dashboard and analytics
5. ✅ Export data to Excel/PDF

---

## Support

- Check the README.md for detailed documentation
- Review code comments for implementation details
- Check browser console (F12) for error messages
- Verify database connectivity

**Enjoy using Smart SMS!** 📚✨
