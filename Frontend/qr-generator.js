// ===== QR CODE GENERATOR SCRIPT =====
// IMPORTANT: This script should ONLY run on the qr-generator.html page
// Add safety check to prevent interference with other pages

if (document.getElementById('qrcodeContainer') === null) {
    console.warn('⚠️ QRCode library loaded on wrong page. Stopping execution.');
    // Don't execute QRCode generator on non-generator pages
}

// State management
let generatorState = {
    sessionId: null,
    sessionStartTime: null,
    qrRefreshInterval: null,
    countdownInterval: null,
    qrCode: null,
    totalScans: 0,
    uniqueStudents: new Set(),
    isAdmin: false
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // SAFETY CHECK: Only run on qr-generator.html page
    if (!document.getElementById('qrcodeContainer')) {
        console.log('⚠️ QRCode generator not initialized - page is not qr-generator.html');
        return; // Exit if not on generator page
    }

    console.log('📄 Page loaded, waiting for admin verification...');
    
    // CLEANUP: Remove old shared attendance records if needed
    try {
        // If old shared data exists, don't interfere with it
        if (localStorage.getItem('attendanceRecords')) {
            console.log('ℹ️ Old shared attendance records detected - using admin-specific key instead');
        }
    } catch (error) {
        console.error('Cleanup warning:', error);
    }
    
    // Verify admin access first
    if (!verifyAdminAccess()) {
        console.log('❌ Admin authorization failed');
        return; // Don't continue if not admin
    }
    
    console.log('✅ Admin authorized, waiting for QRCode library...');
    
    // Wait for QRCode library to load with timeout
    let libraryCheckAttempts = 0;
    const maxAttempts = 150; // 15 seconds max (150 * 100ms)
    
    function waitForQRLibrary() {
        libraryCheckAttempts++;
        
        // Log progress every 10 attempts
        if (libraryCheckAttempts % 10 === 0) {
            const seconds = (libraryCheckAttempts / 10);
            console.log(`⏳ Waiting for QRCode library... (${seconds}s elapsed)`);
            console.log(`   QRCode available: ${typeof QRCode !== 'undefined'}`);
            console.log(`   Window.QRCode: ${window.QRCode ? 'exists' : 'undefined'}`);
        }
        
        // Check if QRCode library is available
        if (typeof QRCode !== 'undefined' && window.QRCode) {
            console.log('✅ QRCode library detected successfully');
            console.log('   QRCode.CorrectLevel:', window.QRCode.CorrectLevel ? 'available' : 'undefined');
            startQRGenerator();
            return;
        }
        
        // Check if we've exceeded max attempts
        if (libraryCheckAttempts >= maxAttempts) {
            console.error('❌ QRCode library failed to load after 15 seconds');
            console.error('   Current window.QRCode:', window.QRCode);
            console.error('   typeof QRCode:', typeof QRCode);
            showToast('⚠️ QR Code library failed to load. Please check your internet connection and refresh the page.', 'error');
            
            // Show detailed error in page
            const container = document.getElementById('qrcodeContainer');
            if (container) {
                container.innerHTML = `<div style="text-align: center; padding: 2rem; color: #ef4444; line-height: 1.6;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 2.5rem; margin-bottom: 1rem; display: block;"></i>
                    <h3>QR Code Library Failed to Load</h3>
                    <p>The QR code library couldn't download from the internet.</p>
                    <p style="font-size: 0.9rem; margin-top: 1rem;">Try:</p>
                    <ul style="text-align: left; display: inline-block; margin-top: 0.5rem;">
                        <li>Checking your internet connection</li>
                        <li>Refreshing the page</li>
                        <li>Clearing browser cache and cookies</li>
                        <li>Trying a different browser</li>
                    </ul>
                    <button class="btn btn-primary" onclick="location.reload()" style="margin-top: 1.5rem;">
                        <i class="fas fa-redo"></i> Refresh Page
                    </button>
                </div>`;
            }
            return;
        }
        
        // Keep waiting
        setTimeout(waitForQRLibrary, 100);
    }
    
    // Start waiting for library
    waitForQRLibrary();
});

/**
 * Start QR generator after library is loaded
 */
function startQRGenerator() {
    try {
        console.log('🚀 Starting QR Generator...');
        
        // Initialize QR code generation
        initializeQRGenerator();
        
        // Start clock
        updateClock();
        setInterval(updateClock, 1000);
        
        // Start countdown
        startCountdown();
        
        // Auto-refresh QR code every 60 seconds
        generatorState.qrRefreshInterval = setInterval(() => {
            regenerateQR();
        }, 60000);
        
        console.log('✅ QR Generator fully initialized and working!');
        showToast('QR Code Generator Ready ✅', 'success');
    } catch (error) {
        console.error('Initialization error:', error);
        console.error('Error stack:', error.stack);
        showToast('Error initializing QR generator: ' + error.message, 'error');
    }
}

/**
 * Verify that the current user is an admin
 */
