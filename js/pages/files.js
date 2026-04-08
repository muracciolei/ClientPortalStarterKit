/**
 * Files Page Module
 * Handles all file management functionality
 */

const Files = {
    initialized: false,
    filteredFiles: [],
    currentCategoryFilter: 'all',
    currentProjectFilter: 'all',
    searchQuery: '',
    currentView: 'grid',

    init() {
        if (this.initialized) {
            this.refresh();
            return;
        }

        this.setupEventListeners();
        this.setupUploadArea();
        this.initialized = true;
        this.refresh();
    },

    refresh() {
        this.populateProjectFilter();
        this.applyFilters();
    },

    populateProjectFilter() {
        const select = document.getElementById('fileProjectFilter');
        if (!select) return;

        const previous = select.value || this.currentProjectFilter;
        select.innerHTML = [
            `<option value="all">${I18n.t('filters.allProjects', 'All Projects')}</option>`,
            ...Data.projects.map((project) => `<option value="${project.id}">${Components.escapeHtml(project.name)}</option>`)
        ].join('');

        if (previous && [...select.options].some((option) => option.value === previous)) {
            select.value = previous;
            this.currentProjectFilter = previous;
        } else {
            select.value = 'all';
            this.currentProjectFilter = 'all';
        }
    },

    setupEventListeners() {
        document.getElementById('fileSearch')?.addEventListener('input', Components.debounce((event) => {
            this.searchQuery = event.target.value.toLowerCase();
            this.applyFilters();
        }, 250));

        document.getElementById('fileCategoryFilter')?.addEventListener('change', (event) => {
            this.currentCategoryFilter = event.target.value;
            this.applyFilters();
        });

        document.getElementById('fileProjectFilter')?.addEventListener('change', (event) => {
            this.currentProjectFilter = event.target.value;
            this.applyFilters();
        });

        document.querySelectorAll('.view-btn').forEach((button) => {
            button.addEventListener('click', () => {
                document.querySelectorAll('.view-btn').forEach((item) => item.classList.remove('active'));
                button.classList.add('active');
                this.currentView = button.dataset.view;
                this.renderFiles();
            });
        });

        document.getElementById('uploadFileBtn')?.addEventListener('click', () => {
            document.getElementById('fileInput')?.click();
        });

        document.getElementById('downloadAllFilesBtn')?.addEventListener('click', () => {
            this.downloadAllVisible();
        });
    },

    setupUploadArea() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        if (!uploadArea || !fileInput) return;

        uploadArea.addEventListener('click', () => fileInput.click());

        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
            uploadArea.addEventListener(eventName, (event) => {
                event.preventDefault();
                event.stopPropagation();
            });
        });

        ['dragenter', 'dragover'].forEach((eventName) => {
            uploadArea.addEventListener(eventName, () => uploadArea.classList.add('dragover'));
        });

        ['dragleave', 'drop'].forEach((eventName) => {
            uploadArea.addEventListener(eventName, () => uploadArea.classList.remove('dragover'));
        });

        uploadArea.addEventListener('drop', (event) => {
            this.handleFileUpload(event.dataTransfer?.files || []);
        });

        fileInput.addEventListener('change', (event) => {
            this.handleFileUpload(event.target.files || []);
            event.target.value = '';
        });
    },

    handleFileUpload(fileList) {
        const files = Array.from(fileList);
        if (files.length === 0) return;

        files.forEach((fileObject) => {
            const type = this.getFileType(fileObject.name);
            const category = this.getCategoryFromType(type);
            const defaultProjectId = Data.projects[0]?.id || null;

            Data.files.unshift({
                id: Components.generateId('f'),
                name: fileObject.name,
                category,
                projectId: defaultProjectId,
                size: this.formatUploadSize(fileObject.size),
                type,
                uploadedAt: new Date().toISOString().split('T')[0],
                uploadedBy: Data.getCurrentUserName()
            });
        });

        Data.emitUpdate();
        this.refresh();
        Components.toast(`${files.length} ${I18n.t('alerts.filesUploaded', 'files uploaded successfully.')}`, 'success');
    },

    getFileType(filename) {
        const extension = filename.split('.').pop()?.toLowerCase() || '';
        const typeMap = {
            pdf: 'pdf',
            doc: 'doc',
            docx: 'doc',
            xls: 'xls',
            xlsx: 'xls',
            png: 'image',
            jpg: 'image',
            jpeg: 'image',
            gif: 'image',
            webp: 'image',
            zip: 'zip',
            rar: 'zip',
            '7z': 'zip'
        };
        return typeMap[extension] || 'default';
    },

    getCategoryFromType(type) {
        const categoryMap = {
            pdf: 'documents',
            doc: 'documents',
            xls: 'spreadsheets',
            image: 'images',
            zip: 'archives'
        };
        return categoryMap[type] || 'documents';
    },

    formatUploadSize(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    },

    applyFilters() {
        this.filteredFiles = Data.files.filter((file) => {
            if (this.currentCategoryFilter !== 'all' && file.category !== this.currentCategoryFilter) {
                return false;
            }

            if (this.currentProjectFilter !== 'all' && file.projectId !== this.currentProjectFilter) {
                return false;
            }

            if (this.searchQuery) {
                const project = Data.getProject(file.projectId);
                const searchable = [file.name, file.category, project?.name || ''].join(' ').toLowerCase();
                return searchable.includes(this.searchQuery);
            }

            return true;
        });

        this.renderFiles();
    },

    renderFiles() {
        const grid = document.getElementById('filesGrid');
        const listView = document.getElementById('filesListView');
        const tableBody = document.getElementById('filesTableBody');
        const emptyState = document.getElementById('filesEmptyState');

        if (!grid || !listView || !tableBody) return;

        if (this.filteredFiles.length === 0) {
            grid.style.display = 'none';
            listView.style.display = 'none';
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        if (this.currentView === 'grid') {
            grid.style.display = 'grid';
            listView.style.display = 'none';
            this.renderGridView(grid);
        } else {
            grid.style.display = 'none';
            listView.style.display = 'block';
            this.renderListView(tableBody);
        }
    },

    renderGridView(container) {
        container.innerHTML = this.filteredFiles.map((file) => {
            return `
                <article class="file-card stagger-item" data-file-id="${file.id}">
                    <div class="file-icon ${file.type}">${Components.getFileIcon(file.type)}</div>
                    <div class="file-name">${Components.escapeHtml(file.name)}</div>
                    <div class="file-meta">${Components.escapeHtml(file.size)} - ${Components.formatDate(file.uploadedAt)}</div>
                    <div class="file-actions">
                        <button class="btn btn-sm btn-ghost" type="button" onclick="Files.downloadFile('${file.id}')" data-tooltip="${I18n.t('actions.download', 'Download')}">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        </button>
                        <button class="btn btn-sm btn-ghost" type="button" onclick="Files.previewFile('${file.id}')" data-tooltip="${I18n.t('files.previewAction', 'Preview')}">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                    </div>
                </article>
            `;
        }).join('');
    },

    renderListView(container) {
        container.innerHTML = this.filteredFiles.map((file) => {
            const project = Data.getProject(file.projectId);
            return `
                <tr data-file-id="${file.id}">
                    <td>
                        <div style="display:flex;align-items:center;gap:12px;">
                            <div class="file-icon ${file.type}" style="width:32px;height:32px;border-radius:6px;flex-shrink:0;">${Components.getFileIcon(file.type)}</div>
                            <span style="font-weight:500;">${Components.escapeHtml(file.name)}</span>
                        </div>
                    </td>
                    <td><span class="badge badge-secondary">${Components.escapeHtml(file.category)}</span></td>
                    <td>${Components.escapeHtml(project?.name || I18n.t('common.unknown', 'Unknown'))}</td>
                    <td>${Components.escapeHtml(file.size)}</td>
                    <td>${Components.formatDate(file.uploadedAt)}</td>
                    <td>
                        <div style="display:flex;gap:4px;">
                            <button class="btn btn-sm btn-ghost" type="button" onclick="Files.downloadFile('${file.id}')" data-tooltip="${I18n.t('actions.download', 'Download')}">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            </button>
                            <button class="btn btn-sm btn-ghost" type="button" onclick="Files.previewFile('${file.id}')" data-tooltip="${I18n.t('files.previewAction', 'Preview')}">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    previewFile(fileId) {
        const file = Data.files.find((item) => item.id === fileId);
        if (!file) return;

        const project = Data.getProject(file.projectId);

        const content = `
            <div style="display:flex;flex-direction:column;gap:20px;">
                <div style="text-align:center;padding:24px;background:var(--bg-secondary);border-radius:12px;">
                    <div class="file-icon ${file.type}" style="width:80px;height:80px;margin:0 auto 16px;border-radius:16px;">${Components.getFileIcon(file.type)}</div>
                    <h3 style="margin:0 0 4px;">${Components.escapeHtml(file.name)}</h3>
                    <p style="margin:0;color:var(--text-tertiary);">${file.type.toUpperCase()}</p>
                </div>
                <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;">
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('files.size', 'Size')}</label><p style="margin:0;font-weight:500;">${Components.escapeHtml(file.size)}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('files.category', 'Category')}</label><p style="margin:0;font-weight:500;text-transform:capitalize;">${Components.escapeHtml(file.category)}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('files.project', 'Project')}</label><p style="margin:0;font-weight:500;">${Components.escapeHtml(project?.name || I18n.t('common.unknown', 'Unknown'))}</p></div>
                    <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('files.date', 'Date')}</label><p style="margin:0;font-weight:500;">${Components.formatDate(file.uploadedAt, 'long')}</p></div>
                </div>
                <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px;">${I18n.t('labels.uploadedBy', 'Uploaded By')}</label><p style="margin:0;font-weight:500;">${Components.escapeHtml(file.uploadedBy)}</p></div>
            </div>
        `;

        Components.modal(I18n.t('files.previewTitle', 'File Preview'), content, [
            { text: I18n.t('common.close', 'Close'), class: 'btn-secondary' },
            { text: I18n.t('actions.download', 'Download'), class: 'btn-primary', handler: () => this.downloadFile(fileId) }
        ]);
    },

    downloadFile(fileId) {
        const file = Data.files.find((item) => item.id === fileId);
        if (!file) return;

        Components.toast(`${I18n.t('alerts.downloadStarted', 'Downloading')} ${file.name}...`, 'info', 1200);
        setTimeout(() => {
            Components.toast(`${file.name} ${I18n.t('alerts.downloadCompleted', 'downloaded successfully.')}`, 'success');
        }, 1300);
    },

    downloadAllVisible() {
        if (this.filteredFiles.length === 0) {
            Components.toast(I18n.t('alerts.noFilesToDownload', 'No files available to download.'), 'warning');
            return;
        }

        Components.toast(`${I18n.t('alerts.downloadStarted', 'Downloading')} ${this.filteredFiles.length} files...`, 'info', 1500);
        setTimeout(() => {
            Components.toast(I18n.t('alerts.downloadPackageReady', 'Download package ready.'), 'success');
        }, 1600);
    }
};

window.Files = Files;
