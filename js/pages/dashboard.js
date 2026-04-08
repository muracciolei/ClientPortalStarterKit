/**
 * Dashboard Page Module
 * Handles all dashboard functionality
 */

const Dashboard = {
    initialized: false,

    init() {
        this.initialized = true;
        this.refresh();
    },

    refresh() {
        this.loadKPIs();
        this.loadProjectProgress();
        this.loadRecentActivity();
        this.loadRecentFiles();
        this.loadQuickStats();
        this.loadActiveClients();
        this.loadDashboardNotifications();
        this.initChart();
    },

    loadKPIs() {
        const totalClients = Data.clients.length;
        const openProjects = Data.projects.filter((project) => project.status === 'active').length;
        const completedProjects = Data.projects.filter((project) => project.status === 'completed').length;
        const recentActivityCount = Data.activities.length;

        this.animateValue('totalClients', totalClients);
        this.animateValue('activeProjects', openProjects);
        this.animateValue('pendingTasks', completedProjects);
        this.animateValue('totalFiles', recentActivityCount);
    },

    animateValue(elementId, targetValue) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const startValue = Number(element.textContent) || 0;
        const duration = 650;
        const start = performance.now();

        const tick = (timestamp) => {
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.floor(startValue + (targetValue - startValue) * eased);
            element.textContent = String(value);
            if (progress < 1) {
                requestAnimationFrame(tick);
            }
        };

        requestAnimationFrame(tick);
    },

    loadProjectProgress() {
        const container = document.getElementById('projectProgressList');
        if (!container) return;

        const activeProjects = Data.projects
            .filter((project) => project.status === 'active')
            .slice(0, 5);

        if (activeProjects.length === 0) {
            container.innerHTML = `<div class="empty-state"><p class="text-secondary">${I18n.t('common.noData', 'No data available')}</p></div>`;
            return;
        }

        container.innerHTML = activeProjects.map((project) => {
            const client = Data.getClient(project.clientId);
            return `
                <div class="project-item stagger-item">
                    <div class="project-item-header">
                        <span class="project-item-name">${Components.escapeHtml(project.name)}</span>
                        <span class="project-item-client">${Components.escapeHtml(client?.name || I18n.t('common.unknown', 'Unknown'))}</span>
                    </div>
                    <div class="project-item-progress">
                        <div class="progress">
                            <div class="progress-bar ${this.getProgressColor(project.progress)}" style="width: ${project.progress}%"></div>
                        </div>
                        <span class="project-item-percentage">${project.progress}%</span>
                    </div>
                </div>
            `;
        }).join('');
    },

    getProgressColor(percentage) {
        if (percentage >= 75) return 'success';
        if (percentage >= 50) return '';
        if (percentage >= 25) return 'warning';
        return 'error';
    },

    loadRecentActivity() {
        const container = document.getElementById('activityTimeline');
        if (!container) return;

        const activities = Data.activities.slice(0, 5);

        if (activities.length === 0) {
            container.innerHTML = `<div class="empty-state"><p class="text-secondary">${I18n.t('common.noData', 'No data available')}</p></div>`;
            return;
        }

        container.innerHTML = activities.map((activity) => {
            const iconClass = this.getActivityIconClass(activity.type);
            return `
                <div class="activity-item stagger-item">
                    <div class="activity-icon ${iconClass}">
                        ${this.getActivityIcon(activity.type)}
                    </div>
                    <div class="activity-content">
                        <p class="activity-text">${Components.escapeHtml(activity.description)}</p>
                        <span class="activity-time">${Components.formatRelativeTime(new Date(activity.timestamp))}</span>
                    </div>
                </div>
            `;
        }).join('');
    },

    getActivityIconClass(type) {
        const icons = {
            project: 'project',
            file: 'file',
            message: 'message',
            client: 'client'
        };
        return icons[type] || 'project';
    },

    getActivityIcon(type) {
        const icons = {
            project: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
            file: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
            message: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
            client: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>'
        };
        return icons[type] || icons.project;
    },

    loadRecentFiles() {
        const container = document.getElementById('recentFilesList');
        if (!container) return;

        const recentFiles = Data.files.slice(0, 4);

        if (recentFiles.length === 0) {
            container.innerHTML = `<div class="empty-state"><p class="text-secondary">${I18n.t('common.noData', 'No data available')}</p></div>`;
            return;
        }

        container.innerHTML = recentFiles.map((file) => {
            const project = Data.getProject(file.projectId);
            return `
                <div class="file-item stagger-item" style="display:flex;align-items:center;gap:12px;padding:12px;border-bottom:1px solid var(--border-color);">
                    <div class="file-icon ${file.type}" style="width:40px;height:40px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                        ${Components.getFileIcon(file.type)}
                    </div>
                    <div style="flex:1;min-width:0;">
                        <div style="font-weight:500;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Components.escapeHtml(file.name)}</div>
                        <div style="font-size:12px;color:var(--text-tertiary);">${Components.escapeHtml(project?.name || I18n.t('common.unknown', 'Unknown'))}</div>
                    </div>
                </div>
            `;
        }).join('');
    },

    loadQuickStats() {
        const completed = Data.projects.filter((project) => project.status === 'completed').length;
        const inProgress = Data.projects.filter((project) => project.status === 'active').length;
        const onHold = Data.projects.filter((project) => project.status === 'on-hold').length;

        const completedEl = document.getElementById('completedProjects');
        const inProgressEl = document.getElementById('inProgressProjects');
        const onHoldEl = document.getElementById('onHoldProjects');

        if (completedEl) completedEl.textContent = String(completed);
        if (inProgressEl) inProgressEl.textContent = String(inProgress);
        if (onHoldEl) onHoldEl.textContent = String(onHold);
    },

    loadActiveClients() {
        const container = document.getElementById('activeClientsList');
        if (!container) return;

        const activeClients = Data.clients
            .filter((client) => client.status === 'active')
            .slice(0, 5);

        if (activeClients.length === 0) {
            container.innerHTML = `<div class="empty-state"><p class="text-secondary">${I18n.t('common.noData', 'No data available')}</p></div>`;
            return;
        }

        container.innerHTML = activeClients.map((client) => {
            const projectCount = Data.getProjectsByClient(client.id).length;
            return `
                <div class="activity-item stagger-item" style="align-items:center;">
                    <div class="avatar avatar-sm" style="background-color:${client.avatar};color:var(--text-inverse);">${Components.getInitials(client.name)}</div>
                    <div class="activity-content" style="padding-top:0;">
                        <p class="activity-text">${Components.escapeHtml(client.name)}</p>
                        <span class="activity-time">${projectCount} ${I18n.t('nav.projects', 'Projects')}</span>
                    </div>
                </div>
            `;
        }).join('');
    },

    loadDashboardNotifications() {
        const container = document.getElementById('dashboardNotificationsList');
        if (!container) return;

        const notifications = Data.notifications.slice(0, 5);
        if (notifications.length === 0) {
            container.innerHTML = `<div class="empty-state"><p class="text-secondary">${I18n.t('common.noData', 'No data available')}</p></div>`;
            return;
        }

        container.innerHTML = notifications.map((notification) => `
            <div class="activity-item stagger-item">
                <div class="activity-icon ${notification.type === 'message' ? 'message' : notification.type === 'file' ? 'file' : 'project'}">
                    ${this.getActivityIcon(notification.type)}
                </div>
                <div class="activity-content">
                    <p class="activity-text">${Components.escapeHtml(notification.text)}</p>
                    <span class="activity-time">${Components.formatRelativeTime(new Date(notification.timestamp))}</span>
                </div>
            </div>
        `).join('');
    },

    initChart() {
        const canvas = document.getElementById('statsChart');
        if (!canvas) return;

        const completed = Data.projects.filter((project) => project.status === 'completed').length;
        const inProgress = Data.projects.filter((project) => project.status === 'active').length;
        const onHold = Data.projects.filter((project) => project.status === 'on-hold').length;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [
                    I18n.t('dashboard.completed', 'Completed'),
                    I18n.t('dashboard.inProgress', 'In Progress'),
                    I18n.t('dashboard.onHold', 'On Hold')
                ],
                datasets: [{
                    data: [completed, inProgress, onHold],
                    backgroundColor: [
                        getComputedStyle(document.documentElement).getPropertyValue('--color-success').trim(),
                        getComputedStyle(document.documentElement).getPropertyValue('--color-warning').trim(),
                        getComputedStyle(document.documentElement).getPropertyValue('--color-info').trim()
                    ]
                }]
            },
            options: {
                cutout: '70%'
            }
        });
    }
};