function verifyAdminAccess() {
    try {
        const currentUser = JSON.parse(localStorage.getItem('welsu_currentUser') || '{}');
        
        // Check if user is admin
        if (currentUser.email && currentUser.email.toLowerCase() === 'admin' && currentUser.userType === 'admin') {
            generatorState.isAdmin = true;
            console.log('✅ Admin access verified:', currentUser.email);
            return true;
        } else {
            // Not admin - show error and redirect
            console.warn('❌ Access denied. Current user:', currentUser);
            
            // Show toast first
            if (document.readyState === 'loading') {
                // DOM not ready yet, wait for it
                document.addEventListener('DOMContentLoaded', () => {
                    showToast('Access denied - Admin only', 'error');
                });
            } else {
                showToast('Access denied - Admin only', 'error');
            }
            
            // Redirect to login after 1.5 seconds
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
            
            return false;
        }
    } catch (error) {
        console.error('Error verifying admin access:', error);
        showToast('Authentication error', 'error');
        return false;
    }
}

/**
 * Initialize QR code generator
 */
function initializeQRGenerator() {
    // Generate initial session ID and QR code
    generateNewSessionId();
    generateQRCode();
}

/**
 * Generate a new session ID
 */
function generateNewSessionId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    generatorState.sessionId = `ATT-${timestamp.toString().slice(-6)}-${random}`;
    generatorState.sessionStartTime = new Date();
    
    // Update UI
    document.getElementById('sessionId').textContent = generatorState.sessionId;
    
    // Log for debugging
    console.log('New Session ID:', generatorState.sessionId);
}

/**
 * Generate QR code containing session ID
 */
function generateQRCode() {
    const container = document.getElementById('qrcodeContainer');
    
    // Clear previous QR code completely
    container.innerHTML = '';
    
    // Create new QR code
    if (!generatorState.sessionId) {
        container.innerHTML = `<div class="error-message"><i class="fas fa-exclamation-circle"></i><p>Session ID not generated</p></div>`;
        return;
    }
    
    try {
        // Check if QRCode library is available
        if (typeof QRCode === 'undefined') {
            console.error('QRCode library not available');
            container.innerHTML = `<div style="text-align: center; padding: 2rem; color: #ef4444;">
                <i class="fas fa-exclamation-circle" style="font-size: 2rem; margin-bottom: 0.5rem; display: block;"></i>
                <p>QR Code library not available. Retrying...</p>
            </div>`;
            return;
        }
        
        // Create QR code with jsDelivr library API
        new QRCode(container, {
            text: generatorState.sessionId,
            width: 280,
            height: 280,
            colorDark: '#2563eb',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        });
        
        console.log('✅ QR code generated successfully for:', generatorState.sessionId);
        
        // Ensure container is visible and properly sized
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.justifyContent = 'center';
        container.style.minHeight = '320px';
        
    } catch (error) {
        console.error('Error generating QR code:', error);
        container.innerHTML = `<div style="text-align: center; padding: 2rem; color: #ef4444;">
            <i class="fas fa-exclamation-circle" style="font-size: 2rem; margin-bottom: 0.5rem; display: block;"></i>
            <p>Error generating QR code</p>
            <p style="font-size: 0.9rem; margin-top: 0.5rem;">Error: ${error.message}</p>
            <button class="btn btn-primary" onclick="location.reload()" style="margin-top: 1rem;">
                <i class="fas fa-redo"></i> Refresh Page
            </button>
        </div>`;
    }
}

/**
 * Regenerate QR code immediately
 */
function regenerateQR() {
    console.log('Regenerating QR code...');
    
    // Show updating message briefly
    const container = document.getElementById('qrcodeContainer');
    const oldContent = container.innerHTML;
    
    generateNewSessionId();
    generateQRCode();
    startCountdown();
    
    // Show notification
    showToast('🔄 QR Code refreshed! New code is active.', 'success');
    
    // Log for debugging
    console.log('QR code regenerated:', generatorState.sessionId);
}

/**
 * Start countdown timer
 */
function startCountdown() {
    if (generatorState.countdownInterval) {
        clearInterval(generatorState.countdownInterval);
    }
    
    let secondsRemaining = 60;
    
    generatorState.countdownInterval = setInterval(() => {
        secondsRemaining--;
        
        const countdownEl = document.getElementById('countdown');
        if (countdownEl) {
            // Update countdown text
            if (secondsRemaining > 0) {
                countdownEl.textContent = secondsRemaining + 's';
                
                // Change color when approaching expiration
                if (secondsRemaining <= 10) {
                    countdownEl.style.color = '#ef4444';
                    countdownEl.style.animation = 'pulse 0.5s infinite';
                } else {
                    countdownEl.style.color = '';
                    countdownEl.style.animation = 'pulse 1s infinite';
                }
            } else {
                countdownEl.textContent = 'Refreshing...';
                countdownEl.style.color = '#10b981';
                clearInterval(generatorState.countdownInterval);
            }
        }
        
        // Auto-regenerate when countdown reaches 0
        if (secondsRemaining <= 0) {
            clearInterval(generatorState.countdownInterval);
            setTimeout(() => {
                regenerateQR();
            }, 500);
        }
    }, 1000);
}

