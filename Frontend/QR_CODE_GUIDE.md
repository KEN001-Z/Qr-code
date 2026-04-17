# QR Code Attendance System - Implementation Guide

## 📋 Overview

This QR code attendance system has been redesigned to separate the roles:
- **Admin**: Generates QR codes that refresh every 60 seconds
- **Student**: Scans QR codes using their phone to mark attendance

---

## 🏗️ System Architecture

### New Files Created

1. **qr-generator.html** - Admin QR Code Generator Page
   - Displays a dynamically generated QR code
   - QR code changes every 60 seconds
   - Shows session ID, countdown timer, and attendance stats
   - Download and copy functionality

2. **qr-scanner.html** - Student QR Code Scanner Page
   - Uses device camera to scan QR codes
   - Includes manual entry fallback (type session ID)
   - Torch/flashlight toggle for low-light conditions
   - Mobile-optimized interface

3. **qr-generator.js** - QR Code Generation Logic
   - Generates unique session IDs with timestamps
   - Manages 60-second auto-refresh cycle
   - Tracks attendance statistics
   - Uses QRCode.js library

4. **qr-scanner.js** - QR Code Scanning Logic
   - Accesses device camera
   - Real-time QR code detection
   - Validates session IDs
   - Records attendance to localStorage

5. **qr-styles.css** - Mobile-Responsive Styling
   - Fully responsive for all phone sizes
   - Dark mode for scanner
   - Touch-friendly controls
   - Landscape mode support

---

## 🔄 User Flow

### Admin Flow
1. Admin logs in to **Home.html**
2. Clicks **"Generate QR Code"** button
3. Opens **qr-generator.html**
4. QR code displays with:
   - Unique session ID (e.g., `ATT-123456-ABC789`)
   - Countdown showing time remaining (60 seconds)
   - Current time
   - Attendance statistics
5. QR code automatically regenerates every 60 seconds
6. Admin can:
   - Download QR code as image
   - Copy session ID to clipboard
   - Manually regenerate immediately
   - View today's attendance stats

### Student Flow
1. Student logs in to **student.html**
2. Clicks **"Scan QR Code"** button in Quick Actions
3. Opens **qr-scanner.html**
4. Camera permission prompt appears
5. Student points phone at QR code
6. System automatically detects and validates QR code
7. On success:
   - Shows confirmation message
   - Records attendance with timestamp
   - Returns to continue scanning or go back
8. Fallback option to manually enter session ID

---

## 📱 Mobile Optimization

The system is fully optimized for mobile devices:

### Portrait Mode
- Full-screen camera feed
- Large touch targets for buttons
- Readable status messages
- Instruction cards with icons

### Landscape Mode
- Optimized layout for landscape orientation
- Reduced header height to maximize camera view
- Touch-friendly button positioning

### Device Support
- Works on both iOS and Android
- Responsive design for 320px to 1920px widths
- Handles all phone aspect ratios
- Fallback for devices without camera permission

---

## 🔐 Session ID Format

Session IDs follow this pattern: `ATT-XXXXXX-XXXXXX`
- `ATT` - Prefix (Attendify)
- First `XXXXXX` - Last 6 digits of timestamp
- Second `XXXXXX` - Random alphanumeric (6 chars)

Example: `ATT-534215-KM9X2F`

---

## 📊 Attendance Tracking

### Data Storage
All attendance records are stored in browser's localStorage:
```javascript
{
  studentEmail: "student@example.com",
  studentName: "John Doe",
  sessionId: "ATT-534215-KM9X2F",
  timestamp: "2026-04-15T14:30:45.123Z",
  type: "qr-scan"
}
```

### Statistics
The generator tracks:
- Total scans today
- Unique students scanned
- Attendance rate percentage
- Session status (ACTIVE/EXPIRED)

---

## ⚙️ Technical Details

### Libraries Used

1. **QRCode.js** (for generation)
   - Generates QR codes on the fly
   - Customizable colors and size
   - Location: CDN link in qr-generator.html

2. **jsQR** (for scanning)
   - Decodes QR codes from canvas
   - Works in real-time with video stream
   - Location: CDN link in qr-scanner.html

3. **Font Awesome** (icons)
   - UI icons throughout the system
   - CDN link included in HTML files

### Browser APIs Used

- `getUserMedia()` - Access camera
- `Canvas API` - Image processing
- `localStorage` - Data persistence
- `Clipboard API` - Copy to clipboard
- `Web Audio API` - Success sound

