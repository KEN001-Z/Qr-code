// ===== QR CODE SCANNER SCRIPT =====
// IMPORTANT: This script should ONLY run on the qr-scanner.html page
// Prevents interference with admin QR generator

if (document.getElementById('scannerVideo') === null) {
    console.warn('⚠️ Scanner library loaded on wrong page. Stopping execution.');
    // Don't execute scanner on non-scanner pages
}

// State management
let scannerState = {
    video: null,
    canvas: null,
    canvasContext: null,
    stream: null,
    scanningActive: false,
    isManualEntry: false,
    torchActive: false,
    currentSessionId: null,
    studentInfo: {}
};

// Initialize scanner on page load
document.addEventListener('DOMContentLoaded', () => {
    // Check if student access is enabled
    const adminSettings = JSON.parse(localStorage.getItem('admin_settings') || '{}');
    const studentAccessEnabled = adminSettings.system?.studentAccessEnabled !== false; // Default to true
    if (!studentAccessEnabled) {
        // Show system disabled message instead of redirecting
        setTimeout(() => {
            showSystemDisabledModal();
        }, 500);
        return;
    }

    scannerState.video = document.getElementById('scannerVideo');
    scannerState.canvas = document.getElementById('scannerCanvas');
    
    // SAFETY CHECK: Only run on qr-scanner.html page
    if (!scannerState.canvas) {
        console.error('⚠️ Scanner canvas not found - page is not qr-scanner.html');
        showToast('Error loading scanner page', 'error');
        return;
    }
    
    if (!scannerState.video) {
        console.error('⚠️ Scanner video element not found - page is not qr-scanner.html');
        showToast('Error loading scanner page', 'error');
        return;
    }
    
    scannerState.canvasContext = scannerState.canvas.getContext('2d');
    
    // CLEANUP: Remove shared data that might cause conflicts with admin page
    try {
        // Prevent interference from admin generated QR codes
        if (localStorage.getItem('attendanceRecords')) {
            console.warn('⚠️ Cleaning up old shared attendance records to prevent conflicts...');
            // Don't use this key anymore - use student-specific keys
            // Keep it for backwards compatibility but won't use it
        }
    } catch (error) {
        console.error('Cleanup warning:', error);
    }
    
    // Get student info from localStorage
    if (!getStudentInfo()) {
        return; // Stop if student info couldn't be loaded
    }
    
    // Request camera permission and start scanning
    requestCameraPermission();
});

/**
 * Get student information from localStorage
 */
function getStudentInfo() {
    try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        const userProfiles = JSON.parse(localStorage.getItem('welsu_profiles') || '{}');
        
        // Get student name from profile or currentUser
        let studentName = currentUser.name || 'Student';
        
        // Try to get full name from profile
        if (currentUser.email && userProfiles[currentUser.email.toLowerCase()]) {
            const profile = userProfiles[currentUser.email.toLowerCase()];
            if (profile.fullname) {
                studentName = profile.fullname;
            }
        }
        
        scannerState.studentInfo = {
            email: currentUser.email || 'unknown@example.com',
            name: studentName,
            userType: currentUser.userType || 'student'
        };
        
        console.log('Student info loaded:', scannerState.studentInfo);
        
        // Verify it's a student (not admin)
        if (scannerState.studentInfo.userType === 'admin') {
            showToast('❌ Admin users cannot scan. Redirecting...', 'error');
            setTimeout(() => {
                window.location.href = 'Home.html#dashboard';
            }, 1500);
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('Error getting student info:', error);
        showToast('Error loading student information', 'error');
        return false;
    }
}

/**
 * Request camera permission and initialize video stream
 */
