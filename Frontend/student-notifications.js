// ========== STUDENT NOTIFICATION SYSTEM ==========

// Initialize notification system on page load
function initializeStudentNotifications() {
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', openNotificationModal);
    }
    updateNotificationBadge();
}

// ========== MODAL MANAGEMENT ==========

function openNotificationModal() {
    const modal = getOrCreateNotificationModal();
    modal.classList.add('active');
    loadStudentAnnouncements();
}

function closeNotificationModal() {
    const modal = document.getElementById('notificationModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function getOrCreateNotificationModal() {
    let modal = document.getElementById('notificationModal');
    
    if (!modal) {
        // Create modal HTML
        const modalHTML = `
            <div id="notificationModal" class="notification-modal-backdrop">
                <div class="notification-modal-content" onclick="event.stopPropagation()">
                    <div class="notification-modal-header">
                        <h2><i class="fas fa-bell"></i> Announcements</h2>
                        <button class="close-btn" onclick="closeNotificationModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="notification-modal-body">
                        <div id="announcementsContent" class="announcements-container">
                            <!-- Announcements will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        modal = document.getElementById('notificationModal');

        // Create stylesheet if not exists
        if (!document.querySelector('link[href*="student-notifications.css"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'student-notifications.css';
            document.head.appendChild(link);
        }

        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeNotificationModal();
            }
        });
    }

    return modal;
}

// ========== ANNOUNCEMENTS DISPLAY ==========

function loadStudentAnnouncements() {
    const announcements = getAllAnnouncements();
    const currentUserId = getCurrentUserId();
    const content = document.getElementById('announcementsContent');

    if (!content) return;

    if (announcements.length === 0) {
        content.innerHTML = `
            <div class="empty-announcements">
                <i class="fas fa-megaphone"></i>
                <p>No announcements yet. Check back later!</p>
            </div>
        `;
        return;
    }

    // Sort by timestamp (newest first)
    announcements.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    content.innerHTML = announcements.map(announcement => {
        const isUnread = !announcement.readBy.includes(currentUserId);
        const hasRead = announcement.readBy.includes(currentUserId);

        return `
            <div class="student-announcement-item priority-${announcement.priority} ${isUnread ? 'unread' : 'read'}" 
                 onclick="viewAnnouncementDetail('${escapeForAttribute(announcement.id)}', '${escapeForAttribute(currentUserId)}')">
                <div class="announcement-item-header">
                    <h3 class="announcement-item-title">${escapeHtml(announcement.title)}</h3>
                    <span class="announcement-item-badge ${announcement.priority} ${isUnread ? 'unread' : ''}">
                        <i class="fas fa-${isUnread ? 'circle' : 'check-circle'}"></i>
                        ${isUnread ? 'New' : 'Read'}
                    </span>
                </div>
                <div class="announcement-item-meta">
                    <span><i class="fas fa-calendar"></i> ${formatDate(announcement.timestamp)}</span>
                    <span><i class="fas fa-user"></i> ${escapeHtml(announcement.sentBy)}</span>
                </div>
                <p class="announcement-item-preview">${escapeHtml(announcement.message.substring(0, 100))}${announcement.message.length > 100 ? '...' : ''}</p>
            </div>
        `;
    }).join('');
}

function viewAnnouncementDetail(announcementId, userId) {
    const announcements = getAllAnnouncements();
    const announcement = announcements.find(a => a.id === announcementId);

    if (!announcement) return;

    // Mark as read
    if (!announcement.readBy.includes(userId)) {
        announcement.readBy.push(userId);
        saveAnnouncements(announcements);
        updateNotificationBadge();
    }

    const content = document.getElementById('announcementsContent');
    content.innerHTML = `
        <div class="announcement-detail">
            <div class="announcement-detail-header">
                <h1 class="announcement-detail-title">
                    ${escapeHtml(announcement.title)}
                    <span class="announcement-detail-badge ${announcement.priority}">
                        ${announcement.priority}
                    </span>
                </h1>
            </div>

            <div class="announcement-detail-info">
                <span><i class="fas fa-calendar"></i> ${formatDateTime(announcement.timestamp)}</span>
                <span><i class="fas fa-user"></i> From: ${escapeHtml(announcement.sentBy)}</span>
                <span><i class="fas fa-users"></i> Sent to: All Students</span>
            </div>

            <div class="announcement-detail-message">
                ${escapeHtml(announcement.message).replace(/\n/g, '<br>')}
            </div>

            <div class="announcement-detail-footer">
                <button class="btn" onclick="loadStudentAnnouncements()">
                    <i class="fas fa-arrow-left"></i> Back to List
                </button>
            </div>
        </div>
    `;
}

// ========== ANNOUNCEMENTS DATA MANAGEMENT ==========

function getAllAnnouncements() {
    const announcements = localStorage.getItem('adminAnnouncements');
    return announcements ? JSON.parse(announcements) : [];
}

function saveAnnouncements(announcements) {
    localStorage.setItem('adminAnnouncements', JSON.stringify(announcements));
}

// ========== NOTIFICATION BADGE UPDATES ==========

function updateNotificationBadge() {
    const notificationBadge = document.querySelector('.notification-badge');
    const announcements = getAllAnnouncements();
    const currentUserId = getCurrentUserId();

    if (!notificationBadge) return;

    // Count unread announcements
    const unreadCount = announcements.filter(a => !a.readBy.includes(currentUserId)).length;

    if (unreadCount > 0) {
        notificationBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
        notificationBadge.classList.remove('hidden');
    } else {
        notificationBadge.classList.add('hidden');
    }
}

// ========== USER IDENTIFICATION ==========

function getCurrentUserId() {
    // Try to get from sessionStorage first
    let userId = sessionStorage.getItem('currentUserId');
    
    if (!userId) {
        // Try to get from localStorage user data
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                userId = user.studentId || user.id || user.email;
            } catch (error) {
                console.log('Could not parse user data');
            }
        }
    }

    // If still no ID, generate a temporary one
    if (!userId) {
        userId = 'student_' + Date.now();
        sessionStorage.setItem('currentUserId', userId);
    }

    return userId;
}

// ========== UTILITY FUNCTIONS ==========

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

function escapeForAttribute(text) {
    return text.replace(/'/g, '&#39;').replace(/"/g, '&quot;');
}

// Initialize when document is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeStudentNotifications);
} else {
    initializeStudentNotifications();
}
