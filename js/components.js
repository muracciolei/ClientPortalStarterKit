/**
 * Components Module
 * Reusable UI components for the Client Portal
 */

const Components = {
    modalState: {
        previousFocus: null,
        keyHandler: null,
        closeHandler: null,
        clickHandler: null
    },

    /**
     * Create a toast notification
     */
    toast(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

        const icons = {
            success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
            error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
            warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
            info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || icons.info}</div>
            <div class="toast-content">
                <div class="toast-message">${this.escapeHtml(String(message))}</div>
            </div>
            <button class="toast-close" type="button" aria-label="${I18n?.t('common.close', 'Close') || 'Close'}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
            </button>
        `;

        container.appendChild(toast);

        toast.querySelector('.toast-close')?.addEventListener('click', () => {
            this.hideToast(toast);
        });

        if (duration > 0) {
            setTimeout(() => {
                this.hideToast(toast);
            }, duration);
        }

        return toast;
    },

    /**
     * Hide a toast notification
     */
    hideToast(toast) {
        if (!toast) return;
        toast.classList.add('hiding');
        setTimeout(() => {
            toast.remove();
        }, 250);
    },

    /**
     * Show a modal dialog
     */
    modal(title, content, actions = []) {
        const overlay = document.getElementById('modalOverlay');
        const modal = overlay?.querySelector('.modal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        const modalFooter = document.getElementById('modalFooter');

        if (!overlay || !modal || !modalTitle || !modalBody || !modalFooter) return;

        this.closeModal({ immediate: true });
        this.modalState.previousFocus = document.activeElement;

        modalTitle.textContent = title;
        modalBody.innerHTML = content;

        modalFooter.innerHTML = '';
        actions.forEach((action) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `btn ${action.class || 'btn-secondary'}`;
            btn.textContent = action.text;
            btn.addEventListener('click', () => {
                if (action.handler) {
                    action.handler();
                }
                if (action.close !== false) {
                    this.closeModal();
                }
            });
            modalFooter.appendChild(btn);
        });

        const closeBtn = modal.querySelector('.modal-close');
        this.modalState.closeHandler = () => this.closeModal();
        closeBtn?.addEventListener('click', this.modalState.closeHandler);

        this.modalState.clickHandler = (event) => {
            if (event.target === overlay) {
                this.closeModal();
            }
        };
        overlay.addEventListener('click', this.modalState.clickHandler);

        this.modalState.keyHandler = (event) => {
            if (event.key === 'Escape') {
                this.closeModal();
                return;
            }
            if (event.key === 'Tab') {
                this.trapFocus(modal, event);
            }
        };
        document.addEventListener('keydown', this.modalState.keyHandler);

        overlay.style.display = 'flex';
        requestAnimationFrame(() => {
            overlay.classList.add('active');
        });

        const focusable = this.getFocusableElements(modal);
        if (focusable.length > 0) {
            focusable[0].focus();
        }

        return modal;
    },

    /**
     * Close modal dialog
     */
    closeModal({ immediate = false } = {}) {
        const overlay = document.getElementById('modalOverlay');
        const modal = overlay?.querySelector('.modal');
        if (!overlay || !modal) return;

        overlay.classList.remove('active');

        const closeBtn = modal.querySelector('.modal-close');
        if (this.modalState.closeHandler && closeBtn) {
            closeBtn.removeEventListener('click', this.modalState.closeHandler);
        }
        if (this.modalState.clickHandler) {
            overlay.removeEventListener('click', this.modalState.clickHandler);
        }
        if (this.modalState.keyHandler) {
            document.removeEventListener('keydown', this.modalState.keyHandler);
        }

        if (immediate) {
            overlay.style.display = 'none';
        } else {
            setTimeout(() => {
                overlay.style.display = 'none';
            }, 250);
        }

        if (this.modalState.previousFocus && typeof this.modalState.previousFocus.focus === 'function') {
            this.modalState.previousFocus.focus();
        }

        this.modalState.previousFocus = null;
        this.modalState.keyHandler = null;
        this.modalState.closeHandler = null;
        this.modalState.clickHandler = null;
    },

    /**
     * Confirm dialog
     */
    confirm(message, onConfirm, onCancel) {
        return this.modal(I18n?.t('common.confirm', 'Confirm'), `<p>${this.escapeHtml(message)}</p>`, [
            { text: I18n?.t('actions.cancel', 'Cancel'), class: 'btn-secondary', handler: onCancel },
            { text: I18n?.t('common.confirm', 'Confirm'), class: 'btn-primary', handler: onConfirm }
        ]);
    },

    /**
     * Show loading skeleton
     */
    skeleton(type = 'text') {
        const templates = {
            text: '<div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text"></div>',
            avatar: '<div class="skeleton skeleton-avatar"></div>',
            card: '<div class="skeleton skeleton-card"></div>',
            line: '<div class="skeleton" style="height: 16px; width: 100%; margin-bottom: 8px;"></div><div class="skeleton" style="height: 16px; width: 80%;"></div>'
        };
        return templates[type] || templates.text;
    },

    /**
     * Format file size
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
    },

    /**
     * Format date
     */
    formatDate(dateString, format = 'short') {
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '-';

        if (format === 'relative') {
            return this.formatRelativeTime(date);
        }

        const locale = I18n?.currentLang || 'en';
        const options = {
            short: { month: 'short', day: 'numeric', year: 'numeric' },
            long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
            time: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
        };

        return date.toLocaleDateString(locale, options[format] || options.short);
    },

    /**
     * Format relative time
     */
    formatRelativeTime(date) {
        const now = new Date();
        const diff = now - date;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 7) {
            return date.toLocaleDateString(I18n?.currentLang || 'en', { month: 'short', day: 'numeric' });
        }
        if (days > 0) return `${days}d`;
        if (hours > 0) return `${hours}h`;
        if (minutes > 0) return `${minutes}m`;
        return I18n?.t('common.justNow', 'Just now') || 'Just now';
    },

    /**
     * Get file icon based on type
     */
    getFileIcon(type) {
        const icons = {
            pdf: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
            doc: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>',
            xls: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h2"/><path d="M8 17h2"/><path d="M14 13h2"/><path d="M14 17h2"/></svg>',
            image: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
            zip: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>',
            figma: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"/><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"/><path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"/><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"/><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"/></svg>',
            default: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
        };
        return icons[type] || icons.default;
    },

    /**
     * Get status badge class
     */
    getStatusClass(status) {
        const statusMap = {
            active: 'status-active',
            inactive: 'status-inactive',
            completed: 'status-completed',
            'on-hold': 'status-on-hold',
            pending: 'status-pending',
            'in-progress': 'status-pending'
        };
        return statusMap[status] || 'status-inactive';
    },

    /**
     * Status label helper
     */
    getStatusLabel(status) {
        const normalized = status === 'on-hold' ? 'onHold' : status === 'in-progress' ? 'inProgress' : status;
        return I18n?.t(`status.${normalized}`, status) || status;
    },

    /**
     * Get avatar initials
     */
    getInitials(name) {
        if (!name) return '??';
        const parts = name.split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => { inThrottle = false; }, limit);
            }
        };
    },

    copyToClipboard(text) {
        if (navigator.clipboard) {
            return navigator.clipboard.writeText(text);
        }

        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        return Promise.resolve();
    },

    generateId(prefix = 'id') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    },

    escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    },

    getFocusableElements(container) {
        return Array.from(
            container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter((element) => !element.hasAttribute('disabled') && !element.getAttribute('aria-hidden'));
    },

    trapFocus(container, event) {
        const focusable = this.getFocusableElements(container);
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
};

// Export for module usage
window.Components = Components;
