/**
 * Main Application Module
 * Handles app initialization and global functionality
 */

const App = {
    currentPage: 'dashboard',
    initializedModules: new Set(),
    deferredInstallPrompt: null,
    swReloadQueued: false,
    pageModules: {
        dashboard: () => window.Dashboard,
        clients: () => window.Clients,
        projects: () => window.Projects,
        files: () => window.Files,
        messages: () => window.Messages,
        settings: () => window.Settings
    },

    async init() {
        await Data.init();
        await I18n.init();
        Theme.init();
        this.applyProfilePreview();

        this.setupNavigation();
        this.setupSidebar();
        this.setupNotifications();
        this.setupKeyboardNavigation();
        this.setupPWA();

        window.addEventListener('hashchange', () => this.handleHashNavigation());
        window.addEventListener('i18n:change', () => this.handleLanguageChange());
        window.addEventListener('data:updated', () => this.handleDataUpdate());

        this.handleHashNavigation();
        this.updateNotificationBadge();

        if (Data.hadLoadError) {
            Components.toast(I18n.t('alerts.dataFallback', 'Some data could not be loaded. Fallback data is active.'), 'warning', 4500);
        }
    },

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link, .card-link[data-page]');

        navLinks.forEach((link) => {
            link.addEventListener('click', (event) => {
                event.preventDefault();
                const page = link.dataset.page;
                if (!page) return;
                const currentHash = window.location.hash.substring(1);
                if (currentHash !== page) {
                    window.location.hash = page;
                } else {
                    this.navigateToPage(page, { updateHash: false });
                }
            });
        });
    },

    navigateToPage(page, { updateHash = true } = {}) {
        const validPages = Object.keys(this.pageModules);
        const targetPage = validPages.includes(page) ? page : 'dashboard';
        this.currentPage = targetPage;

        if (updateHash && window.location.hash.substring(1) !== targetPage) {
            window.location.hash = targetPage;
        }

        document.querySelectorAll('.nav-link').forEach((link) => {
            const isActive = link.dataset.page === targetPage;
            link.classList.toggle('active', isActive);
            link.setAttribute('aria-current', isActive ? 'page' : 'false');
        });

        document.querySelectorAll('.page').forEach((pageElement) => {
            const isVisible = pageElement.dataset.page === targetPage;
            pageElement.style.display = isVisible ? 'block' : 'none';
            pageElement.setAttribute('aria-hidden', isVisible ? 'false' : 'true');
        });

        this.updateBreadcrumb(targetPage);
        document.title = `${I18n.t('app.name', 'Client Portal')} - ${this.getPageTitle(targetPage)}`;

        this.initializePageModule(targetPage);
        this.closeSidebarOnMobile();
    },

    getPageTitle(page) {
        const keyMap = {
            dashboard: 'nav.dashboard',
            clients: 'nav.clients',
            projects: 'nav.projects',
            files: 'nav.files',
            messages: 'nav.messages',
            settings: 'nav.settings'
        };
        return I18n.t(keyMap[page] || keyMap.dashboard, 'Dashboard');
    },

    updateBreadcrumb(page) {
        const breadcrumb = document.getElementById('breadcrumb');
        if (!breadcrumb) return;

        breadcrumb.innerHTML = `<span class="breadcrumb-item current">${Components.escapeHtml(this.getPageTitle(page))}</span>`;
    },

    handleHashNavigation() {
        const hash = window.location.hash.substring(1) || 'dashboard';
        if (Object.keys(this.pageModules).includes(hash)) {
            this.navigateToPage(hash, { updateHash: false });
        } else {
            this.navigateToPage('dashboard');
        }
    },

    setupSidebar() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebarClose = document.getElementById('sidebarClose');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        const sidebar = document.getElementById('sidebar');

        menuToggle?.addEventListener('click', () => {
            sidebar?.classList.add('open');
            sidebarOverlay?.classList.add('active');
        });

        sidebarClose?.addEventListener('click', () => {
            sidebar?.classList.remove('open');
            sidebarOverlay?.classList.remove('active');
        });

        sidebarOverlay?.addEventListener('click', () => {
            sidebar?.classList.remove('open');
            sidebarOverlay.classList.remove('active');
        });
    },

    closeSidebarOnMobile() {
        document.getElementById('sidebar')?.classList.remove('open');
        document.getElementById('sidebarOverlay')?.classList.remove('active');
    },

    setupPWA() {
        if ('serviceWorker' in navigator && window.isSecureContext) {
            window.addEventListener('load', async () => {
                try {
                    const registration = await navigator.serviceWorker.register('./service-worker.js', { scope: './' });

                    if (registration.waiting) {
                        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                    }

                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        if (!newWorker) return;

                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                newWorker.postMessage({ type: 'SKIP_WAITING' });
                            }
                        });
                    });

                    navigator.serviceWorker.addEventListener('controllerchange', () => {
                        if (this.swReloadQueued) return;
                        this.swReloadQueued = true;
                        window.location.reload();
                    });
                } catch (error) {
                    console.warn('[PWA] Service worker registration failed.', error);
                }
            });
        }

        window.addEventListener('beforeinstallprompt', (event) => {
            event.preventDefault();
            this.deferredInstallPrompt = event;
            document.documentElement.setAttribute('data-install-ready', 'true');
        });

        window.addEventListener('appinstalled', () => {
            this.deferredInstallPrompt = null;
            document.documentElement.removeAttribute('data-install-ready');
        });
    },

    async promptInstall() {
        if (!this.deferredInstallPrompt) return false;

        this.deferredInstallPrompt.prompt();
        const choice = await this.deferredInstallPrompt.userChoice;
        this.deferredInstallPrompt = null;
        document.documentElement.removeAttribute('data-install-ready');
        return choice.outcome === 'accepted';
    },

    applyProfilePreview() {
        const profile = JSON.parse(localStorage.getItem('portal-profile') || '{}');
        const userName = document.querySelector('.user-name');
        const userRole = document.querySelector('.user-role');
        const userAvatar = document.querySelector('.user-avatar span');

        if (profile.name && userName) {
            userName.textContent = profile.name;
        }

        if (profile.role && userRole) {
            userRole.textContent = profile.role;
        }

        if (profile.name && userAvatar) {
            userAvatar.textContent = Components.getInitials(profile.name);
        }
    },

    setupNotifications() {
        const notificationsBtn = document.getElementById('notificationsBtn');
        const notificationsWrapper = document.querySelector('.notifications-wrapper');
        const markAllRead = document.getElementById('markAllRead');

        if (notificationsBtn && notificationsWrapper) {
            notificationsBtn.addEventListener('click', (event) => {
                event.stopPropagation();
                const isOpen = notificationsWrapper.classList.toggle('open');
                notificationsBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

                const languageDropdown = document.getElementById('languageDropdown');
                languageDropdown?.classList.remove('open');
                document.getElementById('languageBtn')?.setAttribute('aria-expanded', 'false');
            });

            document.addEventListener('click', (event) => {
                if (!notificationsWrapper.contains(event.target)) {
                    notificationsWrapper.classList.remove('open');
                    notificationsBtn.setAttribute('aria-expanded', 'false');
                }
            });
        }

        markAllRead?.addEventListener('click', () => {
            Data.markAllNotificationsAsRead();
            this.renderNotifications();
            this.updateNotificationBadge();
            Components.toast(I18n.t('alerts.notificationsRead', 'All notifications marked as read.'), 'success');
        });

        this.renderNotifications();
    },

    renderNotifications() {
        const container = document.getElementById('notificationsList');
        if (!container) return;

        const notifications = Data.notifications;
        if (notifications.length === 0) {
            container.innerHTML = `<div class="notification-empty">${I18n.t('common.noData', 'No notifications')}</div>`;
            return;
        }

        container.innerHTML = notifications.map((notification) => {
            const iconClass = this.getNotificationIconClass(notification.type);
            const icon = this.getNotificationIcon(notification.type);
            return `
                <button class="notification-item ${notification.read ? '' : 'unread'}"
                        type="button"
                        data-notification-id="${notification.id}">
                    <div class="notification-icon ${iconClass}">
                        ${icon}
                    </div>
                    <div class="notification-content">
                        <div class="notification-title">${Components.escapeHtml(notification.title)}</div>
                        <div class="notification-text">${Components.escapeHtml(notification.text)}</div>
                        <div class="notification-time">${Components.formatRelativeTime(new Date(notification.timestamp))}</div>
                    </div>
                </button>
            `;
        }).join('');

        container.querySelectorAll('.notification-item').forEach((item) => {
            item.addEventListener('click', () => {
                const notificationId = item.dataset.notificationId;
                this.handleNotificationClick(notificationId);
            });
        });
    },

    getNotificationIconClass(type) {
        const icons = {
            project: 'project',
            file: 'file',
            message: 'message'
        };
        return icons[type] || 'project';
    },

    getNotificationIcon(type) {
        const icons = {
            project: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
            file: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
            message: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
        };
        return icons[type] || icons.project;
    },

    handleNotificationClick(notificationId) {
        const notification = Data.notifications.find((item) => item.id === notificationId);
        if (!notification) return;

        if (!notification.read) {
            Data.markNotificationAsRead(notificationId);
        }

        if (notification.type === 'project') this.navigateToPage('projects');
        if (notification.type === 'file') this.navigateToPage('files');
        if (notification.type === 'message') this.navigateToPage('messages');

        this.renderNotifications();
        this.updateNotificationBadge();
    },

    updateNotificationBadge() {
        const badge = document.getElementById('notificationBadge');
        if (!badge) return;

        const unreadCount = Data.getUnreadNotifications().length;
        if (unreadCount > 0) {
            badge.textContent = String(unreadCount);
            badge.style.display = '';
        } else {
            badge.style.display = 'none';
        }
    },

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                Components.closeModal();
                this.closeOpenDropdowns();
            }

            if (event.key === 'Tab') {
                document.body.classList.add('keyboard-nav');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-nav');
        });
    },

    closeOpenDropdowns() {
        document.querySelector('.notifications-wrapper')?.classList.remove('open');
        document.getElementById('notificationsBtn')?.setAttribute('aria-expanded', 'false');

        document.getElementById('languageDropdown')?.classList.remove('open');
        document.getElementById('languageBtn')?.setAttribute('aria-expanded', 'false');
    },

    initializePageModule(page) {
        const moduleFactory = this.pageModules[page];
        if (!moduleFactory) return;

        const module = moduleFactory();
        if (!module) return;

        if (!this.initializedModules.has(page) && typeof module.init === 'function') {
            const stopLoading = this.showPageLoading(page);
            try {
                module.init();
                this.initializedModules.add(page);
            } finally {
                stopLoading();
            }
            return;
        }

        if (typeof module.refresh === 'function') {
            module.refresh();
        }
    },

    showPageLoading(page) {
        const pageElement = document.querySelector(`.page[data-page=\"${page}\"]`);
        if (!pageElement) return () => {};

        const overlay = document.createElement('div');
        overlay.className = 'page-module-loading';
        overlay.innerHTML = `
            <div class=\"page-module-loading-inner\">
                ${Components.skeleton('card')}
                ${Components.skeleton('line')}
                ${Components.skeleton('line')}
            </div>
        `;

        pageElement.appendChild(overlay);

        return () => {
            overlay.remove();
        };
    },

    handleLanguageChange() {
        this.updateBreadcrumb(this.currentPage);
        document.title = `${I18n.t('app.name', 'Client Portal')} - ${this.getPageTitle(this.currentPage)}`;

        const moduleFactory = this.pageModules[this.currentPage];
        const module = moduleFactory ? moduleFactory() : null;
        if (module && typeof module.refresh === 'function') {
            module.refresh();
        }

        this.renderNotifications();
        this.updateNotificationBadge();
    },

    handleDataUpdate() {
        this.renderNotifications();
        this.updateNotificationBadge();

        const messagesModule = this.pageModules.messages?.();
        if (messagesModule && typeof messagesModule.updateBadge === 'function') {
            messagesModule.updateBadge();
        }

        const moduleFactory = this.pageModules[this.currentPage];
        const module = moduleFactory ? moduleFactory() : null;
        if (module && typeof module.refresh === 'function') {
            module.refresh();
        }
    }
};

// Export
window.App = App;

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