async function requestCameraPermission() {
    try {
        // Check if HTTPS or localhost
        const isSecureContext = window.isSecureContext || window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        
        if (!isSecureContext) {
            console.warn('⚠️  Camera access requires HTTPS or localhost');
            showToast('⚠️  Camera requires HTTPS or localhost. Please access the app securely.', 'warning');
            showCameraError('Camera access requires a secure connection (HTTPS)');
            return;
        }
        
        // Check if getUserMedia is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.error('❌ getUserMedia not supported on this device');
            showToast('Camera not supported on this device', 'error');
            showCameraError('Camera is not supported on this device');
            return;
        }
        
        const constraints = {
            video: {
                facingMode: 'environment',
                width: { min: 320, ideal: 640, max: 1280 },
                height: { min: 240, ideal: 480, max: 720 }
            },
            audio: false
        };
        
        console.log('Requesting camera permission...');
        scannerState.stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        if (scannerState.video) {
            scannerState.video.srcObject = scannerState.stream;
            
            // Start scanning once video is ready
            scannerState.video.onloadedmetadata = () => {
                console.log('✅ Camera ready, starting scan...');
                scannerState.video.play().then(() => {
                    startScanning();
                }).catch(err => {
                    console.error('Error playing video:', err);
                    showToast('Error starting video playback', 'error');
                });
            };
        }
        
        console.log('✅ Camera permission granted');
        
        // Hide error message if shown
        const errorEl = document.getElementById('cameraError');
        if (errorEl) {
            errorEl.classList.add('hidden');
        }
    } catch (error) {
        console.error('❌ Camera error:', error.name, error.message);
        
        // Provide specific error messages
        let errorMessage = 'Camera access denied. ';
        if (error.name === 'NotAllowedError') {
            errorMessage = 'You denied camera access. Tap the retry button or allow it in your browser settings.';
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
            errorMessage = 'No camera device found. Please check your device.';
        } else if (error.name === 'NotReadableError') {
            errorMessage = 'Camera is already in use by another app. Please close other apps using the camera.';
        }
        
        showCameraError(errorMessage);
    }
}

/**
 * Show camera error message
 */
function showCameraError(customMessage) {
    const errorEl = document.getElementById('cameraError');
    if (errorEl) {
        errorEl.classList.remove('hidden');
        // Update error message if custom message provided
        if (customMessage) {
            const errorMsg = errorEl.querySelector('p');
            if (errorMsg) {
                errorMsg.textContent = customMessage;
            }
        }
    }
    scannerState.scanningActive = false;
}

/**
 * Start scanning for QR codes
 */
function startScanning() {
    scannerState.scanningActive = true;
    scanQRCode();
}

/**
 * Main scanning loop
 */
function scanQRCode() {
    if (!scannerState.scanningActive || !scannerState.video || !scannerState.canvas) {
        return;
    }
    
    try {
        // Check if video is ready
        if (scannerState.video.videoWidth === 0 || scannerState.video.videoHeight === 0) {
            // Video not ready yet, retry
            requestAnimationFrame(scanQRCode);
            return;
        }
        
        // Set canvas dimensions to match video
        scannerState.canvas.width = scannerState.video.videoWidth;
        scannerState.canvas.height = scannerState.video.videoHeight;
        
        // Draw current video frame to canvas
        scannerState.canvasContext.drawImage(
            scannerState.video,
            0, 0,
            scannerState.canvas.width,
            scannerState.canvas.height
        );
        
        // Get image data
        const imageData = scannerState.canvasContext.getImageData(
            0, 0,
            scannerState.canvas.width,
            scannerState.canvas.height
        );
        
        // Decode QR code using jsQR library
        if (typeof jsQR === 'undefined') {
            console.warn('jsQR library not loaded yet');
            requestAnimationFrame(scanQRCode);
            return;
        }
        
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inverted: false
        });
        
        if (code) {
            // QR code found!
            console.log('🎯 QR Code detected:', code.data);
            handleQRCodeDetected(code.data);
            return; // Stop scanning after finding code
        }
    } catch (error) {
        console.error('Error during QR scanning:', error);
    }
    
    // Continue scanning
    if (scannerState.scanningActive) {
        requestAnimationFrame(scanQRCode);
    }
}

/**
 * Handle detected QR code
 */
