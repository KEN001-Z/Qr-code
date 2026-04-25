// ========== SETTINGS MANAGER ==========
// This file manages all admin settings and applies them throughout the website

class SettingsManager {
    constructor() {
        this.settings = this.loadSettings();
        this.applySettings();
    }

    // Load settings from localStorage
    loadSettings() {
        const saved = localStorage.getItem('admin_settings');
        const defaults = this.getDefaultSettings();
        return saved ? Object.assign({}, defaults, JSON.parse(saved)) : defaults;
    }

    // Get default settings
    getDefaultSettings() {
        return {
            system: {
                systemName: 'Attendify',
                systemStatus: true,
                maintenanceMode: false,
                qrCodeExpiration: 60
            },
            attendance: {
                classStartTime: '09:00',
                classEndTime: '17:00',
                allowLateCheckIn: true,
                lateCheckInThreshold: 15,
                requirePhotoVerification: false
            },
            security: {
                enforce2FA: false,
                passwordExpirationDays: 90,
                sessionTimeoutMinutes: 30,
                enableAuditLogging: true,
                ipWhitelistEnabled: false
            },
            users: {
                allowStudentRegistration: true,
                emailVerificationRequired: true,
                autoDeleteInactiveAccounts: 'disabled',
                defaultUserRole: 'Student'
            },
            email: {
                smtpServer: '',
                smtpPort: 587,
                emailAddress: '',
                useSslTls: true,
                sendAttendanceReports: false
            },
            advanced: {
                databaseConnectionString: '',
                apiRateLimit: 1000,
                enableApiAccess: true,
                enableDebugMode: false
            }
        };
    }

    // Apply settings to the website
    applySettings() {
        this.updateSystemName();
        this.checkSystemStatus();
        this.checkMaintenanceMode();
        this.setupSessionTimeout();
        this.setupAttendanceRules();
        this.watchForSettingsChanges();
    }

    // ========== UPDATE SYSTEM NAME ==========
    updateSystemName() {
        const systemName = this.settings.system.systemName;
        
        // Update document title
        const titleElement = document.title;
        document.title = titleElement.replace(/Attendify|Facebook|.*/, systemName) + ' - ' + systemName;
        
        // Update logo/branding text
        const logoTexts = document.querySelectorAll('.logo span, .logo-text, [class*="brand"]');
        logoTexts.forEach(el => {
            if (el.textContent === 'Attendify' || el.textContent.includes('Attendify')) {
                el.textContent = systemName;
            }
        });
        
        // Update navbar branding
        const navbarBrand = document.querySelector('.navbar-brand');
        if (navbarBrand) navbarBrand.textContent = systemName;
        
        // Update page titles
        const pageHeadings = document.querySelectorAll('h1, h2, .page-title');
        pageHeadings.forEach(heading => {
            if (heading.textContent.includes('Attendify')) {
                heading.textContent = heading.textContent.replace('Attendify', systemName);
            }
        });
        
        console.log('System name updated to:', systemName);
    }

    // ========== CHECK SYSTEM STATUS ==========
    checkSystemStatus() {
        if (!this.settings.system.systemStatus) {
            // Disable core functionality
            const mainContent = document.querySelector('main, .main-content, .container');
            if (mainContent) {
                mainContent.style.opacity = '0.5';
                mainContent.style.pointerEvents = 'none';
            }
            
            // Show system down message
            this.showSystemDownMessage();
            console.warn('System is currently disabled by admin');
        }
    }

    // ========== SHOW SYSTEM DOWN MESSAGE ==========
    showSystemDownMessage() {
        const message = document.createElement('div');
        message.className = 'system-down-banner';
        message.innerHTML = `
            <div style="background: #fee2e2; border: 2px solid #dc2626; padding: 20px; margin: 20px; border-radius: 8px; text-align: center;">
                <i class="fas fa-exclamation-circle" style="color: #dc2626; font-size: 24px; margin-right: 10px;"></i>
                <strong style="color: #7f1d1d; font-size: 18px;">System is currently disabled by administrator</strong>
            </div>
        `;
        const body = document.body;
        if (body.firstChild) {
            body.insertBefore(message, body.firstChild);
        } else {
            body.appendChild(message);
        }
    }