/**
 * Update current time display
 */
function updateClock() {
    const timeEl = document.getElementById('currentTime');
    if (timeEl) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
        timeEl.textContent = timeString;
    }
}

/**
 * Download QR code as image
 */
function downloadQRCode() {
    try {
        // Get canvas from QR code
        const canvas = document.querySelector('#qrcodeContainer canvas');
        
        if (!canvas) {
            showToast('QR Code not ready yet', 'warning');
            return;
        }
        
        // Create download link
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = `attendify-qr-${generatorState.sessionId}.png`;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showToast('QR Code downloaded!', 'success');
    } catch (error) {
        console.error('Error downloading QR code:', error);
        showToast('Error downloading QR code', 'error');
    }
}

/**
 * Copy session ID to clipboard
 */
function copySessionId() {
    const sessionId = generatorState.sessionId;
    
    try {
        // Use modern clipboard API
        navigator.clipboard.writeText(sessionId).then(() => {
            showToast(`Copied: ${sessionId}`, 'success');
        }).catch(() => {
            // Fallback for older browsers
            fallbackCopyToClipboard(sessionId);
        });
    } catch (error) {
        console.error('Error copying to clipboard:', error);
        showToast('Error copying to clipboard', 'error');
    }
}

/**
 * Fallback copy to clipboard for older browsers
 */
function fallbackCopyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    showToast(`Copied: ${text}`, 'success');
}

/**
 * Navigate back
 */
function goBack() {
    // Cleanup intervals and streams
    if (generatorState.qrRefreshInterval) {
        clearInterval(generatorState.qrRefreshInterval);
    }
    if (generatorState.countdownInterval) {
        clearInterval(generatorState.countdownInterval);
    }
    
    // Go back to Home.html
    window.location.href = 'Home.html#dashboard';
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
 * Store attendance record (when student scans)
 * This can be called from the scanner when a QR code is validated
 */
window.recordAttendance = function(studentEmail, studentName, qrSessionId) {
    try {
        // Check if session ID is current
        if (qrSessionId !== generatorState.sessionId) {
            console.warn('Invalid/expired session ID');
            return false;
        }
        
        // Update stats
        generatorState.totalScans++;
        generatorState.uniqueStudents.add(studentEmail);
        
        // Update UI
        document.getElementById('totalScans').textContent = generatorState.totalScans;
        document.getElementById('uniqueStudents').textContent = generatorState.uniqueStudents.size;
        
        // Calculate attendance rate
        const totalStudents = 45; // You might get this from server
        const attendanceRate = Math.round((generatorState.uniqueStudents.size / totalStudents) * 100);
        document.getElementById('attendanceRate').textContent = attendanceRate + '%';
        
        // Save to localStorage for persistence - ADMIN ONLY KEY
        const adminAttendanceKey = 'adminAttendanceRecords';
        const attendanceRecords = JSON.parse(localStorage.getItem(adminAttendanceKey) || '[]');
        attendanceRecords.push({
            studentEmail,
            studentName,
            sessionId: qrSessionId,
            timestamp: new Date().toISOString(),
            type: 'qr-scan'
        });
        localStorage.setItem(adminAttendanceKey, JSON.stringify(attendanceRecords));
        
        console.log(`Attendance recorded for ${studentName}`);
        return true;
    } catch (error) {
        console.error('Error recording attendance:', error);
        return false;
    }
};

/**
 * Load statistics from localStorage
 */
function loadStatistics() {
    try {
        const adminAttendanceKey = 'adminAttendanceRecords';
        const records = JSON.parse(localStorage.getItem(adminAttendanceKey) || '[]');
        
        // Filter for today's records
        const today = new Date().toDateString();
        const todayRecords = records.filter(r => {
            const recordDate = new Date(r.timestamp).toDateString();
            return recordDate === today && r.type === 'qr-scan';
        });
        
        // Update stats
        generatorState.totalScans = todayRecords.length;
        const uniqueStudentSet = new Set(todayRecords.map(r => r.studentEmail));
        generatorState.uniqueStudents = uniqueStudentSet;
        
        // Update UI
        document.getElementById('totalScans').textContent = generatorState.totalScans;
        document.getElementById('uniqueStudents').textContent = generatorState.uniqueStudents.size;
        
        const totalStudents = 45;
        const attendanceRate = Math.round((generatorState.uniqueStudents.size / totalStudents) * 100);
        document.getElementById('attendanceRate').textContent = attendanceRate + '%';
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Load stats when page loads
loadStatistics();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (generatorState.qrRefreshInterval) {
        clearInterval(generatorState.qrRefreshInterval);
    }
    if (generatorState.countdownInterval) {
        clearInterval(generatorState.countdownInterval);
    }
});