function handleQRCodeDetected(qrData) {
    console.log('QR Code detected:', qrData);
    
    // Stop scanning
    scannerState.scanningActive = false;
    
    // Validate QR code format (should be session ID)
    if (validateSessionId(qrData)) {
        scannerState.currentSessionId = qrData;
        
        // Record attendance first
        const success = recordStudentAttendance(qrData);
        
        if (success) {
            // Show success modal
            showResultModal(true, '✅ Attendance Marked!', `Hello ${scannerState.studentInfo.name}, your attendance has been recorded successfully.`);
            
            // Play success sound
            playSuccessSound();
        } else {
            // Show error
            showResultModal(false, '❌ Error', 'Failed to record attendance. Please try again.');
        }
    } else {
        showResultModal(false, '❌ Invalid QR Code', 'This is not a valid Attendify QR code. Please try again with a valid code.');
        
        // Resume scanning after 2 seconds if not in manual mode
        setTimeout(() => {
            if (!scannerState.isManualEntry) {
                scannerState.scanningActive = true;
                scanQRCode();
            }
        }, 2000);
    }
}

/**
 * Validate session ID format
 */
function validateSessionId(data) {
    // Session ID format: ATT-XXXXXX-XXXXXX (6 digits-6 alphanumeric)
    const sessionIdPattern = /^ATT-\d{6}-[A-Z0-9]{6}$/;
    const isValid = sessionIdPattern.test(data);
    
    if (!isValid) {
        console.warn('Invalid session ID format:', data);
    }
    
    return isValid;
}

/**
 * Record student attendance
 */
function recordStudentAttendance(sessionId) {
    try {
        // Validate student info
        if (!scannerState.studentInfo || !scannerState.studentInfo.email) {
            console.error('Student information incomplete');
            showToast('Error: Student information not found', 'error');
            return false;
        }
        
        const attendanceRecord = {
            studentEmail: scannerState.studentInfo.email,
            studentName: scannerState.studentInfo.name || 'Student',
            sessionId: sessionId,
            timestamp: new Date().toISOString(),
            type: 'qr-scan'
        };
        
        // Save to localStorage - STUDENT RECORDS KEY
        try {
            const studentAttendanceKey = `studentAttendanceRecords_${scannerState.studentInfo.email}`;
            const records = JSON.parse(localStorage.getItem(studentAttendanceKey) || '[]');
            records.push(attendanceRecord);
            localStorage.setItem(studentAttendanceKey, JSON.stringify(records));
            
            console.log('✅ Attendance recorded:', attendanceRecord);
            return true;
        } catch (storageError) {
            console.error('Storage error:', storageError);
            showToast('Error saving attendance record', 'error');
            return false;
        }
    } catch (error) {
        console.error('Error recording attendance:', error);
        showToast('Error recording attendance', 'error');
        return false;
    }
}

/**
 * Show result modal
 */
function showResultModal(success, title, message) {
    const modal = document.getElementById('resultModal');
    const resultIcon = document.getElementById('resultIcon');
    const resultTitle = document.getElementById('resultTitle');
    const resultMessage = document.getElementById('resultMessage');
    
    if (success) {
        resultIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
        resultIcon.className = 'result-icon success';
    } else {
        resultIcon.innerHTML = '<i class="fas fa-times-circle"></i>';
        resultIcon.className = 'result-icon error';
    }
    
    resultTitle.textContent = title;
    resultMessage.textContent = message;
    
    if (modal) {
        modal.classList.remove('hidden');
    }
}

/**
 * Close result modal
 */
function closeResultModal() {
    const modal = document.getElementById('resultModal');
    modal.classList.add('hidden');
    
    // Resume scanning if not in manual mode
    if (!scannerState.isManualEntry) {
        scannerState.scanningActive = true;
        scanQRCode();
    }
}

/**
 * Toggle torch/flashlight
 */
function toggleTorch() {
    const torchBtn = document.getElementById('torchBtn');
    
    if (!scannerState.stream) {
        showToast('Camera not ready', 'warning');
        return;
    }
    
    try {
        const track = scannerState.stream.getVideoTracks()[0];
        
        if (!track.getCapabilities().torch) {
            showToast('Torch not supported on this device', 'warning');
            return;
        }
        
        scannerState.torchActive = !scannerState.torchActive;
        
        track.applyConstraints({
            advanced: [{ torch: scannerState.torchActive }]
        }).then(() => {
            if (scannerState.torchActive) {
                torchBtn.classList.add('active');
                showToast('Flashlight on', 'info');
            } else {
                torchBtn.classList.remove('active');
                showToast('Flashlight off', 'info');
            }
        });
    } catch (error) {
        console.error('Error toggling torch:', error);
        showToast('Error toggling flashlight', 'error');
    }
}

