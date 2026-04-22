const express = require('express');
const router = express.Router();
const db = require('../config/db');
const excelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { verifyToken, isTeacher } = require('../middleware/authMiddleware');

// Export Student List & Marks to Excel
router.get('/excel', [verifyToken, isTeacher], async (req, res) => {
    try {
        const workbook = new excelJS.Workbook();
        const worksheet = workbook.addWorksheet('Students');

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Name', key: 'name', width: 25 },
            { header: 'Roll No', key: 'roll_number', width: 15 },
            { header: 'Dept', key: 'department', width: 15 },
            { header: 'Total Marks (%)', key: 'marks_percent', width: 20 },
        ];

        const [students] = await db.execute(`
            SELECT s.*, u.name 
            FROM students s 
            JOIN users u ON s.user_id = u.id
        `);
        
        const [marks] = await db.execute('SELECT * FROM marks');

        for (let student of students) {
            const studentMarks = marks.filter(m => m.student_id === student.id);
            let totalO = 0; let totalF = 0;
            studentMarks.forEach(m => {
                totalO += parseFloat(m.obtained_marks);
                totalF += parseFloat(m.full_marks);
            });
            const percent = totalF === 0 ? 0 : (totalO / totalF) * 100;

            worksheet.addRow({
                id: student.id,
                name: student.name,
                roll_number: student.roll_number,
                department: student.department,
                marks_percent: percent.toFixed(2)
            });
        }

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'students_report.xlsx');

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Export Student Marksheet to PDF
router.get('/pdf/marksheet', verifyToken, async (req, res) => {
    try {
        const [student] = await db.execute('SELECT s.*, u.name, u.email FROM students s JOIN users u ON s.user_id = u.id WHERE u.id = ?', [req.user.id]);
        
        if (student.length === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        
        const studentData = student[0];
        const [marks] = await db.execute('SELECT * FROM marks WHERE student_id = ? ORDER BY subject_name', [studentData.id]);
        
        // Calculate marksheet
        const subjects = {};
        let totalObtained = 0;
        let totalFull = 0;
        
        marks.forEach(m => {
            if (!subjects[m.subject_name]) {
                subjects[m.subject_name] = { obtained: 0, full: 0 };
            }
            subjects[m.subject_name].obtained += parseFloat(m.obtained_marks);
            subjects[m.subject_name].full += parseFloat(m.full_marks);
            totalObtained += parseFloat(m.obtained_marks);
            totalFull += parseFloat(m.full_marks);
        });
        
        // Create PDF
        const doc = new PDFDocument();
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'marksheet_' + studentData.roll_number + '.pdf');
        
        doc.pipe(res);
        
        // Title
        doc.fontSize(20).font('Helvetica-Bold').text('MARKSHEET', { align: 'center' });
        doc.fontSize(14).font('Helvetica-Bold').text('Smart Student Management System', { align: 'center' });
        doc.moveDown();
        
        // Student Info
        doc.fontSize(11).font('Helvetica');
        doc.text('Name: ' + studentData.name);
        doc.text('Roll Number: ' + studentData.roll_number);
        doc.text('Registration Number: ' + studentData.registration_number);
        doc.text('Department: ' + studentData.department);
        doc.text('Semester: ' + studentData.semester);
        doc.moveDown();
        
        // Marks Table
        doc.fontSize(11).font('Helvetica-Bold').text('MARKS DETAILS', { underline: true });
        doc.moveDown(0.5);
        
        let y = doc.y;
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('Subject', 50, y);
        doc.text('Obtained/Total', 200, y);
        doc.text('Percentage', 300, y);
        doc.text('Grade', 400, y);
        
        doc.moveTo(50, y + 15).lineTo(550, y + 15).stroke();
        y += 30;
        
        doc.font('Helvetica').fontSize(10);
        
        const getGrade = (percentage) => {
            if (percentage >= 80) return 'A+';
            if (percentage >= 75) return 'A';
            if (percentage >= 70) return 'A-';
            if (percentage >= 65) return 'B+';
            if (percentage >= 60) return 'B';
            if (percentage >= 50) return 'C';
            if (percentage >= 40) return 'D';
            return 'F';
        };
        
        Object.keys(subjects).forEach(subject => {
            const data = subjects[subject];
            const percent = ((data.obtained / data.full) * 100).toFixed(2);
            const grade = getGrade(percent);
            
            doc.text(subject, 50, y);
            doc.text(data.obtained.toFixed(2) + '/' + data.full.toFixed(2), 200, y);
            doc.text(percent + '%', 300, y);
            doc.text(grade, 400, y);
            y += 20;
        });
        
        doc.moveTo(50, y).lineTo(550, y).stroke();
        y += 20;
        
        // Overall
        const overallPercent = ((totalObtained / totalFull) * 100).toFixed(2);
        const overallGrade = getGrade(overallPercent);
        
        doc.fontSize(11).font('Helvetica-Bold');
        doc.text('OVERALL RESULT', 50, y);
        doc.text('Total Marks: ' + totalObtained.toFixed(2) + '/' + totalFull.toFixed(2), 50, y + 20);
        doc.text('Percentage: ' + overallPercent + '%', 50, y + 40);
        doc.text('Grade: ' + overallGrade, 50, y + 60);
        doc.text('Result: ' + (overallPercent >= 40 ? 'PASS' : 'FAIL'), 50, y + 80);
        
        doc.end();
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Export Attendance to Excel
router.get('/excel/attendance', [verifyToken, isTeacher], async (req, res) => {
    try {
        const workbook = new excelJS.Workbook();
        const worksheet = workbook.addWorksheet('Attendance');

        worksheet.columns = [
            { header: 'Roll No', key: 'roll_number', width: 12 },
            { header: 'Name', key: 'name', width: 25 },
            { header: 'Total Days', key: 'total', width: 12 },
            { header: 'Present', key: 'present', width: 12 },
            { header: 'Absent', key: 'absent', width: 12 },
            { header: 'Percentage', key: 'percentage', width: 12 },
        ];

        const [students] = await db.execute('SELECT s.id, s.roll_number, u.name FROM students s JOIN users u ON s.user_id = u.id');
        const [attendance] = await db.execute('SELECT * FROM attendance');

        for (let student of students) {
            const studentAtt = attendance.filter(a => a.student_id === student.id);
            const presentDays = studentAtt.filter(a => a.status === 'present').length;
            const absentDays = studentAtt.length - presentDays;
            const percentage = studentAtt.length === 0 ? 0 : ((presentDays / studentAtt.length) * 100).toFixed(2);

            worksheet.addRow({
                roll_number: student.roll_number,
                name: student.name,
                total: studentAtt.length,
                present: presentDays,
                absent: absentDays,
                percentage: percentage
            });
        }

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'attendance_report.xlsx');

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
