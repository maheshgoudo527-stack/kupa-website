const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Store OTP data in memory (for demo; use database in production)
const otpStore = {};

// Configure SMS service (currently using mock/console; upgrade to Twilio/AWS SNS)
// For real SMS, install: npm install twilio
// Then uncomment the Twilio config below and update sendSMS() function

// ===== TWILIO CONFIG (optional) =====
// const twilio = require('twilio');
// const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
// const TWILIO_PHONE = process.env.TWILIO_PHONE_NUMBER;

/**
 * Send OTP to mobile number (currently mock; integrate with Twilio/AWS SNS for real SMS)
 */
function sendSMS(phoneNumber, otp) {
    /* OPTION 1: Real SMS via Twilio (requires API keys)
    return twilioClient.messages.create({
        body: `Your KUPA login OTP is: ${otp}. Valid for 5 minutes.`,
        from: TWILIO_PHONE,
        to: phoneNumber
    });
    */

    /* OPTION 2: Real SMS via AWS SNS (requires API keys)
    const AWS = require('aws-sdk');
    const sns = new AWS.SNS();
    return sns.publish({
        Message: `Your KUPA login OTP is: ${otp}. Valid for 5 minutes.`,
        PhoneNumber: phoneNumber
    }).promise();
    */

    // OPTION 3: Mock SMS (demo mode - logs to console)
    console.log(`\n📱 SMS Sent to ${phoneNumber}: Your KUPA login OTP is: ${otp}`);
    console.log(`   Valid for 5 minutes.\n`);
    return Promise.resolve({ success: true });
}

/**
 * POST /api/send-otp
 * Receive mobile number, generate OTP, send SMS, return status
 */
app.post('/api/send-otp', async (req, res) => {
    try {
        const { phoneNumber } = req.body;

        if (!phoneNumber || phoneNumber.length < 8) {
            return res.status(400).json({ error: 'Invalid phone number' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = Date.now() + 5 * 60 * 1000; // 5 minutes

        // Store OTP
        otpStore[phoneNumber] = { otp, expiry, attempts: 0 };

        // Send SMS (mock or real)
        await sendSMS(phoneNumber, otp);

        res.json({
            success: true,
            message: `OTP sent to ${phoneNumber}`,
            phoneNumber: phoneNumber
        });
    } catch (error) {
        console.error('Error sending OTP:', error);
        res.status(500).json({ error: 'Failed to send OTP' });
    }
});

/**
 * POST /api/verify-otp
 * Verify OTP entered by user
 */
app.post('/api/verify-otp', (req, res) => {
    try {
        const { phoneNumber, otp } = req.body;

        if (!phoneNumber || !otp) {
            return res.status(400).json({ error: 'Phone number and OTP required' });
        }

        const stored = otpStore[phoneNumber];

        if (!stored) {
            return res.status(400).json({ error: 'OTP not found. Please send OTP first.' });
        }

        // Check expiry
        if (Date.now() > stored.expiry) {
            delete otpStore[phoneNumber];
            return res.status(400).json({ error: 'OTP expired. Please send a new OTP.' });
        }

        // Limit attempts
        if (stored.attempts >= 3) {
            delete otpStore[phoneNumber];
            return res.status(400).json({ error: 'Too many failed attempts. Please request a new OTP.' });
        }

        // Verify OTP
        if (otp.trim() !== stored.otp) {
            stored.attempts += 1;
            return res.status(400).json({
                error: `Incorrect OTP. Attempts: ${stored.attempts}/3`,
                attempts: stored.attempts
            });
        }

        // Success - delete OTP
        delete otpStore[phoneNumber];
        res.json({
            success: true,
            message: 'Login successful!',
            phoneNumber: phoneNumber
        });
    } catch (error) {
        console.error('Error verifying OTP:', error);
        res.status(500).json({ error: 'Verification failed' });
    }
});

/**
 * GET /api/test-otp/:phoneNumber
 * (Demo only) View the OTP sent to a phone number for testing purposes
 */
app.get('/api/test-otp/:phoneNumber', (req, res) => {
    const { phoneNumber } = req.params;
    const stored = otpStore[phoneNumber];

    if (!stored) {
        return res.status(404).json({ error: 'No OTP found for this number' });
    }

    res.json({
        phoneNumber: phoneNumber,
        otp: stored.otp,
        expiresIn: Math.max(0, Math.round((stored.expiry - Date.now()) / 1000)) + 's',
        message: 'This endpoint is for testing only. Use this OTP to verify in frontend.'
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 KUPA OTP Server running on http://localhost:${PORT}`);
    console.log(`\nEndpoints:`);
    console.log(`  POST /api/send-otp       - Send OTP to mobile number`);
    console.log(`  POST /api/verify-otp     - Verify OTP`);
    console.log(`  GET  /api/test-otp/:num  - (Demo) View OTP for testing\n`);
});