    // ========== CHECK MAINTENANCE MODE ==========
    checkMaintenanceMode() {
        if (this.settings.system.maintenanceMode) {
            // Get current page filename - handle both file:// and http:// protocols
            let currentPage = window.location.pathname.split('/').pop() || window.location.href.split('/').pop() || 'index.html';
            // Remove query parameters if present
            currentPage = currentPage.split('?')[0];
            // Remove hash if present
            currentPage = currentPage.split('#')[0];
            // Handle case where filename is empty (directory access)
            if (!currentPage || currentPage === '' || currentPage === 'Frontend') {
                currentPage = 'index.html';
            }
            
            console.log('🔧 Maintenance mode active. Current page:', currentPage);
            
            // List of student pages that should be blocked during maintenance
            const studentPages = ['student.html', 'personal.html', 'student-profile.html', 'student-settings.html', 'contact-admin.html', 'qr-scanner.html', 'qr-generator.html', 'Home.html'];
            
            // Check if user is admin
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            const isAdmin = currentUser && currentUser.userType === 'admin';
            
            // Debug logging
            console.log('Maintenance check - Page:', currentPage, 'IsAdmin:', isAdmin);
            
            // Only redirect students trying to access student pages
            if (!isAdmin && studentPages.includes(currentPage)) {
                console.log('🚫 Redirecting student to maintenance page from:', currentPage);
                window.location.href = 'maintenance.html';
                return;
            }
            
            // Show maintenance banner for admins only (not on login/signup pages)
            if (isAdmin && !['index.html', 'maintenance.html', ''].includes(currentPage)) {
                const banner = document.createElement('div');
                banner.className = 'maintenance-banner';
                banner.innerHTML = `
                    <div style="background: #fef08a; border: 2px solid #ca8a04; padding: 15px; text-align: center; font-weight: bold; color: #7c2d12;">
                        🔧 MAINTENANCE MODE - System is in maintenance. Only admins can access.
                    </div>
                `;
                document.body.insertBefore(banner, document.body.firstChild);
                console.warn('System is in maintenance mode');
            }
        }
    }

    // ========== SETUP SESSION TIMEOUT ==========
    setupSessionTimeout() {
        const timeoutMinutes = this.settings.security.sessionTimeoutMinutes;
        let timeoutId = null;
        let lastActivity = Date.now();

        const resetTimeout = () => {
            lastActivity = Date.now();
            
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
            
            timeoutId = setTimeout(() => {
                const currentUser = localStorage.getItem('currentUser');
                if (currentUser) {
                    alert('⏱️ Your session has expired due to inactivity.');
                    localStorage.removeItem('currentUser');
                    window.location.href = 'index.html';
                }
            }, timeoutMinutes * 60 * 1000);
        };

        // Reset on user activity
        document.addEventListener('click', resetTimeout);
        document.addEventListener('keypress', resetTimeout);
        document.addEventListener('mousemove', resetTimeout);
        
        resetTimeout(); // Start timer
        console.log('Session timeout set to', timeoutMinutes, 'minutes');
    }

    // ========== SETUP ATTENDANCE RULES ==========
    setupAttendanceRules() {
        const classStart = this.settings.attendance.classStartTime;
        const classEnd = this.settings.attendance.classEndTime;
        const allowLate = this.settings.attendance.allowLateCheckIn;
        const lateThreshold = this.settings.attendance.lateCheckInThreshold;

        window.ATTENDANCE_CONFIG = {
            classStartTime: classStart,
            classEndTime: classEnd,
            allowLateCheckIn: allowLate,
            lateCheckInThreshold: lateThreshold,
            requirePhotoVerification: this.settings.attendance.requirePhotoVerification
        };

        console.log('Attendance rules configured:', window.ATTENDANCE_CONFIG);
    }

