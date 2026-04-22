const pool = require('./backend/config/db');

async function testConnection() {
    try {
        console.log('Attempting to connect to the database...');
        const connection = await pool.getConnection();
        console.log('Database connected successfully!');
        const [rows] = await connection.query('SHOW TABLES;');
        console.log('Tables:', rows);
        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('Database connection failed:');
        console.error(error);
        process.exit(1);
    }
}

testConnection();
