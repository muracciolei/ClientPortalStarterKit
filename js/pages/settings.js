/**
 * Settings Page Module
 * Handles all settings functionality
 */

const Settings = {
    initialized: false,
    currentTab: 'profile',

    init() {
        if (this.initialized) {
            this.refresh();
            return;
        }

        this.setupEventListeners();
        this.initialized = true;
        this.refresh();
    },

    refresh() {
        this.loadSettings();
    },

    setupEventListeners() {
        document.querySelectorAll('.settings-nav-item').forEach((button) => {
            button.addEventListener('click', () => {
                this.switchTab(button.dataset.settingsTab);
            });
        });

        document.getElementById('profileForm')?.addEventListener('submit', (event) => {
            event.preventDefault();
            this.saveProfile();
        });

        document.getElementById('defaultLanguage')?.addEventListener('change', (event) => {
            I18n.setLanguage(event.target.value);
        });

        document.querySelectorAll('#notificationsSettings input[type="checkbox"]').forEach((checkbox) => {
            checkbox.addEventListener('change', () => this.saveNotificationSettings());
        });
    },

    switchTab(tab) {
        this.currentTab = tab;

        document.querySelectorAll('.settings-nav-item').forEach((button) => {
            button.classList.toggle('active', button.dataset.settingsTab === tab);
        });

        document.querySelectorAll('.settings-panel').forEach((panel) => {
            panel.classList.toggle('active', panel.id === `${tab}Settings`);
        });
    },

    loadSettings() {
        const profile = JSON.parse(localStorage.getItem('portal-profile') || '{}');

        if (document.getElementById('userName')) {
            document.getElementById('userName').value = profile.name || 'John Doe';
        }
        if (document.getElementById('userEmail')) {
            document.getElementById('userEmail').value = profile.email || 'john.doe@company.com';
        }
        if (document.getElementById('userPhone')) {
            document.getElementById('userPhone').value = profile.phone || '+1 (555) 123-4567';
        }
        if (document.getElementById('userCompany')) {
            document.getElementById('userCompany').value = profile.company || 'Acme Corporation';
        }
        if (document.getElementById('userRole')) {
            document.getElementById('userRole').value = profile.role || 'Project Manager';
        }

        const notifications = JSON.parse(localStorage.getItem('portal-notifications') || '{}');
        const projectUpdates = document.getElementById('notifyProjectUpdates');
        const newMessages = document.getElementById('notifyNewMessages');
        const fileUploads = document.getElementById('notifyFileUploads');
        const clientActivity = document.getElementById('notifyClientActivity');

        if (projectUpdates) projectUpdates.checked = notifications.projectUpdates !== false;
        if (newMessages) newMessages.checked = notifications.newMessages !== false;
        if (fileUploads) fileUploads.checked = notifications.fileUploads !== false;
        if (clientActivity) clientActivity.checked = notifications.clientActivity === true;

        const defaultLanguage = document.getElementById('defaultLanguage');
        if (defaultLanguage) {
            defaultLanguage.value = localStorage.getItem('portal-language') || 'en';
        }

        Theme.updateThemeUI();
        Theme.updateAccentUI();
    },

    saveProfile() {
        const profile = {
            name: document.getElementById('userName')?.value.trim() || 'John Doe',
            email: document.getElementById('userEmail')?.value.trim() || 'john.doe@company.com',
            phone: document.getElementById('userPhone')?.value.trim() || '',
            company: document.getElementById('userCompany')?.value.trim() || '',
            role: document.getElementById('userRole')?.value.trim() || I18n.t('user.admin', 'Administrator')
        };

        localStorage.setItem('portal-profile', JSON.stringify(profile));

        const userName = document.querySelector('.user-name');
        const userRole = document.querySelector('.user-role');
        const userAvatar = document.querySelector('.user-avatar span');

        if (userName) userName.textContent = profile.name;
        if (userRole) userRole.textContent = profile.role;
        if (userAvatar) userAvatar.textContent = Components.getInitials(profile.name);

        Components.toast(I18n.t('alerts.profileSaved', 'Profile saved successfully.'), 'success');
    },

    saveNotificationSettings() {
        const notifications = {
            projectUpdates: document.getElementById('notifyProjectUpdates')?.checked ?? true,
            newMessages: document.getElementById('notifyNewMessages')?.checked ?? true,
            fileUploads: document.getElementById('notifyFileUploads')?.checked ?? true,
            clientActivity: document.getElementById('notifyClientActivity')?.checked ?? false
        };

        localStorage.setItem('portal-notifications', JSON.stringify(notifications));
        Components.toast(I18n.t('alerts.notificationPrefsSaved', 'Notification preferences updated.'), 'success', 1500);
    }
};

window.Settings = Settings;
