const fs = require('fs');
const path = require('path');
const pool = require('./backend/config/db');

async function initDB() {
    try {
        console.log('Connecting to database...');
        const connection = await pool.getConnection();

        console.log('Reading schema.sql...');
        const schemaPath = path.join(__dirname, 'schema.sql');
        let schema = fs.readFileSync(schemaPath, 'utf8');

        // Remove SQL comments (lines starting with --)
        schema = schema.split('\n').filter(line => !line.trim().startsWith('--')).join('\n');

        // Remove CREATE DATABASE and USE statements as we are using a remote shared DB
        schema = schema.replace(/CREATE DATABASE IF NOT EXISTS student_management_system;/g, '');
        schema = schema.replace(/USE student_management_system;/g, '');

        // Split into individual queries based on semicolon (basic parsing)
        const queries = schema
            .split(';')
            .map(query => query.trim())
            .filter(query => query.length > 0);

        console.log(`Executing ${queries.length} queries...`);

        for (let i = 0; i < queries.length; i++) {
            let query = queries[i];
            if(query) {
                 await connection.query(query);
                 console.log(`Executed query ${i + 1}`);
            }
        }

        console.log('Schema applied successfully!');
        
        // Let's seed an admin/teacher account
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        // check if teacher exists
        const [rows] = await connection.query('SELECT * FROM users WHERE email = ?', ['teacher@example.com']);
        if (rows.length === 0) {
             await connection.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', ['Admin Teacher', 'teacher@example.com', hashedPassword, 'teacher']);
             console.log('Test teacher account created (teacher@example.com / password123)');
        }

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

initDB();
