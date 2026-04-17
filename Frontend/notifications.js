// ========== NOTIFICATION SYSTEM - ADMIN PAGE ==========

// Initialize the notifications page
function initializeNotificationsPage() {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        try {
            const user = JSON.parse(userData);
            document.getElementById('userNameDisplay').textContent = user.name || 'Admin';
        } catch (error) {
            console.log('User data not found');
        }
    }
}

// ========== TAB SWITCHING ==========
function switchTab(tabName) {
    // Hide all tab panes
    const tabPanes = document.querySelectorAll('.tab-pane');
    tabPanes.forEach(pane => pane.classList.remove('active'));

    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));

    // Show selected tab
    const selectedPane = document.getElementById(tabName + '-tab');
    if (selectedPane) {
        selectedPane.classList.add('active');
    }

    // Add active class to clicked button
    event.target.closest('.tab-btn').classList.add('active');
}

// ========== COMPLAINTS MANAGEMENT ==========

// Structure of a complaint in localStorage
// {
//   id: unique-id,
//   studentId: student-id,
//   studentName: name,
//   studentEmail: email,
//   subject: complaint-subject,
//   message: complaint-message,
//   timestamp: ISO-string,
//   status: 'pending' | 'resolved'
// }

function loadComplaints() {
    const complaints = getComplaints();
    const complaintsList = document.getElementById('complaintsList');

    // Update complaint count
    const pendingComplaints = complaints.filter(c => c.status === 'pending');
    document.getElementById('complaintCount').textContent = pendingComplaints.length;

    if (complaints.length === 0) {
        complaintsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>No complaints yet. Students are all good!</p>
            </div>
        `;
        return;
    }

    // Sort by timestamp (newest first)
    complaints.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    complaintsList.innerHTML = complaints.map(complaint => `
        <div class="complaint-card ${complaint.status}" onclick="viewComplaintDetails('${complaint.id}')">
            <div class="complaint-header">
                <h3 class="complaint-title">${escapeHtml(complaint.subject)}</h3>
                <span class="complaint-status ${complaint.status}">
                    <i class="fas fa-${complaint.status === 'resolved' ? 'check-circle' : 'clock'}"></i>
                    ${complaint.status}
                </span>
            </div>
            <div class="complaint-meta">
                <span><i class="fas fa-user"></i> ${escapeHtml(complaint.studentName)}</span>
                <span><i class="fas fa-envelope"></i> ${escapeHtml(complaint.studentEmail)}</span>
                <span><i class="fas fa-calendar"></i> ${formatDate(complaint.timestamp)}</span>
            </div>
            <p class="complaint-preview">${escapeHtml(complaint.message)}</p>
            <div class="complaint-actions">
                <button onclick="event.stopPropagation(); viewComplaintDetails('${complaint.id}')">
                    <i class="fas fa-eye"></i> View Details
                </button>
            </div>
        </div>
    `).join('');
}

function getComplaints() {
    const complaints = localStorage.getItem('studentComplaints');
    return complaints ? JSON.parse(complaints) : [];
}

function saveComplaints(complaints) {
    localStorage.setItem('studentComplaints', JSON.stringify(complaints));
}

function viewComplaintDetails(complaintId) {
    const complaints = getComplaints();
    const complaint = complaints.find(c => c.id === complaintId);

    if (!complaint) return;

    const detailsHtml = `
        <div class="complaint-detail-section">
            <h3>Subject</h3>
            <div class="complaint-detail-content">
                ${escapeHtml(complaint.subject)}
            </div>
        </div>

        <div class="complaint-detail-section">
            <h3>Student Information</h3>
            <div class="complaint-detail-meta">
                <div class="meta-item">
                    <strong>Name</strong>
                    <span>${escapeHtml(complaint.studentName)}</span>
                </div>
                <div class="meta-item">
                    <strong>Student ID</strong>
                    <span>${escapeHtml(complaint.studentId || 'N/A')}</span>
                </div>
                <div class="meta-item">
                    <strong>Email</strong>
                    <span>${escapeHtml(complaint.studentEmail)}</span>
                </div>
                <div class="meta-item">
                    <strong>Submitted</strong>
                    <span>${formatDateTime(complaint.timestamp)}</span>
                </div>
            </div>
        </div>

        <div class="complaint-detail-section">
            <h3>Message</h3>
            <div class="complaint-detail-content">
                ${escapeHtml(complaint.message).replace(/\n/g, '<br>')}
            </div>
        </div>

        <div class="complaint-detail-section">
            <h3>Status</h3>
            <div class="complaint-detail-content">
                <span class="complaint-status ${complaint.status}">
                    <i class="fas fa-${complaint.status === 'resolved' ? 'check-circle' : 'clock'}"></i>
                    ${complaint.status.toUpperCase()}
                </span>
            </div>
        </div>
    `;

    document.getElementById('complaintDetails').innerHTML = detailsHtml;
    document.getElementById('complaintModal').classList.add('active');

    // Update button text based on status
    const markResolvedBtn = document.getElementById('markResolvedBtn');
    if (complaint.status === 'resolved') {
        markResolvedBtn.textContent = 'Already Resolved';
        markResolvedBtn.disabled = true;
    } else {
        markResolvedBtn.textContent = 'Mark as Resolved';
        markResolvedBtn.disabled = false;
    }

    // Store current complaint ID for resolving
    document.getElementById('complaintModal').dataset.complaintId = complaintId;
}

function closeComplaintModal() {
    document.getElementById('complaintModal').classList.remove('active');
}

function markComplaintResolved() {
    const complaintId = document.getElementById('complaintModal').dataset.complaintId;
    const complaints = getComplaints();
    const complaintIndex = complaints.findIndex(c => c.id === complaintId);

    if (complaintIndex !== -1) {
        complaints[complaintIndex].status = 'resolved';
        saveComplaints(complaints);
        
        closeComplaintModal();
        loadComplaints();
        
        showNotification('Complaint marked as resolved!', 'success');
    }
}

// ========== ANNOUNCEMENTS MANAGEMENT ==========

// Structure of an announcement in localStorage
// {
//   id: unique-id,
//   title: announcement-title,
//   message: announcement-message,
//   priority: 'normal' | 'important' | 'urgent',
//   timestamp: ISO-string,
//   sentBy: admin-name,
//   readBy: [student-ids] // Track which students have read it
// }

function sendAnnouncement(event) {
    event.preventDefault();

    const title = document.getElementById('announcementTitle').value.trim();
    const message = document.getElementById('announcementMessage').value.trim();
    const priority = document.getElementById('announcementPriority').value;

    if (!title || !message) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    // Create announcement object
    const announcement = {
        id: generateId(),
        title: title,
        message: message,
        priority: priority,
        timestamp: new Date().toISOString(),
        sentBy: document.getElementById('userNameDisplay').textContent,
        readBy: []
    };

    // Save to localStorage
    const announcements = getAnnouncements();
    announcements.push(announcement);
    saveAnnouncements(announcements);

    // Reset form
    document.getElementById('announcementForm').reset();
    document.getElementById('charCount').textContent = '0';
    updateAnnouncementPreview();

    // Reload sent announcements
    loadSentAnnouncements();

    // Show success message
    showNotification('Announcement sent successfully to all students!', 'success');
}

function getAnnouncements() {
    const announcements = localStorage.getItem('adminAnnouncements');
    return announcements ? JSON.parse(announcements) : [];
}

function saveAnnouncements(announcements) {
    localStorage.setItem('adminAnnouncements', JSON.stringify(announcements));
}

function loadSentAnnouncements() {
    const announcements = getAnnouncements();
    const sentList = document.getElementById('sentAnnouncementsList');

    // Update announcement count
    document.getElementById('announcementCount').textContent = announcements.length;

    if (announcements.length === 0) {
        sentList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-speaker"></i>
                <p>No announcements sent yet.</p>
            </div>
        `;
        return;
    }

    // Sort by timestamp (newest first)
    announcements.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    sentList.innerHTML = announcements.map(announcement => {
        const readPercentage = announcement.readBy.length > 0 ? 
            Math.round((announcement.readBy.length / getTotalStudents()) * 100) : 0;

        return `
            <div class="sent-announcement-card priority-${announcement.priority}">
                <div class="announcement-header">
                    <h3 class="announcement-title">${escapeHtml(announcement.title)}</h3>
                    <span class="announcement-status">
                        <i class="fas fa-paper-plane"></i> Sent
                    </span>
                </div>
                <p class="announcement-content">${escapeHtml(announcement.message)}</p>
                <div class="announcement-stats">
                    <span><i class="fas fa-calendar"></i> ${formatDate(announcement.timestamp)}</span>
                    <span><i class="fas fa-eye"></i> ${announcement.readBy.length} students read</span>
                    <span><i class="fas fa-percentage"></i> ${readPercentage}% read</span>
                </div>
            </div>
        `;
    }).join('');
}

