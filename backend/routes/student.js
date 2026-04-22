const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { verifyToken, isTeacher } = require('../middleware/authMiddleware');

// Get all students (Teacher)
router.get('/', [verifyToken, isTeacher], async (req, res) => {
    try {
        const [students] = await db.execute(`
            SELECT s.*, u.name, u.email 
            FROM students s 
            JOIN users u ON s.user_id = u.id
        `);
        res.json({ success: true, data: students });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Add new student (Teacher)
router.post('/', [verifyToken, isTeacher], async (req, res) => {
    try {
        const { name, email, roll_number, registration_number, department, semester, phone, address, guardian_name } = req.body;
        
        // Check if user/student already exists
        const [existing] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ success: false, message: 'Email already exists' });

        // Create User account for student
        const hashedPassword = await bcrypt.hash('student123', 10); // Default pass
        const [userResult] = await db.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, 'student']
        );
        const userId = userResult.insertId;

        // Create Student profile
        await db.execute(
            `INSERT INTO students (user_id, roll_number, registration_number, department, semester, phone, address, guardian_name)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, roll_number, registration_number, department, semester, phone, address, guardian_name]
        );

        res.json({ success: true, message: 'Student created successfully' });
    } catch (error) {
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY') {
             return res.status(400).json({ success: false, message: 'Roll number or registration number already exists.' });
        }
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Edit student (Teacher)
router.put('/:id', [verifyToken, isTeacher], async (req, res) => {
    try {
        const studentId = req.params.id;
        const { name, email, roll_number, registration_number, department, semester, phone, address, guardian_name } = req.body;
        
        // Update user info
        if (name || email) {
            let updateFields = [];
            let values = [];
            
            if (name) { updateFields.push('name = ?'); values.push(name); }
            if (email) { updateFields.push('email = ?'); values.push(email); }
            
            values.push(studentId);
            
            const [student] = await db.execute('SELECT user_id FROM students WHERE id = ?', [studentId]);
            if (student.length > 0) {
                await db.execute(`UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`, 
                    [...values.slice(0, -1), student[0].user_id]);
            }
        }
        
        // Update student info
        let updateFields = [];
        let values = [];
        
        if (roll_number !== undefined) { updateFields.push('roll_number = ?'); values.push(roll_number); }
        if (registration_number !== undefined) { updateFields.push('registration_number = ?'); values.push(registration_number); }
        if (department !== undefined) { updateFields.push('department = ?'); values.push(department); }
        if (semester !== undefined) { updateFields.push('semester = ?'); values.push(semester); }
        if (phone !== undefined) { updateFields.push('phone = ?'); values.push(phone); }
        if (address !== undefined) { updateFields.push('address = ?'); values.push(address); }
        if (guardian_name !== undefined) { updateFields.push('guardian_name = ?'); values.push(guardian_name); }
        
        if (updateFields.length > 0) {
            values.push(studentId);
            await db.execute(`UPDATE students SET ${updateFields.join(', ')} WHERE id = ?`, values);
        }
        
        res.json({ success: true, message: 'Student updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Delete student (Teacher)
router.delete('/:id', [verifyToken, isTeacher], async (req, res) => {
    try {
        const studentId = req.params.id;
        const [student] = await db.execute('SELECT user_id FROM students WHERE id = ?', [studentId]);
        if(student.length > 0) {
            await db.execute('DELETE FROM users WHERE id = ?', [student[0].user_id]); // Will cascade to students, attendance, marks
        }
        res.json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get profile (Student)
router.get('/profile', verifyToken, async (req, res) => {
    try {
        const [profile] = await db.execute(`
            SELECT s.*, u.name, u.email 
            FROM students s 
            JOIN users u ON s.user_id = u.id 
            WHERE u.id = ?`, [req.user.id]);
            
        res.json({ success: true, data: profile });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get total students count (Teacher)
router.get('/count', [verifyToken, isTeacher], async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM students');
        res.json({ success: true, count: rows[0].count });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get toppers and failed students (Teacher)
router.get('/analytics/toppers-failed', [verifyToken, isTeacher], async (req, res) => {
    try {
        const [students] = await db.execute('SELECT s.id, s.user_id, u.name, s.roll_number FROM students s JOIN users u ON s.user_id = u.id');
        const [marks] = await db.execute('SELECT student_id, obtained_marks, full_marks FROM marks');
        
        let studentPerformance = {};
        
        marks.forEach(m => {
            if (!studentPerformance[m.student_id]) {
                studentPerformance[m.student_id] = { total: 0, obtained: 0, count: 0 };
            }
            studentPerformance[m.student_id].total += parseFloat(m.full_marks);
            studentPerformance[m.student_id].obtained += parseFloat(m.obtained_marks);
            studentPerformance[m.student_id].count++;
        });
        
        let toppers = [];
        let failed = [];
        
        students.forEach(student => {
            const perf = studentPerformance[student.id];
            if (perf && perf.count > 0) {
                const percentage = (perf.obtained / perf.total) * 100;
                if (percentage >= 80) {
                    toppers.push({ name: student.name, roll: student.roll_number, percentage: percentage.toFixed(2) });
                } else if (percentage < 40) {
                    failed.push({ name: student.name, roll: student.roll_number, percentage: percentage.toFixed(2) });
                }
            }
        });
        
        res.json({ 
            success: true, 
            toppers: toppers.sort((a, b) => b.percentage - a.percentage).slice(0, 10),
            failed: failed.sort((a, b) => a.percentage - b.percentage).slice(0, 10)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get average attendance for all students (Teacher)
router.get('/analytics/avg-attendance', [verifyToken, isTeacher], async (req, res) => {
    try {
        const [students] = await db.execute('SELECT id FROM students');
        let totalAttendance = 0;
        let totalRecords = 0;
        
        for (let student of students) {
            const [records] = await db.execute('SELECT * FROM attendance WHERE student_id = ?', [student.id]);
            totalRecords += records.length;
            totalAttendance += records.filter(r => r.status === 'present').length;
        }
        
        const avgAttendance = totalRecords === 0 ? 0 : (totalAttendance / totalRecords) * 100;
        
        res.json({ success: true, avgAttendance: avgAttendance.toFixed(2), totalStudents: students.length });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get analytics for a specific student (Teacher)
router.get('/analytics/:studentId', [verifyToken, isTeacher], async (req, res) => {
    try {
        const studentId = req.params.studentId;

        // Get Marks
        const [marks] = await db.execute('SELECT * FROM marks WHERE student_id = ? ORDER BY subject_name', [studentId]);
        
        // Subject wise aggregation
        const subjects = {};
        let totalObtained = 0;
        let totalFull = 0;

        marks.forEach(m => {
            if (!subjects[m.subject_name]) {
                subjects[m.subject_name] = { obtained: 0, full: 0, exams: [] };
            }
            subjects[m.subject_name].obtained += parseFloat(m.obtained_marks);
            subjects[m.subject_name].full += parseFloat(m.full_marks);
            subjects[m.subject_name].exams.push(m);
            totalObtained += parseFloat(m.obtained_marks);
            totalFull += parseFloat(m.full_marks);
        });

        // Helper to calc grade
        const getGrade = (percentage) => {
            if (percentage >= 80) return { grade: 'A+', gpa: 4.00 };
            if (percentage >= 75) return { grade: 'A', gpa: 3.75 };
            if (percentage >= 70) return { grade: 'A-', gpa: 3.50 };
            if (percentage >= 65) return { grade: 'B+', gpa: 3.25 };
            if (percentage >= 60) return { grade: 'B', gpa: 3.00 };
            if (percentage >= 50) return { grade: 'C', gpa: 2.25 };
            if (percentage >= 40) return { grade: 'D', gpa: 2.00 };
            return { grade: 'F', gpa: 0.00 };
        };

        let highestSub = { name: '-', percent: -1 };
        let lowestSub = { name: '-', percent: 101 };

        const marksheet = Object.keys(subjects).map(sub => {
            const data = subjects[sub];
            const p = (data.obtained / data.full) * 100;
            const resGrade = getGrade(p);
            
            if (p > highestSub.percent) highestSub = { name: sub, percent: p };
            if (p < lowestSub.percent) lowestSub = { name: sub, percent: p };

            return {
                subject: sub,
                total: data.full,
                obtained: data.obtained,
                percentage: p.toFixed(2),
                grade: resGrade.grade,
                gpa: resGrade.gpa
            };
        });

        const overallPercentage = totalFull === 0 ? 0 : (totalObtained / totalFull) * 100;
        const overallResult = getGrade(overallPercentage);

        // Fetch Attendance for Prediction
        const [attendance] = await db.execute('SELECT * FROM attendance WHERE student_id = ?', [studentId]);
        const totalDays = attendance.length;
        const presentDays = attendance.filter(a => a.status === 'present').length;
        const attendancePercentage = totalDays === 0 ? 100 : (presentDays / totalDays) * 100;

        // AI PREDICTION
        let prediction = 'Safe Zone';
        let predictionMsg = 'Excellent Performance! Keep It Up.';
        if (attendancePercentage < 60 || overallPercentage < 40) {
            prediction = 'High Risk';
            predictionMsg = `This student has a high chance of failing unless attendance and marks improve. Immediate action required. Focus on ${lowestSub.name}.`;
        } else if (attendancePercentage < 75 || overallPercentage < 60) {
            prediction = 'Moderate Risk';
            predictionMsg = `Performance is border-line. Your weakest subject is ${lowestSub.name}. Spend more time practicing.`;
        } else if (lowestSub.name !== '-') {
            predictionMsg = `Great work! Your strongest subject is ${highestSub.name}. Keep practicing ${lowestSub.name} to balance your GPA.`;
        }

        res.json({
            success: true,
            marksheet,
            overall: {
                totalMarks: totalFull,
                obtainedMarks: totalObtained,
                percentage: overallPercentage.toFixed(2),
                grade: overallResult.grade,
                gpa: overallResult.gpa.toFixed(2)
            },
            analytics: {
                strongest: highestSub.name,
                weakest: lowestSub.name,
                prediction,
                predictionMsg
            },
            rawMarks: marks
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
