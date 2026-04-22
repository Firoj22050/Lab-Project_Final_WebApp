const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isTeacher } = require('../middleware/authMiddleware');

// Add marks (Teacher)
router.post('/marks', [verifyToken, isTeacher], async (req, res) => {
    try {
        const { student_id, subject_name, exam_category, full_marks, obtained_marks } = req.body;
        await db.execute(
            'INSERT INTO marks (student_id, subject_name, exam_category, full_marks, obtained_marks) VALUES (?, ?, ?, ?, ?)',
            [student_id, subject_name, exam_category, full_marks, obtained_marks]
        );
        res.json({ success: true, message: 'Marks added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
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

// AI-Style Prediction & Marksheet (Student)
router.get('/my-analytics', verifyToken, async (req, res) => {
    try {
        const [student] = await db.execute('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
        if (student.length === 0) return res.status(404).json({ success: false, message: 'Profile not found' });
        
        const studentId = student[0].id;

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
        const attendancePercentage = totalDays === 0 ? 100 : (presentDays / totalDays) * 100; // Assume 100 if no data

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

// Teacher general marks analytics
router.get('/class-stats', [verifyToken, isTeacher], async (req, res) => {
    try {
        const [marks] = await db.execute('SELECT student_id, obtained_marks, full_marks FROM marks');
        if(marks.length === 0) return res.json({ success: true, avgMarks: 0, totalMarks: 0 });

        let totalO = 0; let totalF = 0;
        marks.forEach(m => {
            totalO += parseFloat(m.obtained_marks);
            totalF += parseFloat(m.full_marks);
        });

        const avgMarks = (totalO / totalF) * 100;
        res.json({ success: true, avgMarks: avgMarks.toFixed(2), totalMarks: marks.length });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get all marks (Teacher)
router.get('/all-marks', [verifyToken, isTeacher], async (req, res) => {
    try {
        const [marks] = await db.execute(`
            SELECT 
                m.id, m.student_id, m.subject_name, m.exam_category, m.full_marks, m.obtained_marks, m.date_entered,
                s.roll_number, 
                u.name as student_name
            FROM marks m 
            JOIN students s ON m.student_id = s.id 
            JOIN users u ON s.user_id = u.id 
            ORDER BY u.name
        `);
        console.log('Marks query result:', marks);
        res.json({ success: true, data: marks });
    } catch (error) {
        console.error('Error in all-marks:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get marks for a specific student (Student)
router.get('/student-marks/:studentId', verifyToken, async (req, res) => {
    try {
        const studentId = req.params.studentId;
        
        // Check if the student is viewing their own marks or if requester is teacher
        if (!verifyOwnership(req, studentId) && !isTeacherUser(req)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }
        
        const [marks] = await db.execute('SELECT * FROM marks WHERE student_id = ? ORDER BY date_entered DESC', [studentId]);
        res.json({ success: true, data: marks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Helper to verify ownership
async function verifyOwnership(req, studentId) {
    try {
        const [student] = await db.execute('SELECT user_id FROM students WHERE id = ?', [studentId]);
        return student.length > 0 && student[0].user_id === req.user.id;
    } catch (error) {
        return false;
    }
}

// Helper to check if user is teacher
function isTeacherUser(req) {
    return req.user && req.user.role === 'teacher';
}

module.exports = router;
