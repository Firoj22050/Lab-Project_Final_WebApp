const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isTeacher } = require('../middleware/authMiddleware');

// Mark attendance (Teacher)
router.post('/mark', [verifyToken, isTeacher], async (req, res) => {
    try {
        const { date, attendanceList } = req.body; 
        // attendanceList format: [{ student_id: 1, status: 'present' }, ...]

        for (let record of attendanceList) {
            await db.execute(
                'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status = ?',
                [record.student_id, date, record.status, record.status]
            );
        }

        res.json({ success: true, message: 'Attendance marked successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get attendance for a date (Teacher)
router.get('/date/:date', [verifyToken, isTeacher], async (req, res) => {
    try {
        const [records] = await db.execute('SELECT * FROM attendance WHERE date = ?', [req.params.date]);
        res.json({ success: true, data: records });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get my attendance & calculate percentage (Student)
router.get('/my-stats', verifyToken, async (req, res) => {
    try {
        const [student] = await db.execute('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
        if (student.length === 0) return res.status(404).json({ success: false, message: 'Student profile not found' });
        
        const studentId = student[0].id;

        const [records] = await db.execute('SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC', [studentId]);
        
        const totalDays = records.length;
        const presentDays = records.filter(r => r.status === 'present').length;
        const percentage = totalDays === 0 ? 0 : Math.round((presentDays / totalDays) * 100);

        res.json({
            success: true,
            totalDays,
            presentDays,
            percentage,
            history: records,
            warning: percentage < 75 && totalDays > 0 ? 'Low Attendance – Please Attend More Classes' : null
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get total present today (Teacher)
router.get('/today-present', [verifyToken, isTeacher], async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const [rows] = await db.execute('SELECT COUNT(*) as presentCount FROM attendance WHERE date = ? AND status = "present"', [today]);
        res.json({ success: true, count: rows[0].presentCount });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