---

## 🔒 Security Features

1. **Session Validation**
   - QR codes expire after 60 seconds
   - Each session has a unique ID
   - Manual entry prevents brute force

2. **Admin Verification**
   - Only admin users can access generator
   - Student-only verification on scanner page
   - Role-based access control

3. **Data Validation**
   - Session ID format validation (regex)
   - Email verification
   - Timestamp checking

---

## ⚡ Auto-Refresh Mechanism

### 60-Second Cycle
1. QR code generated with unique session ID
2. System displays countdown from 60→0 seconds
3. At 60 seconds elapsed:
   - New session ID generated
   - QR code regenerated
   - Countdown resets
   - Previous session marked as expired
4. Automatic loop continues throughout admin session

```javascript
// Auto-refresh every 60 seconds
setInterval(() => {
    regenerateQR();
}, 60000);
```

---

## 🛠️ Configuration

### Modifying Refresh Interval

To change QR code refresh interval, edit **qr-generator.js**:

```javascript
// Change 60000 (milliseconds) to desired interval
// 60000 = 60 seconds, 30000 = 30 seconds, etc.
setInterval(() => {
    regenerateQR();
}, 60000);  // Change this value
```

### Customizing Colors

Edit **qr-styles.css** root variables:

```css
:root {
    --primary-color: #2563eb;      /* Admin pages */
    --secondary-color: #10b981;    /* Scanner accents */
    --success-color: #10b981;      /* Success messages */
    --danger-color: #ef4444;       /* Error messages */
}
```

---

## 🚀 Usage Instructions

### For Admin Users

1. **Start Session**
   - Log in to Attendify
   - Click "Generate QR Code" on dashboard
   - Share code with students (display on screen/projector)

2. **Monitor Attendance**
   - Watch stats update in real-time
   - See total scans and unique students
   - Track attendance rate percentage

3. **Download for Later**
   - Use "Download QR Code" button
   - Save for future use
   - Print if needed

4. **Manage Sessions**
   - Auto-refreshes every 60 seconds
   - Click "Generate Now" to refresh immediately
   - Copy session ID to share alternatively

### For Student Users

1. **Access Scanner**
   - Login to Attendify
   - Click "Scan QR Code" in Quick Actions
   - Allow camera permission when prompted

2. **Scan QR Code**
   - Position phone at QR code
   - Keep camera steady
   - System auto-detects and validates
   - Confirmation appears when scanned

3. **Manual Entry (Fallback)**
   - Click "Enter Code Manually"
   - Type session ID shown by admin
   - System validates and records attendance

4. **Torch Feature**
   - Click light bulb icon for flashlight
   - Useful in low-light conditions
   - Auto-detects device capability

---

## 🐛 Troubleshooting

### Scanner Issues

**Camera not working?**
- Check browser permissions
- Allow camera access in system settings
- Try refreshing the page
- Use Firefox or Chrome for best compatibility

**QR code not detecting?**
- Ensure good lighting
- Hold phone steady
- Code should be 15-30cm away
- Try manual entry as fallback

**Torch not working?**
- Some devices don't support torch
- Try alternative lighting methods
- Feature gracefully falls back on unsupported devices

### Generator Issues

**QR code not generating?**
- Clear browser cache
- Check internet connection
- Verify admin access level
- Check browser console for errors

**Stats not updating?**
- Ensure localStorage is enabled
- Check browser's storage quota
- Clear old records if needed

---

## 📈 Future Enhancements

Potential improvements:
1. Server-side session tracking
2. Real-time stats sync across sessions
3. Photo ID verification before attendance
4. Geolocation validation
5. Integration with student database
6. Export attendance reports to PDF/Excel
7. Push notifications for admins
8. Bulk QR code generation for events

---

## 📝 Notes

- All attendance data stored locally in browser
- Clear browser data = reset attendance records
- QR codes are unique per session (60-second windows)
- System works offline after initial load
- Mobile browser must support getUserMedia API

---

## 📞 Support

For issues or questions:
1. Check browser console (F12) for errors
2. Verify user roles and permissions
3. Ensure all files are in /Frontend/ directory
4. Test on latest browser versions
5. Check localStorage is not full

---

**Last Updated**: April 15, 2026  
**System Version**: 1.0.0  
**License**: Internal Use Only
