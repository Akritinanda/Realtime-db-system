const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mysql = require('mysql2');
const cron = require('node-cron');

// Create Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// MySQL connection (update host/port/user/password if needed)
const connection = mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'password',  // Change to your MySQL password
    database: 'orders'
});

// Connect to MySQL
connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL');
});

// Variable to track last processed change ID (for efficiency)
let lastChangeId = 0;

// Poll for changes every 2 seconds
cron.schedule('*/2 * * * * *', () => {  // Every 2 seconds
    const query = `SELECT * FROM changes WHERE id > ? ORDER BY id ASC`;
    connection.query(query, [lastChangeId], (err, results) => {
        if (err) {
            console.error('Error querying changes:', err);
            return;
        }

        results.forEach(change => {
            // Format message for clients
            let message = `${change.action} on Order ${change.record_id}: `;
            if (change.new_data) {
                const newData = JSON.parse(change.new_data);
                message += `New: ${newData.customer_name} ordered ${newData.product_name} (${newData.status})`;
            }
            if (change.old_data) {
                const oldData = JSON.parse(change.old_data);
                message += ` | Old: ${oldData.status}`;
            }
            if (change.action === 'DELETE') {
                message += ' (deleted)';
            }

            // Broadcast to all connected clients
            io.emit('orderUpdate', { message: message, fullData: change });

            // Update last ID
            lastChangeId = change.id;
        });

        // Delete processed changes (optional, to keep table small)
        if (results.length > 0) {
            connection.query(`DELETE FROM changes WHERE id <= ?`, [lastChangeId]);
        }
    });
});

// Serve a simple client page (we'll create it next)
app.use(express.static('public'));

// Handle Socket connections
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// Start server
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});