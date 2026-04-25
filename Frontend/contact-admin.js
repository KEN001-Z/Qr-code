// ========== LOCAL STORAGE & SESSION ========== 
// Initialize user data from localStorage
function initializeUser() {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
        alert('You must be logged in to access this page');
        window.location.href = 'index.html';
        return;
    }

    try {
        const user = JSON.parse(userData);
        if (!user.email) {
            alert('You must be logged in to access this page');
            window.location.href = 'index.html';
            return;
        }

        // Check if student access is enabled
        const adminSettings = JSON.parse(localStorage.getItem('admin_settings') || '{}');
        const studentAccessEnabled = adminSettings.system?.studentAccessEnabled !== false; // Default to true
        if (!studentAccessEnabled) {
            // Show system disabled message instead of redirecting
            setTimeout(() => {
                showSystemDisabledModal();
            }, 500);
            return; // Still load page but show modal
        }

        document.getElementById('userNameDisplay').textContent = user.name || 'Student';
        document.getElementById('studentName').value = user.name || '';
        document.getElementById('emailAddress').value = user.email || '';
        document.getElementById('studentId').value = user.studentId || '';
    } catch (error) {
        console.log('User data not found, using defaults');
        window.location.href = 'index.html';
    }
}

// ========== MENU TOGGLES ==========
function toggleMenu() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('active');
}

function toggleUserMenu() {
    const userMenu = document.getElementById('userMenu');
    userMenu.classList.toggle('active');
}

// Close menus when clicking outside
document.addEventListener('click', function(event) {
    const sidebar = document.getElementById('sidebar');
    const userProfile = document.querySelector('.user-profile');
    const userMenu = document.getElementById('userMenu');

    if (!sidebar.contains(event.target) && !event.target.closest('.menu-btn')) {
        sidebar.classList.remove('active');
    }

    if (!userProfile.contains(event.target) && !userMenu.contains(event.target)) {
        userMenu.classList.remove('active');
    }
});

// ========== LOGOUT FUNCTION ==========
function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        const userMenu = document.getElementById('userMenu');
        if (userMenu) {
            userMenu.classList.remove('active');
        }
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// ========== CHARACTER COUNTER ==========
function updateCharCount() {
    const messageInput = document.getElementById('message');
    const charCount = document.getElementById('charCount');
    const maxChars = 500;

    messageInput.addEventListener('input', function() {
        const currentLength = this.value.length;
        charCount.textContent = currentLength;

        if (currentLength > maxChars) {
            this.value = this.value.substring(0, maxChars);
            charCount.textContent = maxChars;
        }
    });
}

// ========== FILE UPLOAD HANDLER ==========
function setupFileUpload() {
    const fileInput = document.getElementById('attachment');
    const fileLabel = document.querySelector('.file-label');
    const fileName = document.getElementById('fileName');

    fileInput.addEventListener('change', function(event) {
        const file = this.files[0];
        if (file) {
            const maxSize = 5 * 1024 * 1024; // 5MB

            if (file.size > maxSize) {
                fileName.textContent = 'Error: File is too large (max 5MB)';
                fileName.style.color = '#ef4444';
                this.value = '';
                return;
            }

            fileName.textContent = `✓ ${file.name} (${formatFileSize(file.size)})`;
            fileName.style.color = '#10b981';
        }
    });

    // Drag and drop
    fileLabel.addEventListener('dragover', function(event) {
        event.preventDefault();
        this.style.borderColor = 'var(--primary-color)';
        this.style.background = 'rgba(37, 99, 235, 0.05)';
    });

    fileLabel.addEventListener('dragleave', function(event) {
        event.preventDefault();
        this.style.borderColor = 'var(--gray-300)';
        this.style.background = 'var(--gray-50)';
    });

    fileLabel.addEventListener('drop', function(event) {
        event.preventDefault();
        this.style.borderColor = 'var(--gray-300)';
        this.style.background = 'var(--gray-50)';

        const files = event.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            const changeEvent = new Event('change', { bubbles: true });
            fileInput.dispatchEvent(changeEvent);
        }
    });
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// ========== FORM VALIDATION ==========
function validateForm() {
    let isValid = true;
    const errors = {};

    // Clear all previous errors
    document.querySelectorAll('.form-error').forEach(error => {
        error.classList.remove('show');
        error.textContent = '';
    });

    // Student Name validation
    const studentName = document.getElementById('studentName').value.trim();
    if (!studentName) {
        errors.studentName = 'Full name is required';
        isValid = false;
    } else if (studentName.length < 3) {
        errors.studentName = 'Name must be at least 3 characters long';
        isValid = false;
    }

    // Student ID validation
    const studentId = document.getElementById('studentId').value.trim();
    if (!studentId) {
        errors.studentId = 'Student ID is required';
        isValid = false;
    } else if (!/^[A-Z0-9]{4,}$/i.test(studentId)) {
        errors.studentId = 'Student ID must be at least 4 characters';
        isValid = false;
    }

    // Email validation
    const email = document.getElementById('emailAddress').value.trim();
    if (!email) {
        errors.emailAddress = 'Email is required';
        isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.emailAddress = 'Please enter a valid email address';
        isValid = false;
    }

    // Category validation
    const category = document.getElementById('category').value;
    if (!category) {
        errors.category = 'Please select an issue category';
        isValid = false;
    }

    // Priority validation
    const priority = document.getElementById('priority').value;
    if (!priority) {
        errors.priority = 'Please select a priority level';
        isValid = false;
    }

    // Subject validation
    const subject = document.getElementById('subject').value.trim();
    if (!subject) {
        errors.subject = 'Subject is required';
        isValid = false;
    } else if (subject.length < 5) {
        errors.subject = 'Subject must be at least 5 characters long';
        isValid = false;
    }

    // Message validation
    const message = document.getElementById('message').value.trim();
    if (!message) {
        errors.message = 'Please provide a detailed message';
        isValid = false;
    } else if (message.length < 10) {
        errors.message = 'Message must be at least 10 characters long';
        isValid = false;
    } else if (message.length > 500) {
        errors.message = 'Message must not exceed 500 characters';
        isValid = false;
    }

    // Display errors
    for (const [field, errorMessage] of Object.entries(errors)) {
        const errorElement = document.getElementById(`${field}Error`);
        if (errorElement) {
            errorElement.textContent = errorMessage;
            errorElement.classList.add('show');
        }
    }

    return isValid;
}

