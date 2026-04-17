// ========== ADMIN NOTIFICATION SYSTEM ==========

let currentComplaintId = null;

// Initialize admin notifications system on page load
function initializeAdminNotifications() {
    loadComplaints();
    loadSentAnnouncements();
    setupAnnouncementForm();
    setupSidebar();
}

// ========== SIDEBAR MANAGEMENT ==========

function toggleMenu() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

function logoutAdmin() {
    const confirmLogout = confirm('Are you sure you want to log out?');
    if (confirmLogout) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

function logoutUser() {
    logoutAdmin();
}

function toggleUserMenu() {
    const userMenu = document.getElementById('userMenu');
    if (userMenu) {
        userMenu.classList.toggle('active');
    }
}

function setupSidebar() {
    // Close sidebar on link click (mobile)
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    sidebarLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth < 768) {
                const sidebar = document.getElementById('sidebar');
                if (sidebar) {
                    sidebar.classList.remove('active');
                }
            }
        });
    });
}

// ========== TAB MANAGEMENT ==========

function switchTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-pane');
    tabs.forEach(tab => tab.classList.remove('active'));

    // Remove active class from all buttons
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));

    // Show selected tab
    const selectedTab = document.getElementById(tabName + '-tab');
    if (selectedTab) {
        selectedTab.classList.add('active');
    }

    // Add active class to clicked button
    event.target.classList.add('active');

    // Load appropriate content
    if (tabName === 'sent-announcements') {
        loadSentAnnouncements();
    }
}

// ========== COMPLAINTS MANAGEMENT ==========