/**
 * Toggle manual entry form
 */
function toggleManualEntry() {
    const form = document.getElementById('manualEntryForm');
    const videoContainer = document.querySelector('.video-container');
    const instructions = document.querySelector('.scanner-instructions');
    const manualEntryBtn = document.querySelector('.manual-entry');
    
    scannerState.isManualEntry = !scannerState.isManualEntry;
    
    if (scannerState.isManualEntry) {
        // Show manual entry form
        form.classList.remove('hidden');
        videoContainer.style.display = 'none';
        instructions.style.display = 'none';
        manualEntryBtn.style.display = 'none';
        
        // Focus input
        setTimeout(() => {
            document.getElementById('manualSessionId').focus();
        }, 100);
    } else {
        // Show camera
        form.classList.add('hidden');
        videoContainer.style.display = 'flex';
        instructions.style.display = 'grid';
        manualEntryBtn.style.display = 'block';
        
        // Resume scanning
        if (!scannerState.scanningActive) {
            scannerState.scanningActive = true;
            scanQRCode();
        }
    }
}
function submitManualEntry() {
    const input = document.getElementById('manualSessionId');
    const sessionId = input.value.trim().toUpperCase();
    
    if (!sessionId) {
        showToast('Please enter a session ID', 'warning');
        return;
    }
    
    // Validate format
    if (validateSessionId(sessionId)) {
        handleQRCodeDetected(sessionId);
    } else {
        showToast('Invalid session ID format', 'error');
        input.focus();
    }
}

/**
 * Play success sound (optional)
 */
function playSuccessSound() {
    try {
        // Create a simple beep using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
        console.log('Audio context not available:', error);
    }
}

/**
 * Navigate back
 */
function goBack() {
    // Stop scanning and cleanup
    scannerState.scanningActive = false;
    
    // Stop video stream to prevent camera from staying on
    if (scannerState.stream) {
        scannerState.stream.getTracks().forEach(track => {
            track.stop();
            console.log('Camera track stopped');
        });
    }
    
    // Go back to student page
    window.location.href = 'student.html#my-attendance';
}

// ========== SYSTEM DISABLED MODAL ==========
function showSystemDisabledModal() {
    // Create modal if it doesn't exist
    let modal = document.getElementById('systemDisabledModal');
    if (!modal) {
        const modalHTML = `
            <div id="systemDisabledModal" class="notification-modal-backdrop" style="z-index: 10000;">
                <div class="notification-modal-content" onclick="event.stopPropagation()">
                    <div class="notification-modal-header">
                        <h2><i class="fas fa-exclamation-triangle" style="color: #f59e0b;"></i> System Access Disabled</h2>
                    </div>
                    <div class="notification-modal-body">
                        <div class="system-disabled-message">
                            <i class="fas fa-lock" style="font-size: 48px; color: #6b7280; margin-bottom: 20px;"></i>
                            <h3>System Temporarily Unavailable</h3>
                            <p>The system has been disabled by the administrator. Please try again later or contact support if you need assistance.</p>
                            <div class="system-disabled-actions" style="margin-top: 30px;">
                                <button class="btn btn-secondary" onclick="closeSystemDisabledModal()">OK</button>
                                <button class="btn btn-primary" onclick="logoutUser()" style="margin-left: 10px;">Logout</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        modal = document.getElementById('systemDisabledModal');

        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeSystemDisabledModal();
            }
        });
    }

    modal.classList.add('active');
}

function closeSystemDisabledModal() {
    const modal = document.getElementById('systemDisabledModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Cleanup on page unload
 */
window.addEventListener('beforeunload', () => {
    if (scannerState.stream) {
        scannerState.stream.getTracks().forEach(track => track.stop());
    }
    scannerState.scanningActive = false;
});
