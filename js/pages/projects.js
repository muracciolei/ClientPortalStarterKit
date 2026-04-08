/**
 * Projects Page Module
 * Handles all projects functionality
 */

const Projects = {
    initialized: false,
    filteredProjects: [],
    currentStatusFilter: 'all',
    currentClientFilter: 'all',
    searchQuery: '',

    init() {
        if (this.initialized) {
            this.refresh();
            return;
        }

        this.populateClientFilter();
        this.setupEventListeners();
        this.initialized = true;
        this.refresh();
    },

    refresh() {
        this.populateClientFilter();
        this.applyFilters();
    },

    populateClientFilter() {
        const select = document.getElementById('projectClientFilter');
        if (!select) return;

        const previous = select.value || this.currentClientFilter;
        select.innerHTML = [
            `<option value="all">${I18n.t('filters.allClients', 'All Clients')}</option>`,
            ...Data.clients.map((client) => `<option value="${client.id}">${Components.escapeHtml(client.name)}</option>`)
        ].join('');

        if (previous && [...select.options].some((option) => option.value === previous)) {
            select.value = previous;
            this.currentClientFilter = previous;
        } else {
            select.value = 'all';
            this.currentClientFilter = 'all';
        }
    },

    setupEventListeners() {
        document.getElementById('projectSearch')?.addEventListener('input', Components.debounce((event) => {
            this.searchQuery = event.target.value.toLowerCase();
            this.applyFilters();
        }, 250));

        document.getElementById('projectStatusFilter')?.addEventListener('change', (event) => {
            this.currentStatusFilter = event.target.value;
            this.applyFilters();
        });

        document.getElementById('projectClientFilter')?.addEventListener('change', (event) => {
            this.currentClientFilter = event.target.value;
            this.applyFilters();
        });

        document.getElementById('addProjectBtn')?.addEventListener('click', () => this.showAddProjectModal());
    },

    applyFilters() {
        this.filteredProjects = Data.projects.filter((project) => {
            if (this.currentStatusFilter !== 'all' && project.status !== this.currentStatusFilter) {
                return false;
            }

            if (this.currentClientFilter !== 'all' && project.clientId !== this.currentClientFilter) {
                return false;
            }

            if (this.searchQuery) {
                const client = Data.getClient(project.clientId);
                const searchable = [project.name, project.description, client?.name || ''].join(' ').toLowerCase();
                return searchable.includes(this.searchQuery);
            }

            return true;
        });

        this.renderProjects();
    },

    renderProjects() {
        const grid = document.getElementById('projectsGrid');
        const emptyState = document.getElementById('projectsEmptyState');

        if (!grid) return;

        if (this.filteredProjects.length === 0) {
            grid.style.display = 'none';
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }

        grid.style.display = 'grid';
        if (emptyState) emptyState.style.display = 'none';

        grid.innerHTML = this.filteredProjects.map((project) => {
            const client = Data.getClient(project.clientId);
            const completedMilestones = project.milestones.filter((milestone) => milestone.status === 'completed').length;
            const totalMilestones = project.milestones.length;

            return `
                <article class="project-card stagger-item" data-project-id="${project.id}">
                    <div class="project-card-header">
                        <div class="project-card-client">
                            ${client ? `<div class="avatar avatar-sm" style="background-color:${client.avatar};">${Components.getInitials(client.name)}</div><span>${Components.escapeHtml(client.name)}</span>` : `<span>${I18n.t('common.unknown', 'Unknown')}</span>`}
                        </div>
                        <span class="status-badge ${Components.getStatusClass(project.status)}">${Components.getStatusLabel(project.status)}</span>
                    </div>
                    <div class="project-card-body">
                        <h3 class="project-card-title">${Components.escapeHtml(project.name)}</h3>
                        <p class="project-card-description">${Components.escapeHtml(project.description)}</p>

                        <div class="project-card-meta">
                            <div class="project-meta-item">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                <span>${Components.formatDate(project.startDate)} - ${Components.formatDate(project.endDate)}</span>
                            </div>
                            <div class="project-meta-item">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                                <span>$${project.budget.toLocaleString()}</span>
                            </div>
                        </div>

                        <div class="project-card-progress">
                            <div class="project-progress-header">
                                <span class="project-progress-label">${I18n.t('dashboard.projectProgress', 'Progress')}</span>
                                <span class="project-progress-value">${project.progress}%</span>
                            </div>
                            <div class="progress progress-lg"><div class="progress-bar ${this.getProgressColor(project.progress)}" style="width:${project.progress}%;"></div></div>
                        </div>

                        <div class="milestones">
                            ${project.milestones.slice(0, 4).map((milestone) => `
                                <div class="milestone milestone-${milestone.status}">
                                    <div class="milestone-indicator"></div>
                                    <span class="milestone-name">${Components.escapeHtml(milestone.name)}</span>
                                </div>
                            `).join('')}
                            ${totalMilestones > 4 ? `<span style="font-size:12px;color:var(--text-tertiary);">+${totalMilestones - 4}</span>` : ''}
                        </div>
                    </div>
                    <div class="project-card-footer">
                        <span class="project-card-dates">${completedMilestones}/${totalMilestones} ${I18n.t('dashboard.completed', 'Completed')}</span>
                        <button class="btn btn-sm btn-ghost" type="button" onclick="Projects.showProjectDetails('${project.id}')">${I18n.t('actions.view', 'View')}</button>
                    </div>
                </article>
            `;
        }).join('');
    },

    getProgressColor(percentage) {
        if (percentage >= 75) return 'success';
        if (percentage >= 50) return '';
        if (percentage >= 25) return 'warning';
        return 'error';
    },

    showProjectDetails(projectId) {
        const project = Data.getProject(projectId);
        if (!project) return;

        const client = Data.getClient(project.clientId);
        const files = Data.getFilesByProject(projectId);

        const content = `
            <div style="display:flex;flex-direction:column;gap:24px;">
                <div>
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                        <span class="status-badge ${Components.getStatusClass(project.status)}">${Components.getStatusLabel(project.status)}</span>
                        <span style="font-size:14px;color:var(--text-tertiary);">${project.progress}%</span>
                    </div>
                    <h3 style="margin:0 0 8px;font-size:20px;font-weight:600;">${Components.escapeHtml(project.name)}</h3>
                    <p style="margin:0;color:var(--text-secondary);">${I18n.t('clients.title', 'Client')}: ${Components.escapeHtml(client?.name || I18n.t('common.unknown', 'Unknown'))}</p>
                </div>

                <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;">
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('labels.start', 'Start')}</label><p style="margin:0;font-weight:500;">${Components.formatDate(project.startDate, 'long')}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('labels.end', 'End')}</label><p style="margin:0;font-weight:500;">${Components.formatDate(project.endDate, 'long')}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('labels.budget', 'Budget')}</label><p style="margin:0;font-weight:500;">$${project.budget.toLocaleString()}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('projects.title', 'Projects')}</label><p style="margin:0;font-weight:500;">${project.milestones.filter((milestone) => milestone.status === 'completed').length}/${project.milestones.length}</p></div>
                </div>

                <div>
                    <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px;">${I18n.t('common.details', 'Description')}</label>
                    <p style="margin:0;color:var(--text-secondary);">${Components.escapeHtml(project.description)}</p>
                </div>

                <div>
                    <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px;">${I18n.t('labels.timeline', 'Timeline')}</label>
                    <div style="display:flex;flex-direction:column;gap:10px;">
                        ${project.milestones.map((milestone) => `
                            <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg-secondary);border-radius:8px;">
                                <div class="milestone-indicator" style="width:12px;height:12px;border-radius:50%;${milestone.status === 'completed' ? 'background-color:var(--color-success);' : milestone.status === 'in-progress' ? 'background-color:var(--color-warning);' : 'background-color:var(--border-color-dark);'}"></div>
                                <div style="flex:1;min-width:0;">
                                    <div style="font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Components.escapeHtml(milestone.name)}</div>
                                    <div style="font-size:12px;color:var(--text-tertiary);">${Components.getStatusLabel(milestone.status)}</div>
                                </div>
                                ${milestone.date ? `<span style="font-size:12px;color:var(--text-tertiary);">${Components.formatDate(milestone.date)}</span>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div>
                    <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px;">${I18n.t('files.title', 'Files')} (${files.length})</label>
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        ${files.length > 0 ? files.map((file) => `
                            <div style="display:flex;align-items:center;gap:12px;padding:8px;background:var(--bg-secondary);border-radius:8px;">
                                <div class="file-icon ${file.type}" style="width:32px;height:32px;border-radius:6px;">${Components.getFileIcon(file.type)}</div>
                                <div style="flex:1;min-width:0;">
                                    <div style="font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Components.escapeHtml(file.name)}</div>
                                    <div style="font-size:12px;color:var(--text-tertiary);">${Components.escapeHtml(file.size)} - ${Components.formatDate(file.uploadedAt)}</div>
                                </div>
                            </div>
                        `).join('') : `<p style="color:var(--text-tertiary);">${I18n.t('common.noData', 'No data available')}</p>`}
                    </div>
                </div>
            </div>
        `;

        Components.modal(project.name, content, [
            { text: I18n.t('common.close', 'Close'), class: 'btn-secondary' }
        ]);
    },

    showAddProjectModal() {
        const clientOptions = Data.clients.map((client) => `<option value="${client.id}">${Components.escapeHtml(client.name)}</option>`).join('');

        const content = `
            <form id="addProjectForm">
                <div class="form-group"><label for="newProjectName">${I18n.t('projects.addProject', 'Project Name')} *</label><input type="text" id="newProjectName" class="form-control" required></div>
                <div class="form-group"><label for="newProjectClient">${I18n.t('clients.title', 'Client')} *</label>
                    <select id="newProjectClient" class="form-control" required><option value="">${I18n.t('labels.selectClient', 'Select client')}</option>${clientOptions}</select>
                </div>
                <div class="form-group"><label for="newProjectDescription">${I18n.t('labels.description', 'Description')}</label><textarea id="newProjectDescription" class="form-control" rows="3"></textarea></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                    <div class="form-group"><label for="newProjectStart">${I18n.t('labels.start', 'Start')} *</label><input type="date" id="newProjectStart" class="form-control" required></div>
                    <div class="form-group"><label for="newProjectEnd">${I18n.t('labels.end', 'End')} *</label><input type="date" id="newProjectEnd" class="form-control" required></div>
                </div>
                <div class="form-group"><label for="newProjectBudget">${I18n.t('labels.budget', 'Budget')}</label><input type="number" id="newProjectBudget" class="form-control" value="50000"></div>
                <div class="form-group"><label for="newProjectStatus">${I18n.t('filters.allStatus', 'Status')}</label>
                    <select id="newProjectStatus" class="form-control">
                        <option value="active">${Components.getStatusLabel('active')}</option>
                        <option value="on-hold">${Components.getStatusLabel('on-hold')}</option>
                        <option value="completed">${Components.getStatusLabel('completed')}</option>
                    </select>
                </div>
            </form>
        `;

        Components.modal(I18n.t('projects.addProject', 'Add Project'), content, [
            { text: I18n.t('actions.cancel', 'Cancel'), class: 'btn-secondary' },
            { text: I18n.t('projects.addProject', 'Add Project'), class: 'btn-primary', handler: () => this.addProject() }
        ]);
    },

    addProject() {
        const name = document.getElementById('newProjectName')?.value.trim();
        const clientId = document.getElementById('newProjectClient')?.value;
        const description = document.getElementById('newProjectDescription')?.value.trim();
        const startDate = document.getElementById('newProjectStart')?.value;
        const endDate = document.getElementById('newProjectEnd')?.value;
        const budget = parseInt(document.getElementById('newProjectBudget')?.value || '50000', 10);
        const status = document.getElementById('newProjectStatus')?.value || 'active';

        if (!name || !clientId || !startDate || !endDate) {
            Components.toast(I18n.t('alerts.validationRequired', 'Please fill in all required fields.'), 'error');
            return;
        }

        const newProject = {
            id: Components.generateId('p'),
            name,
            clientId,
            status,
            progress: status === 'completed' ? 100 : 0,
            startDate,
            endDate,
            description: description || '',
            budget: Number.isFinite(budget) ? budget : 50000,
            milestones: [
                { id: Components.generateId('m'), name: 'Kickoff', status: 'pending', date: null },
                { id: Components.generateId('m'), name: 'Implementation', status: 'pending', date: null },
                { id: Components.generateId('m'), name: 'Review', status: 'pending', date: null },
                { id: Components.generateId('m'), name: 'Delivery', status: 'pending', date: null }
            ]
        };

        Data.projects.push(newProject);

        const client = Data.getClient(clientId);
        if (client) {
            client.projects = client.projects || [];
            client.projects.push(newProject.id);
        }

        Data.emitUpdate();
        this.refresh();
        Components.toast(I18n.t('alerts.projectAdded', 'Project added successfully.'), 'success');
    }
};

window.Projects = Projects;