function loadComplaints() {
    try {
        const complaintsList = document.getElementById('complaintsList');
        if (!complaintsList) return;

        let complaints = [];
        try {
            const saved = localStorage.getItem('complaints');
            complaints = saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error reading complaints:', error);
            complaints = [];
        }

        // Filter out resolved complaints or keep all based on preference
        const unresolvedComplaints = complaints.filter(c => !c.resolved);

        // Update summary card
        const complaintsSummary = document.getElementById('complaintsSummary');
        if (complaintsSummary) {
            complaintsSummary.textContent = unresolvedComplaints.length;
        }

        // Update complaint count badge
        const complaintCount = document.getElementById('complaintCount');
        if (complaintCount) {
            complaintCount.textContent = unresolvedComplaints.length;
        }

        if (unresolvedComplaints.length === 0) {
            complaintsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No complaints yet. Students are all good!</p>
                </div>
            `;
            return;
        }

        complaintsList.innerHTML = unresolvedComplaints.map(complaint => `
            <div class="complaint-card" onclick="openComplaintModal('${complaint.id}')">
                <div class="complaint-header">
                    <h3>${escapeHtml(complaint.subject)}</h3>
                    <span class="priority-badge priority-${complaint.priority || 'normal'}">
                        ${complaint.priority || 'normal'}
                    </span>
                </div>
                <div class="complaint-info">
                    <p class="complaint-from"><strong>From:</strong> ${escapeHtml(complaint.studentEmail)}</p>
                    <p class="complaint-date">${new Date(complaint.timestamp).toLocaleDateString()}</p>
                </div>
                <p class="complaint-preview">${escapeHtml(complaint.message.substring(0, 100))}...</p>
                <div class="complaint-status">
                    <span class="status-badge status-unresolved">
                        <i class="fas fa-exclamation-circle"></i> Unresolved
                    </span>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Error loading complaints:', error);
        const complaintsList = document.getElementById('complaintsList');
        if (complaintsList) {
            complaintsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Error loading complaints</p>
                </div>
            `;
        }
    }
}

function openComplaintModal(complaintId) {
    try {
        let complaints = [];
        try {
            const saved = localStorage.getItem('complaints');
            complaints = saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error reading complaints:', error);
            complaints = [];
        }

        const complaint = complaints.find(c => c.id === complaintId);
        if (!complaint) {
            alert('Complaint not found');
            return;
        }

        currentComplaintId = complaintId;
        const modal = document.getElementById('complaintModal');
        const detailsDiv = document.getElementById('complaintDetails');

        const detailsHTML = `
            <div class="complaint-detail-header">
                <h3>${escapeHtml(complaint.subject)}</h3>
                <span class="priority-badge priority-${complaint.priority || 'normal'}">
                    ${complaint.priority || 'normal'}
                </span>
            </div>
            <div class="complaint-detail-info">
                <p><strong><i class="fas fa-user"></i> Student:</strong> ${escapeHtml(complaint.studentEmail)}</p>
                <p><strong><i class="fas fa-calendar"></i> Date:</strong> ${new Date(complaint.timestamp).toLocaleString()}</p>
                <p><strong><i class="fas fa-phone"></i> Contact:</strong> ${escapeHtml(complaint.studentPhone || 'Not provided')}</p>
            </div>
            <div class="complaint-detail-message">
                <h4>Message:</h4>
                <p>${escapeHtml(complaint.message)}</p>
            </div>
            ${complaint.attachments ? `
                <div class="complaint-attachments">
                    <h4>Attachments:</h4>
                    <p>${escapeHtml(complaint.attachments)}</p>
                </div>
            ` : ''}
            ${complaint.resolved ? `
                <div class="complaint-resolved-note">
                    <p><strong>Status:</strong> This complaint has been marked as resolved.</p>
                </div>
            ` : ''}
        `;

        detailsDiv.innerHTML = detailsHTML;
        modal.classList.add('active');

    } catch (error) {
        console.error('Error opening complaint modal:', error);
        alert('Error loading complaint details');
    }
}

function closeComplaintModal() {
    const modal = document.getElementById('complaintModal');
    if (modal) {
        modal.classList.remove('active');
    }
    currentComplaintId = null;
}

function markComplaintResolved() {
    if (!currentComplaintId) {
        alert('No complaint selected');
        return;
    }

    try {
        let complaints = [];
        try {
            const saved = localStorage.getItem('complaints');
            complaints = saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error reading complaints:', error);
            complaints = [];
        }

        const complaintIndex = complaints.findIndex(c => c.id === currentComplaintId);
        if (complaintIndex === -1) {
            alert('Complaint not found');
            return;
        }

        complaints[complaintIndex].resolved = true;
        complaints[complaintIndex].resolvedAt = new Date().toISOString();
        complaints[complaintIndex].resolvedBy = localStorage.getItem('adminEmail') || 'Admin';

        localStorage.setItem('complaints', JSON.stringify(complaints));
        alert('Complaint marked as resolved');
        closeComplaintModal();
        loadComplaints();

    } catch (error) {
        console.error('Error marking complaint as resolved:', error);
        alert('Error updating complaint status');
    }
}

// ========== ANNOUNCEMENT MANAGEMENT ==========

function setupAnnouncementForm() {
    const form = document.getElementById('announcementForm');
    if (!form) return;

    // Character counter
    const messageField = document.getElementById('announcementMessage');
    if (messageField) {
        messageField.addEventListener('input', () => {
            const charCount = messageField.value.length;
            const charCountDisplay = document.getElementById('charCount');
            if (charCountDisplay) {
                charCountDisplay.textContent = Math.min(charCount, 1000);
            }

            // Update preview
            updateAnnouncementPreview();
        });
    }

    // Title input preview update
    const titleField = document.getElementById('announcementTitle');
    if (titleField) {
        titleField.addEventListener('input', updateAnnouncementPreview);
    }

    // Priority select preview update
    const priorityField = document.getElementById('announcementPriority');
    if (priorityField) {
        priorityField.addEventListener('change', updateAnnouncementPreview);
    }
}

function updateAnnouncementPreview() {
    const title = document.getElementById('announcementTitle')?.value || '';
    const message = document.getElementById('announcementMessage')?.value || '';
    const priority = document.getElementById('announcementPriority')?.value || 'normal';

    const preview = document.getElementById('announcementPreview');
    if (!preview) return;

    if (!title && !message) {
        preview.innerHTML = `
            <div class="preview-placeholder">
                <i class="fas fa-eye-slash"></i>
                <p>Your announcement preview will appear here</p>
            </div>
        `;
        return;
    }

    preview.innerHTML = `
        <div class="announcement-preview-content">
            <div class="announcement-preview-header">
                <h3>${escapeHtml(title)}</h3>
                <span class="priority-badge priority-${priority}">${priority}</span>
            </div>
            <p class="announcement-preview-message">${escapeHtml(message)}</p>
            <p class="announcement-preview-sent">Will be sent to all students</p>
        </div>
    `;
}

function sendAnnouncement(event) {
    event.preventDefault();

    const title = document.getElementById('announcementTitle').value.trim();
    const message = document.getElementById('announcementMessage').value.trim();
    const priority = document.getElementById('announcementPriority').value;

    if (!title || !message) {
        alert('Please fill in all fields');
        return;
    }

    if (message.length > 1000) {
        alert('Message must be 1000 characters or less');
        return;
    }

    try {
        // Create announcement object
        const announcement = {
            id: 'ann_' + Date.now(),
            title: title,
            message: message,
            priority: priority,
            timestamp: new Date().toISOString(),
            sentAt: new Date().toISOString(),
            sentBy: localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')).email : 'Admin',
            readBy: [] // Track which students have read it
        };

        // Save to localStorage
        let announcements = [];
        try {
            const saved = localStorage.getItem('adminAnnouncements');
            announcements = saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error reading announcements:', error);
            announcements = [];
        }

        announcements.push(announcement);
        localStorage.setItem('adminAnnouncements', JSON.stringify(announcements));

        // Show success message
        alert('Announcement sent to all students successfully!');

        // Reset form
        document.getElementById('announcementForm').reset();
        document.getElementById('charCount').textContent = '0';
        updateAnnouncementPreview();

        // Reload sent announcements
        loadSentAnnouncements();

    } catch (error) {
        console.error('Error sending announcement:', error);
        alert('Error sending announcement. Please check your browser storage settings.');
    }
}

function loadSentAnnouncements() {
    try {
        const container = document.getElementById('sent-announcements-tab');
        if (!container) return;

        let announcements = [];
        try {
            const saved = localStorage.getItem('adminAnnouncements');
            announcements = saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error reading announcements:', error);
            announcements = [];
        }

        // Update messages summary card
        const messagesSummary = document.getElementById('messagesSummary');
        if (messagesSummary) {
            messagesSummary.textContent = announcements.length;
        }

        // Update announcement count badge
        const announcementCount = document.getElementById('announcementCount');
        if (announcementCount) {
            announcementCount.textContent = announcements.length;
        }

        // Sort by date (newest first)
        announcements.sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));

        if (announcements.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comment-slash"></i>
                    <p>No announcements sent yet</p>
                </div>
            `;
            return;
        }

        const announcementCount = document.getElementById('announcementCount');
        if (announcementCount) {
            announcementCount.textContent = announcements.length;
        }

        const contentHTML = announcements.map(ann => `
            <div class="sent-announcement-card">
                <div class="announcement-card-header">
                    <h3>${escapeHtml(ann.title)}</h3>
                    <span class="priority-badge priority-${ann.priority}">${ann.priority}</span>
                </div>
                <div class="announcement-card-info">
                    <p class="announcement-sent-date">
                        <i class="fas fa-calendar"></i> 
                        ${new Date(ann.sentAt).toLocaleString()}
                    </p>
                    <p class="announcement-sent-by">
                        <i class="fas fa-user"></i> 
                        ${escapeHtml(ann.sentBy)}
                    </p>
                </div>
                <div class="announcement-card-message">
                    <p>${escapeHtml(ann.message)}</p>
                </div>
                <div class="announcement-card-stats">
                    <p><i class="fas fa-users"></i> Sent to all students</p>
                </div>
            </div>
        `).join('');

        container.innerHTML = contentHTML;

    } catch (error) {
        console.error('Error loading sent announcements:', error);
        const container = document.getElementById('sent-announcements-tab');
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Error loading announcements</p>
                </div>
            `;
        }
    }
}

// ========== UTILITY FUNCTIONS ==========

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initializeAdminNotifications);
