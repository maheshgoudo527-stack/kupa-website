# KUPA OTP Login System

A complete OTP-based login system with mobile number verification.

## Components

### Frontend
- **simple_login.html** - Login page with First Name, Last Name, Country, Mobile Number
- Features:
  - Country code auto-detection and prefixing
  - Country-specific phone number validation
  - OTP submission via backend API
  - Responsive design with brinjal button styling

### Backend
- **server.js** - Node.js Express server for OTP generation and verification
- **Endpoints:**
  - `POST /api/send-otp` - Generate OTP and send to mobile
  - `POST /api/verify-otp` - Verify OTP provided by user
  - `GET /api/test-otp/:phoneNumber` - (Demo) View OTP for testing

## Setup & Run

### Prerequisites
- Node.js and npm installed
- To test, open in a modern browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Install dependencies:**
```bash
cd /home/avlvizi/Desktop/50
npm install
```

2. **Start the backend server:**
```bash
npm start
```

You should see:
```
🚀 KUPA OTP Server running on http://localhost:3000
```

3. **Open the login page:**
- Open `simple_login.html` in your browser
- Or serve it via a simple HTTP server:
```bash
# In another terminal, in the same directory
npx http-server -p 8000
# Then open http://localhost:8000/simple_login.html
```

## How to Use

1. Fill in First Name and Last Name
2. Select your Country (e.g., India)
3. Enter your Mobile Number (without country code; it auto-prefixes)
4. Click "Send OTP"
5. The OTP will be displayed in the terminal/console
6. Enter the OTP in the form and click "Verify OTP"
7. Login successful!

## SMS Integration (Optional)

To enable **real SMS delivery**, update `server.js`:

### Option 1: Twilio (Recommended)
```bash
npm install twilio
```

Then set environment variables:
```bash
export TWILIO_ACCOUNT_SID="your_sid_here"
export TWILIO_AUTH_TOKEN="your_token_here"
export TWILIO_PHONE_NUMBER="+1234567890"
```

Uncomment the Twilio section in `server.js`.

### Option 2: AWS SNS
```bash
npm install aws-sdk
```

Update `server.js` with your AWS credentials and SNS configuration.

### Option 3: Other SMS Service
Modify the `sendSMS()` function in `server.js` to use your preferred SMS provider.

## Demo Mode (Current)

The backend currently runs in **demo mode**: OTP is printed to the console instead of sent via SMS. This is perfect for testing without API keys.

Check the terminal/console where the server is running to see the OTP.

## Security Notes

⚠️ **This is a demo implementation. For production:**
- Store OTP data in a database (not in-memory)
- Use HTTPS for all API calls
- Implement rate limiting
- Add user authentication after OTP verification
- Use signed/encrypted OTP tokens
- Store hashed OTPs instead of plaintext

## Architecture

```
┌─────────────────┐
│                 │
│  Browser        │
│  (HTML/JS)      │
│                 │
└────────┬────────┘
         │ HTTP
         │ POST /api/send-otp
         │ POST /api/verify-otp
         │
┌────────▼────────┐
│                 │
│  Node.js        │
│  server.js      │
│  (Express)      │
│                 │
└────────┬────────┘
         │
         ├─→ OTP Storage (in-memory)
         │
         └─→ SMS Service (configured)
```

## Troubleshooting

**"Cannot connect to server"**
- Ensure server is running: `npm start`
- Check if port 3000 is available
- Try accessing http://localhost:3000/api/test-otp/+911234567890 in browser

**"CORS error"**
- Backend has CORS enabled, check browser console for details
- Ensure frontend URL is allowed in server.js

**"OTP not received"**
- Check terminal where `npm start` is running
- OTP will be printed to console in demo mode

## Files

- `simple_login.html` - Frontend login page
- `server.js` - Backend OTP server
- `package.json` - Node.js dependencies
- `README.md` - This file

---

**Ready to go!** Start with `npm install && npm start`, then open `simple_login.html`.
