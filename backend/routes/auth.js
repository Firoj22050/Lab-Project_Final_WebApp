const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

console.log('auth route module loaded');

// Login Route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find user
        const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const user = users[0];
        
        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email }, 
            process.env.JWT_SECRET || 'secretkey', 
            { expiresIn: '1d' }
        );

        res.json({
            success: true,
            token,
            user: { id: user.id, name: user.name, role: user.role, email: user.email }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Register Route
router.post('/register', async (req, res) => {
    console.log('register route hit', req.method, req.path);
    const {
        name,
        email,
        password,
        role,
        roll_number,
        registration_number,
        department,
        semester,
        phone,
        address,
        guardian_name
    } = req.body;

    if (!name || !email || !password || !role) {
        return res.status(400).json({ success: false, message: 'Name, email, password and role are required.' });
    }

    if (!['teacher', 'student'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Role must be teacher or student.' });
    }

    if (role === 'student' && (!roll_number || !registration_number || !department || !semester || !phone || !address || !guardian_name)) {
        return res.status(400).json({ success: false, message: 'All student fields are required for student registration.' });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [existing] = await connection.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [userResult] = await connection.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, role]
        );

        if (role === 'student') {
            await connection.execute(
                'INSERT INTO students (user_id, roll_number, registration_number, department, semester, phone, address, guardian_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [userResult.insertId, roll_number, registration_number, department, semester, phone, address, guardian_name]
            );
        }

        await connection.commit();
        res.json({ success: true, message: 'Registration successful. Please login to continue.' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Email, roll number, or registration number already exists.' });
        }
        res.status(500).json({ success: false, message: 'Server error' });
    } finally {
        connection.release();
    }
});

module.exports = router;
