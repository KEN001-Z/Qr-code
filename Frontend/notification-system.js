// ========== CUSTOM NOTIFICATION SYSTEM ==========
// This replaces browser notifications with custom-designed website notifications

class NotificationSystem {
    constructor() {
        this.container = null;
        this.queue = [];
        this.isDisplaying = false;
        this.init();
    }

    init() {
        // Create notification container
        if (!document.getElementById('notification-container')) {
            this.container = document.createElement('div');
            this.container.id = 'notification-container';
            this.container.className = 'notification-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.getElementById('notification-container');
        }
    }

    /**
     * Show a notification
     * @param {string} message - The message to display
     * @param {string} type - Type of notification: 'success', 'error', 'info', 'warning'
     * @param {number} duration - How long to show notification in ms (0 = no auto-dismiss)
     * @param {function} onDismiss - Callback when notification is dismissed
     */
    show(message, type = 'info', duration = 3000, onDismiss = null) {
        const notification = {
            id: Date.now() + Math.random(),
            message,
            type,
            duration,
            onDismiss,
            timestamp: Date.now()
        };

        this.queue.push(notification);
        this.displayNext();
    }

    displayNext() {
        if (this.queue.length === 0 || this.isDisplaying) {
            return;
        }

        this.isDisplaying = true;
        const notification = this.queue.shift();
        this.renderNotification(notification);
    }

    renderNotification(notification) {
        const notif = document.createElement('div');
        notif.className = `notification notification-${notification.type} notification-enter`;
        notif.id = `notif-${notification.id}`;

        // Get icon based on type
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            info: 'fa-info-circle',
            warning: 'fa-exclamation-circle'
        };

        const icon = icons[notification.type] || icons.info;

        notif.innerHTML = `
            <div class="notification-content">
                <i class="fas ${icon} notification-icon"></i>
                <div class="notification-message">
                    <p>${this.escapeHtml(notification.message)}</p>
                </div>
                <button class="notification-close" onclick="notificationSystem.dismiss('${notification.id}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="notification-progress"></div>
        `;

        this.container.appendChild(notif);

        // Trigger animation
        setTimeout(() => {
            notif.classList.remove('notification-enter');
            notif.classList.add('notification-show');
        }, 10);

        // Auto dismiss if duration is set
        if (notification.duration > 0) {
            setTimeout(() => {
                this.dismiss(notification.id, true);
            }, notification.duration);
        }
    }

    dismiss(id, isAutoClose = false) {
        const notif = document.getElementById(`notif-${id}`);
        if (!notif) return;

        notif.classList.remove('notification-show');
        notif.classList.add('notification-exit');

        setTimeout(() => {
            notif.remove();
            this.isDisplaying = false;
            this.displayNext();
        }, 300);
    }

    /**
     * Show a confirmation dialog
     * @param {string} title - Dialog title
     * @param {string} message - Dialog message
     * @param {string} confirmText - Text for confirm button (default: 'Confirm')
     * @param {string} cancelText - Text for cancel button (default: 'Cancel')
     * @returns {Promise<boolean>} - Resolves to true if confirmed, false if cancelled
     */
    confirm(title, message, confirmText = 'Confirm', cancelText = 'Cancel') {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'notification-modal notification-modal-enter';
            modal.id = `modal-${Date.now()}`;

            modal.innerHTML = `
                <div class="notification-modal-overlay"></div>
                <div class="notification-modal-content">
                    <div class="notification-modal-header">
                        <h2>${this.escapeHtml(title)}</h2>
                        <button class="notification-modal-close" onclick="this.closest('.notification-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="notification-modal-body">
                        <p>${this.escapeHtml(message)}</p>
                    </div>
                    <div class="notification-modal-footer">
                        <button class="btn-cancel" onclick="notificationSystem.closeModal(this, false, event)">
                            ${cancelText}
                        </button>
                        <button class="btn-confirm" onclick="notificationSystem.closeModal(this, true, event)">
                            ${confirmText}
                        </button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // Trigger animation
            setTimeout(() => {
                modal.classList.remove('notification-modal-enter');
                modal.classList.add('notification-modal-show');
            }, 10);

            // Store resolve function on modal for button clicks
            modal.resolveFunction = resolve;

            // Close on overlay click
            modal.querySelector('.notification-modal-overlay').addEventListener('click', () => {
                this.closeModal(modal, false, new Event('click'));
            });

            // Close on Escape key
            const escapeHandler = (e) => {
                if (e.key === 'Escape' && modal.parentNode) {
                    this.closeModal(modal, false, e);
                    document.removeEventListener('keydown', escapeHandler);
                }
            };
            document.addEventListener('keydown', escapeHandler);
        });
    }

    closeModal(element, confirmed, event) {
        let modal = element;
        if (!modal.classList) {
            modal = element.closest('.notification-modal');
        }

        if (!modal) return;

        modal.classList.remove('notification-modal-show');
        modal.classList.add('notification-modal-exit');

        setTimeout(() => {
            const resolveFunc = modal.resolveFunction;
            modal.remove();
            if (resolveFunc) {
                resolveFunc(confirmed);
            }
        }, 300);
    }

    /**
     * Show a success notification
     */
    success(message, duration = 3000) {
        this.show(message, 'success', duration);
    }

    /**
     * Show an error notification
     */
    error(message, duration = 4000) {
        this.show(message, 'error', duration);
    }

    /**
     * Show an info notification
     */
    info(message, duration = 3000) {
        this.show(message, 'info', duration);
    }

    /**
     * Show a warning notification
     */
    warning(message, duration = 4000) {
        this.show(message, 'warning', duration);
    }

    /**
     * Show a loading notification (no auto-dismiss)
     */
    loading(message) {
        this.show(message, 'info', 0);
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize global notification system
let notificationSystem = null;
document.addEventListener('DOMContentLoaded', () => {
    if (!notificationSystem) {
        notificationSystem = new NotificationSystem();
    }
});

// Override browser alert
window.alert = function(message) {
    if (notificationSystem) {
        notificationSystem.info(message, 3000);
    } else {
        console.warn('Alert:', message);
    }
};

// Override browser confirm
window.confirm = function(message) {
    console.warn('Confirm should use notificationSystem.confirm() instead');
    return false;
};
