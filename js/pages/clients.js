/**
 * Clients Page Module
 * Handles all clients functionality
 */

const Clients = {
    initialized: false,
    filteredClients: [],
    currentFilter: 'all',
    searchQuery: '',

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
        this.applyFilters();
    },

    setupEventListeners() {
        const searchInput = document.getElementById('clientSearch');
        searchInput?.addEventListener('input', Components.debounce((event) => {
            this.searchQuery = event.target.value.toLowerCase();
            this.applyFilters();
        }, 250));

        const statusFilter = document.getElementById('clientStatusFilter');
        statusFilter?.addEventListener('change', (event) => {
            this.currentFilter = event.target.value;
            this.applyFilters();
        });

        const addBtn = document.getElementById('addClientBtn');
        addBtn?.addEventListener('click', () => this.showAddClientModal());
    },

    applyFilters() {
        this.filteredClients = Data.clients.filter((client) => {
            if (this.currentFilter !== 'all' && client.status !== this.currentFilter) {
                return false;
            }

            if (this.searchQuery) {
                const searchable = [client.name, client.contact, client.email, client.company].join(' ').toLowerCase();
                return searchable.includes(this.searchQuery);
            }

            return true;
        });

        this.renderClients();
    },

    renderClients() {
        const grid = document.getElementById('clientsGrid');
        const emptyState = document.getElementById('clientsEmptyState');

        if (!grid) return;

        if (this.filteredClients.length === 0) {
            grid.style.display = 'none';
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }

        grid.style.display = 'grid';
        if (emptyState) emptyState.style.display = 'none';

        grid.innerHTML = this.filteredClients.map((client) => {
            const projectCount = Data.getProjectsByClient(client.id).length;
            return `
                <article class="client-card stagger-item" data-client-id="${client.id}">
                    <div class="client-card-header">
                        <div class="client-avatar" style="background-color:${client.avatar};">
                            ${Components.getInitials(client.name)}
                        </div>
                        <div class="client-info">
                            <div class="client-name">${Components.escapeHtml(client.name)}</div>
                            <div class="client-company">${Components.escapeHtml(client.company)}</div>
                        </div>
                        <span class="status-badge ${Components.getStatusClass(client.status)}">${Components.getStatusLabel(client.status)}</span>
                    </div>
                    <div class="client-card-body">
                        <div class="client-detail">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            <span>${Components.escapeHtml(client.contact)}</span>
                        </div>
                        <div class="client-detail">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${Components.escapeHtml(client.email)}</span>
                        </div>
                        <div class="client-detail">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                            <span>${Components.escapeHtml(client.phone)}</span>
                        </div>
                    </div>
                    <div class="client-card-footer">
                        <div class="client-projects-count">
                            <strong>${projectCount}</strong> ${I18n.t('nav.projects', 'Projects')}
                        </div>
                        <button class="btn btn-sm btn-ghost" type="button" onclick="Clients.showClientDetails('${client.id}')">
                            ${I18n.t('actions.view', 'View')}
                        </button>
                    </div>
                </article>
            `;
        }).join('');
    },

    showClientDetails(clientId) {
        const client = Data.getClient(clientId);
        if (!client) return;

        const projects = Data.getProjectsByClient(clientId);
        const files = Data.files.filter((file) => projects.some((project) => project.id === file.projectId));

        const content = `
            <div style="display:flex;flex-direction:column;gap:24px;">
                <div style="display:flex;align-items:center;gap:16px;">
                    <div class="client-avatar" style="width:64px;height:64px;font-size:24px;background-color:${client.avatar};">
                        ${Components.getInitials(client.name)}
                    </div>
                    <div>
                        <h3 style="margin:0 0 4px;font-size:20px;font-weight:600;">${Components.escapeHtml(client.name)}</h3>
                        <span class="status-badge ${Components.getStatusClass(client.status)}">${Components.getStatusLabel(client.status)}</span>
                    </div>
                </div>

                <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;">
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('settings.name', 'Name')}</label><p style="margin:0;font-weight:500;">${Components.escapeHtml(client.contact)}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('settings.email', 'Email')}</label><p style="margin:0;font-weight:500;">${Components.escapeHtml(client.email)}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('settings.phone', 'Phone')}</label><p style="margin:0;font-weight:500;">${Components.escapeHtml(client.phone)}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('settings.company', 'Company')}</label><p style="margin:0;font-weight:500;">${Components.escapeHtml(client.company)}</p></div>
                </div>

                <div>
                    <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px;">${I18n.t('projects.title', 'Projects')} (${projects.length})</label>
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        ${projects.length > 0 ? projects.map((project) => `
                            <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--bg-secondary);border-radius:8px;gap:12px;">
                                <div style="min-width:0;">
                                    <div style="font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Components.escapeHtml(project.name)}</div>
                                    <div style="font-size:12px;color:var(--text-tertiary);">${Components.getStatusLabel(project.status)} - ${project.progress}%</div>
                                </div>
                                <div class="progress" style="width:110px;"><div class="progress-bar" style="width:${project.progress}%;"></div></div>
                            </div>
                        `).join('') : `<p style="color:var(--text-tertiary);">${I18n.t('common.noData', 'No data available')}</p>`}
                    </div>
                </div>

                <div>
                    <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px;">${I18n.t('files.title', 'Files')} (${files.length})</label>
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        ${files.slice(0, 4).map((file) => `
                            <div style="display:flex;align-items:center;gap:12px;padding:8px;background:var(--bg-secondary);border-radius:8px;">
                                <div class="file-icon ${file.type}" style="width:32px;height:32px;border-radius:6px;">${Components.getFileIcon(file.type)}</div>
                                <div style="flex:1;min-width:0;">
                                    <div style="font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Components.escapeHtml(file.name)}</div>
                                    <div style="font-size:12px;color:var(--text-tertiary);">${Components.escapeHtml(file.size)}</div>
                                </div>
                            </div>
                        `).join('') || `<p style="color:var(--text-tertiary);">${I18n.t('common.noData', 'No data available')}</p>`}
                    </div>
                </div>

                ${client.notes ? `<div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('labels.notes', 'Notes')}</label><p style="margin:0;color:var(--text-secondary);">${Components.escapeHtml(client.notes)}</p></div>` : ''}
            </div>
        `;

        Components.modal(client.name, content, [
            { text: I18n.t('common.close', 'Close'), class: 'btn-secondary' }
        ]);
    },

    showAddClientModal() {
        const content = `
            <form id="addClientForm">
                <div class="form-group"><label for="newClientName">${I18n.t('clients.addClient', 'Client Name')} *</label><input type="text" id="newClientName" class="form-control" required></div>
                <div class="form-group"><label for="newClientContact">${I18n.t('labels.contact', 'Contact')} *</label><input type="text" id="newClientContact" class="form-control" required></div>
                <div class="form-group"><label for="newClientEmail">${I18n.t('settings.email', 'Email')} *</label><input type="email" id="newClientEmail" class="form-control" required></div>
                <div class="form-group"><label for="newClientPhone">${I18n.t('settings.phone', 'Phone')}</label><input type="tel" id="newClientPhone" class="form-control"></div>
                <div class="form-group"><label for="newClientCompany">${I18n.t('settings.company', 'Company')}</label><input type="text" id="newClientCompany" class="form-control"></div>
                <div class="form-group"><label for="newClientStatus">${I18n.t('filters.allStatus', 'Status')}</label>
                    <select id="newClientStatus" class="form-control">
                        <option value="active">${Components.getStatusLabel('active')}</option>
                        <option value="inactive">${Components.getStatusLabel('inactive')}</option>
                    </select>
                </div>
                <div class="form-group"><label for="newClientNotes">${I18n.t('labels.notes', 'Notes')}</label><textarea id="newClientNotes" class="form-control" rows="3"></textarea></div>
            </form>
        `;

        Components.modal(I18n.t('clients.addClient', 'Add Client'), content, [
            { text: I18n.t('actions.cancel', 'Cancel'), class: 'btn-secondary' },
            { text: I18n.t('clients.addClient', 'Add Client'), class: 'btn-primary', handler: () => this.addClient() }
        ]);
    },

    addClient() {
        const name = document.getElementById('newClientName')?.value.trim();
        const contact = document.getElementById('newClientContact')?.value.trim();
        const email = document.getElementById('newClientEmail')?.value.trim();
        const phone = document.getElementById('newClientPhone')?.value.trim();
        const company = document.getElementById('newClientCompany')?.value.trim();
        const status = document.getElementById('newClientStatus')?.value || 'active';
        const notes = document.getElementById('newClientNotes')?.value.trim();

        if (!name || !contact || !email) {
            Components.toast(I18n.t('alerts.validationRequired', 'Please fill in all required fields.'), 'error');
            return;
        }

        const colors = ['#2563EB', '#0EA5A4', '#F97316', '#22C55E', '#DB2777', '#4F46E5'];
        const newClient = {
            id: Components.generateId('c'),
            name,
            contact,
            email,
            phone: phone || 'N/A',
            company: company || name,
            status,
            projects: [],
            notes: notes || '',
            avatar: colors[Math.floor(Math.random() * colors.length)],
            createdAt: new Date().toISOString().split('T')[0]
        };

        Data.clients.push(newClient);
        Data.emitUpdate();
        this.applyFilters();
        Components.toast(I18n.t('alerts.clientAdded', 'Client added successfully.'), 'success');
    }
};

window.Clients = Clients;