// ========== FORM SUBMISSION ==========
function setupFormSubmission() {
    const form = document.getElementById('contactForm');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        if (validateForm()) {
            // Prepare form data
            const formData = {
                studentName: document.getElementById('studentName').value.trim(),
                studentId: document.getElementById('studentId').value.trim(),
                emailAddress: document.getElementById('emailAddress').value.trim(),
                category: document.getElementById('category').value,
                priority: document.getElementById('priority').value,
                subject: document.getElementById('subject').value.trim(),
                message: document.getElementById('message').value.trim(),
                submittedAt: new Date().toLocaleString(),
                attachment: document.getElementById('attachment').files[0]?.name || 'None'
            };

            // Simulate API call - in production, send to backend
            console.log('Form submitted with data:', formData);

            // Save to localStorage for demonstration
            // Get user info from currentUser
            const userData = localStorage.getItem('currentUser');
            let userInfo = { name: 'Unknown', email: 'unknown@example.com' };
            if (userData) {
                try {
                    userInfo = JSON.parse(userData);
                } catch (e) {}
            }

            // Create complaint object with proper ID
            const complaint = {
                id: 'complaint_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                studentId: formData.studentId,
                studentName: formData.studentName,
                studentEmail: formData.emailAddress,
                subject: formData.subject,
                message: formData.message,
                category: formData.category,
                priority: formData.priority,
                timestamp: new Date().toISOString(),
                status: 'pending',
                attachment: formData.attachment
            };

            // Save to complaints (used by admin)
            const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
            complaints.push(complaint);
            localStorage.setItem('complaints', JSON.stringify(complaints));

            // Show success message
            successMessage.style.display = 'block';
            errorMessage.style.display = 'none';

            // Scroll to success message
            successMessage.scrollIntoView({ behavior: 'smooth' });

            // Reset form
            form.reset();
            document.getElementById('charCount').textContent = '0';
            document.getElementById('fileName').textContent = '';

            // Scroll back to top
            setTimeout(() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 2000);

            // Add visual feedback to button
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Message Sent Successfully!';
            submitBtn.style.background = 'var(--secondary-color)';
            
            setTimeout(() => {
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
                submitBtn.style.background = '';
            }, 3000);
        }
    });
}

// ========== FAQ TOGGLE ==========
function toggleFAQ(element) {
    const question = element;
    const answer = element.nextElementSibling;

    // Close other FAQs
    document.querySelectorAll('.faq-item').forEach(item => {
        const otherQuestion = item.querySelector('.faq-question');
        const otherAnswer = item.querySelector('.faq-answer');

        if (otherQuestion !== question) {
            otherQuestion.classList.remove('active');
            otherAnswer.classList.remove('show');
        }
    });

    // Toggle current FAQ
    question.classList.toggle('active');
    answer.classList.toggle('show');
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functions
    initializeUser();
    updateCharCount();
    setupFileUpload();
    setupFormSubmission();

    // Add smooth transitions to page
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.opacity = '1';
        document.body.style.transition = 'opacity 0.3s ease';
    }, 100);
});

// ========== KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', function(event) {
    // Close menu on Escape
    if (event.key === 'Escape') {
        document.getElementById('sidebar').classList.remove('active');
        document.getElementById('userMenu').classList.remove('active');
    }

    // Submit form with Ctrl+Enter
    if (event.ctrlKey && event.key === 'Enter') {
        const form = document.getElementById('contactForm');
        form.dispatchEvent(new Event('submit'));
    }
});

// ========== PRINT FUNCTIONALITY ==========
function printComplaint() {
    window.print();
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
