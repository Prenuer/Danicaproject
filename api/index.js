const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();

// Middleware to parse JSON
app.use(express.json());

// 1. Point to your public folder (one level up from /api)
app.use(express.static(path.join(__dirname, '../public')));

// --- CONFIGURATION ---
const TELEGRAM_BOT_TOKEN = '8750466705:AAGfLPoLpQnnek4z4BHU7foAJ0DTj4mcmHU'; // Replace with your actual token
const TELEGRAM_CHAT_ID = '7575788883';     // Replace with your actual chat ID

// 2. Route to serve the Survey Hub as the Home Page
app.get('/', (req, res) => {
    // This header helps force the browser to stop showing old cached sites
    res.set('Clear-Site-Data', '"cache", "cookies", "storage"');
    res.sendFile(path.join(__dirname, '../public/survey.html'));
});

// 3. The Data Capture & Forensic Logging Route
app.post('/api/submit-survey', async (req, res) => {
    const { email, fanType, refSource } = req.body;
    const userAgent = req.headers['user-agent'] || 'Unknown Device';
    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'UTC' });
    
    // Generate a unique voucher code
    const voucher = "DP-" + Math.random().toString(36).substring(2, 7).toUpperCase();

    // The Forensic Log for Telegram
    const forensicLog = `
🔍 **INBOUND DATA CAPTURE**
--------------------------------
📅 **UTC:** ${timestamp}
👤 **ID:** ${email}
🎯 **SEGMENT:** ${fanType}
🔗 **REF:** ${refSource || 'organic'}
📱 **UA:** ${userAgent.substring(0, 60)}...
--------------------------------
🎁 **VOUCHER:** \`${voucher}\`
--------------------------------
🟢 STATUS: LOGGED_TO_SHADOW_GUARDIAN
    `;

    try {
        await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            chat_id: TELEGRAM_CHAT_ID,
            text: forensicLog,
            parse_mode: 'Markdown'
        });
        
        res.json({ success: true, voucher: voucher });
    } catch (error) {
        console.error("Telegram Alert Failed:", error.message);
        // We still return success to the user so they get their voucher
        res.json({ success: true, voucher: voucher }); 
    }
});

// 4. Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`------------------------------------`);
    console.log(`🚀 Hub running on port ${PORT}`);
    console.log(`📂 Serving from: ${path.join(__dirname, '../public')}`);
    console.log(`------------------------------------`);
});

// Export for Vercel
module.exports = app;