class Chart {
    constructor(ctx, config) {
        this.ctx = ctx;
        this.config = config;
        this.draw();
    }

    draw() {
        const canvas = this.ctx.canvas;
        const dpr = window.devicePixelRatio || 1;
        const parentWidth = canvas.parentElement?.clientWidth || 200;
        const size = Math.min(parentWidth, 220);

        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;

        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(dpr, dpr);

        const center = size / 2;
        const radius = center - 12;
        const cutout = parseInt(this.config.options.cutout || '70', 10) / 100;

        const data = this.config.data.datasets[0].data;
        const total = data.reduce((sum, value) => sum + value, 0) || 1;

        let startAngle = -Math.PI / 2;

        data.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;
            const endAngle = startAngle + sliceAngle;

            this.ctx.beginPath();
            this.ctx.arc(center, center, radius, startAngle, endAngle);
            this.ctx.arc(center, center, radius * cutout, endAngle, startAngle, true);
            this.ctx.closePath();
            this.ctx.fillStyle = this.config.data.datasets[0].backgroundColor[index];
            this.ctx.fill();

            startAngle = endAngle;
        });

        this.ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        this.ctx.font = `600 ${Math.max(20, size * 0.16)}px var(--font-family)`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(String(total), center, center);
    }
}

window.Dashboard = Dashboard;
