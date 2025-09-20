const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// API Routes
const aiRoutes = require('./routes/ai');
const socialRoutes = require('./routes/social');

app.use('/api/ai', aiRoutes);
app.use('/api/social', socialRoutes);

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Social Media AI Server running on http://localhost:${PORT}`);
    console.log('📱 Ready to generate and post content!');
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} is busy, trying port ${PORT + 1}...`);
        app.listen(PORT + 1, () => {
            console.log(`🚀 Social Media AI Server running on http://localhost:${PORT + 1}`);
            console.log('📱 Ready to generate and post content!');
        });
    }
});