// Get total number of students (for read percentage calculation)
function getTotalStudents() {
    // This would ideally come from your backend
    // For now, we'll estimate based on localStorage data
    const users = localStorage.getItem('users');
    if (users) {
        try {
            const userList = JSON.parse(users);
            return userList.filter(u => u.role === 'student').length;
        } catch {
            return 1;
        }
    }
    return 1;
}

// ========== UTILITY FUNCTIONS ==========

function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message, type = 'info') {
    // Create a notification toast
    const toast = document.createElement('div');
    toast.className = `notification-toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${
            type === 'success' ? 'check-circle' : 
            type === 'error' ? 'exclamation-circle' : 
            'info-circle'
        }"></i>
        <span>${message}</span>
    `;

    const style = document.createElement('style');
    style.textContent = `
        .notification-toast {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: white;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 2000;
            animation: slideInRight 0.3s ease-out;
            font-size: 14px;
            max-width: 400px;
        }

        .notification-toast.success {
            border-left: 4px solid #51cf66;
            color: #51cf66;
        }

        .notification-toast.error {
            border-left: 4px solid #ff6b6b;
            color: #ff6b6b;
        }

        .notification-toast.info {
            border-left: 4px solid #2563eb;
            color: #2563eb;
        }

        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(20px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        @media (max-width: 480px) {
            .notification-toast {
                left: 10px;
                right: 10px;
                bottom: 10px;
                max-width: none;
            }
        }
    `;

    if (!document.head.querySelector('[data-notification-styles]')) {
        style.setAttribute('data-notification-styles', '');
        document.head.appendChild(style);
    }

    document.body.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========== MENU & LOGOUT ==========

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

function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}