    // ========== WATCH FOR SETTINGS CHANGES ==========
    // Listen for localStorage changes from other tabs/windows AND monitor for same-tab changes
    watchForSettingsChanges() {
        // Listen for changes from other tabs/windows
        window.addEventListener('storage', (event) => {
            // Check if admin_settings were changed from another tab
            if (event.key === 'admin_settings' && event.newValue) {
                const newSettings = JSON.parse(event.newValue);
                const oldMaintenanceMode = this.settings.system.maintenanceMode;
                const newMaintenanceMode = newSettings.system.maintenanceMode;
                
                console.log('Settings changed from another tab. Old maintenance mode:', oldMaintenanceMode, 'New maintenance mode:', newMaintenanceMode);
                
                // If maintenance mode was just enabled
                if (!oldMaintenanceMode && newMaintenanceMode) {
                    console.log('🔧 Maintenance mode enabled! Checking if redirect is needed...');
                    // Update settings
                    this.settings = Object.assign({}, this.getDefaultSettings(), newSettings);
                    // Re-check maintenance mode
                    this.checkMaintenanceMode();
                }
                // If maintenance mode was disabled
                else if (oldMaintenanceMode && !newMaintenanceMode) {
                    console.log('🔧 Maintenance mode disabled, reloading page...');
                    this.settings = Object.assign({}, this.getDefaultSettings(), newSettings);
                    location.reload();
                }
            }
        });
        
        // Polling mechanism to detect maintenance mode changes in same tab (when admin changes settings)
        // This ensures students are redirected even if admin is on the same page/tab
        setInterval(() => {
            const currentSettings = JSON.parse(localStorage.getItem('admin_settings') || '{}');
            const isMaintenanceModeNow = currentSettings.system?.maintenanceMode;
            const wasMaintenanceModeBefore = this.settings.system?.maintenanceMode;
            
            // If maintenance mode just got enabled
            if (!wasMaintenanceModeBefore && isMaintenanceModeNow) {
                console.log('🔧 Maintenance mode was just enabled! Updating and checking...');
                this.settings = Object.assign({}, this.getDefaultSettings(), currentSettings);
                this.checkMaintenanceMode();
            }
            // If maintenance mode was disabled
            else if (wasMaintenanceModeBefore && !isMaintenanceModeNow) {
                console.log('🔧 Maintenance mode was just disabled! Reloading page...');
                this.settings = Object.assign({}, this.getDefaultSettings(), currentSettings);
                location.reload();
            }
        }, 1000); // Check every second
    }

    // ========== CHECK IF USER CAN REGISTER ==========
    static canStudentRegister() {
        const settings = new SettingsManager().settings;
        return settings.users.allowStudentRegistration;
    }

    // ========== CHECK IF EMAIL VERIFICATION REQUIRED ==========
    static isEmailVerificationRequired() {
        const settings = new SettingsManager().settings;
        return settings.users.emailVerificationRequired;
    }

    // ========== CHECK IF QR CODE IS VALID ==========
    static isQRCodeValid(createdAtTimestamp) {
        const settings = new SettingsManager().settings;
        const expirationSeconds = settings.system.qrCodeExpiration;
        const ageSeconds = (Date.now() - createdAtTimestamp) / 1000;
        return ageSeconds < expirationSeconds;
    }

    // ========== CHECK IF ATTENDANCE IS LATE ==========
    static isAttendanceLate(checkInTime) {
        const settings = new SettingsManager().settings;
        const classStart = new Date();
        const [hours, minutes] = settings.attendance.classStartTime.split(':');
        classStart.setHours(parseInt(hours), parseInt(minutes), 0);
        
        const lateThreshold = settings.attendance.lateCheckInThreshold * 60 * 1000;
        const checkInDate = new Date(checkInTime);
        
        return (checkInDate - classStart) > lateThreshold && (checkInDate - classStart) > 0;
    }

    // ========== GET SETTING VALUE ==========
    getSetting(path) {
        const keys = path.split('.');
        let value = this.settings;
        for (const key of keys) {
            value = value[key];
            if (value === undefined) return null;
        }
        return value;
    }

    // ========== APPLY SECURITY RULES ==========
    applySecurityRules() {
        if (this.settings.security.enforce2FA) {
            console.log('2FA enforcement enabled');
            // Implementation would require 2FA library
        }
        
        if (this.settings.security.enableDebugMode) {
            window.DEBUG_MODE = true;
            console.log('🐛 Debug mode enabled');
        }
    }

    // ========== SEND EMAIL (if configured) ==========
    static async sendEmail(recipient, subject, body) {
        const settings = new SettingsManager().settings;
        
        if (!settings.email.smtpServer || !settings.email.emailAddress) {
            console.log('Email not configured, skipping send');
            return false;
        }
        
        console.log('Sending email to:', recipient);
        // In a real app, this would call a backend API
        return true;
    }
}

// Initialize settings manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.settingsManager = new SettingsManager();
    });
} else {
    window.settingsManager = new SettingsManager();
}
