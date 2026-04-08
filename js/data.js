/**
 * Demo Data Module
 * Loads realistic sample data for the Client Portal from JSON datasets.
 */

const Data = {
    ready: false,
    hadLoadError: false,
    source: 'embedded',

    clients: [],
    projects: [],
    files: [],
    messages: [],
    notifications: [],
    activities: [],

    /**
     * Initialize and load datasets.
     */
    async init() {
        if (this.ready) {
            return this;
        }

        const datasets = ['clients', 'projects', 'files', 'messages', 'notifications', 'activities'];

        try {
            const responses = await Promise.all(
                datasets.map((name) => fetch(`demo-data/${name}.json`, { cache: 'no-store' }))
            );

            const hasError = responses.some((response) => !response.ok);
            if (hasError) {
                throw new Error('One or more demo-data files could not be loaded.');
            }

            const payloads = await Promise.all(responses.map((response) => response.json()));
            datasets.forEach((name, index) => {
                this[name] = Array.isArray(payloads[index]) ? payloads[index] : [];
            });

            this.source = 'json';
        } catch (error) {
            console.warn('[Data] Falling back to embedded data.', error);
            this.hadLoadError = true;
            this.loadFallbackData();
        }

        this.normalizeCollections();
        this.ready = true;

        window.dispatchEvent(new CustomEvent('data:ready', {
            detail: {
                source: this.source,
                hadLoadError: this.hadLoadError
            }
        }));

        return this;
    },

    /**
     * Load embedded fallback data.
     */
    loadFallbackData() {
        const fallback = this.getFallbackData();
        this.clients = fallback.clients;
        this.projects = fallback.projects;
        this.files = fallback.files;
        this.messages = fallback.messages;
        this.notifications = fallback.notifications;
        this.activities = fallback.activities;
        this.source = 'embedded';
    },

    /**
     * Ensure predictable ordering and structure.
     */
    normalizeCollections() {
        this.files.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
        this.notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        this.activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        this.messages.sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
    },

    /**
     * Minimal realistic fallback dataset.
     */
    getFallbackData() {
        return {
            clients: [
                {
                    id: 'c1',
                    name: 'Northline Advisory Group',
                    contact: 'Angela Moretti',
                    email: 'angela.moretti@northlineadvisory.com',
                    phone: '+1 (555) 204-9182',
                    company: 'Northline Advisory Group',
                    status: 'active',
                    projects: ['p1', 'p2'],
                    notes: 'Quarterly reporting and digital operations optimization.',
                    avatar: '#2563EB',
                    createdAt: '2024-10-05'
                },
                {
                    id: 'c2',
                    name: 'Atlas Legal Partners',
                    contact: 'Rafael Mendes',
                    email: 'rafael.mendes@atlaslegalpartners.com',
                    phone: '+1 (555) 447-0991',
                    company: 'Atlas Legal Partners',
                    status: 'active',
                    projects: ['p3'],
                    notes: 'Secure document workflow for global legal teams.',
                    avatar: '#0EA5A4',
                    createdAt: '2025-01-19'
                },
                {
                    id: 'c3',
                    name: 'Vertex Industrial Systems',
                    contact: 'Luca Ferri',
                    email: 'luca.ferri@vertexindustrial.io',
                    phone: '+1 (555) 778-4233',
                    company: 'Vertex Industrial Systems',
                    status: 'inactive',
                    projects: ['p4'],
                    notes: 'Paused pending budget release for phase 2 rollout.',
                    avatar: '#EA580C',
                    createdAt: '2024-07-11'
                }
            ],
            projects: [
                {
                    id: 'p1',
                    name: 'Client Onboarding Automation',
                    clientId: 'c1',
                    status: 'active',
                    progress: 72,
                    startDate: '2025-11-01',
                    endDate: '2026-04-30',
                    description: 'Automated onboarding and compliance workflows for enterprise customers.',
                    budget: 68000,
                    milestones: [
                        { id: 'm1', name: 'Discovery & Mapping', status: 'completed', date: '2025-11-30' },
                        { id: 'm2', name: 'Workflow Design', status: 'completed', date: '2025-12-20' },
                        { id: 'm3', name: 'Portal Integration', status: 'in-progress', date: null },
                        { id: 'm4', name: 'QA & Deployment', status: 'pending', date: null }
                    ]
                },
                {
                    id: 'p2',
                    name: 'Executive KPI Workspace',
                    clientId: 'c1',
                    status: 'completed',
                    progress: 100,
                    startDate: '2025-04-10',
                    endDate: '2025-09-28',
                    description: 'Centralized KPI dashboard for leadership and operations teams.',
                    budget: 54000,
                    milestones: [
                        { id: 'm5', name: 'Metric Definition', status: 'completed', date: '2025-05-02' },
                        { id: 'm6', name: 'Dashboard Delivery', status: 'completed', date: '2025-08-18' },
                        { id: 'm7', name: 'Adoption Training', status: 'completed', date: '2025-09-24' }
                    ]
                },
                {
                    id: 'p3',
                    name: 'Document Governance Hub',
                    clientId: 'c2',
                    status: 'active',
                    progress: 41,
                    startDate: '2026-01-08',
                    endDate: '2026-07-31',
                    description: 'Secure document lifecycle, approvals, and retention policy controls.',
                    budget: 87000,
                    milestones: [
                        { id: 'm8', name: 'Policy Mapping', status: 'completed', date: '2026-01-30' },
                        { id: 'm9', name: 'Permission Matrix', status: 'in-progress', date: null },
                        { id: 'm10', name: 'Audit Exports', status: 'pending', date: null }
                    ]
                },
                {
                    id: 'p4',
                    name: 'Vendor Collaboration Portal',
                    clientId: 'c3',
                    status: 'on-hold',
                    progress: 19,
                    startDate: '2025-12-14',
                    endDate: '2026-08-25',
                    description: 'Shared vendor collaboration workspace with role-based file visibility.',
                    budget: 113000,
                    milestones: [
                        { id: 'm11', name: 'Access Blueprint', status: 'in-progress', date: null },
                        { id: 'm12', name: 'Pilot Launch', status: 'pending', date: null }
                    ]
                }
            ],
            files: [
                {
                    id: 'f1',
                    name: 'Onboarding Process v4.pdf',
                    category: 'documents',
                    projectId: 'p1',
                    size: '3.1 MB',
                    type: 'pdf',
                    uploadedAt: '2026-03-28',
                    uploadedBy: 'John Doe'
                },
                {
                    id: 'f2',
                    name: 'Executive KPI Layout.png',
                    category: 'images',
                    projectId: 'p2',
                    size: '1.4 MB',
                    type: 'image',
                    uploadedAt: '2026-03-26',
                    uploadedBy: 'Angela Moretti'
                },
                {
                    id: 'f3',
                    name: 'Governance Templates.zip',
                    category: 'archives',
                    projectId: 'p3',
                    size: '12.9 MB',
                    type: 'zip',
                    uploadedAt: '2026-03-22',
                    uploadedBy: 'Rafael Mendes'
                },
                {
                    id: 'f4',
                    name: 'Retention Matrix.docx',
                    category: 'documents',
                    projectId: 'p3',
                    size: '842 KB',
                    type: 'doc',
                    uploadedAt: '2026-03-15',
                    uploadedBy: 'John Doe'
                }
            ],
            messages: [
                {
                    id: 'conv1',
                    clientId: 'c1',
                    participants: ['John Doe', 'Angela Moretti'],
                    messages: [
                        {
                            id: 'msg1',
                            sender: 'Angela Moretti',
                            text: 'Can we lock the onboarding automation scope by Friday?',
                            timestamp: '2026-04-02 10:20',
                            read: true
                        },
                        {
                            id: 'msg2',
                            sender: 'John Doe',
                            text: 'Yes. I will send the final scope and release timeline this afternoon.',
                            timestamp: '2026-04-02 11:05',
                            read: true
                        },
                        {
                            id: 'msg3',
                            sender: 'Angela Moretti',
                            text: 'Perfect, thank you. We are ready for stakeholder sign-off.',
                            timestamp: '2026-04-02 11:22',
                            read: false
                        }
                    ],
                    lastActivity: '2026-04-02 11:22'
                },
                {
                    id: 'conv2',
                    clientId: 'c2',
                    participants: ['John Doe', 'Rafael Mendes'],
                    messages: [
                        {
                            id: 'msg4',
                            sender: 'Rafael Mendes',
                            text: 'Please share the latest permission matrix before tomorrow\'s review.',
                            timestamp: '2026-04-01 15:48',
                            read: false
                        }
                    ],
                    lastActivity: '2026-04-01 15:48'
                }
            ],
            notifications: [
                {
                    id: 'n1',
                    type: 'project',
                    title: 'Milestone Completed',
                    text: 'Workflow Design completed in Client Onboarding Automation.',
                    timestamp: '2026-04-01 18:00',
                    read: false
                },
                {
                    id: 'n2',
                    type: 'file',
                    title: 'New File Uploaded',
                    text: 'Rafael Mendes uploaded Governance Templates.zip.',
                    timestamp: '2026-03-30 09:42',
                    read: false
                },
                {
                    id: 'n3',
                    type: 'message',
                    title: 'New Message',
                    text: 'Angela Moretti sent a new message.',
                    timestamp: '2026-04-02 11:22',
                    read: false
                }
            ],
            activities: [
                {
                    id: 'a1',
                    type: 'project',
                    title: 'Project Progress Updated',
                    description: 'Client Onboarding Automation reached 72% completion.',
                    timestamp: '2026-04-02 09:10'
                },
                {
                    id: 'a2',
                    type: 'file',
                    title: 'File Uploaded',
                    description: 'Governance Templates.zip uploaded to Document Governance Hub.',
                    timestamp: '2026-03-30 09:42'
                },
                {
                    id: 'a3',
                    type: 'message',
                    title: 'New Message',
                    description: 'Rafael Mendes requested the updated permission matrix.',
                    timestamp: '2026-04-01 15:48'
                }
            ]
        };
    },

    emitUpdate() {
        window.dispatchEvent(new CustomEvent('data:updated'));
    },

    getCurrentUserName() {
        try {
            const profile = JSON.parse(localStorage.getItem('portal-profile') || '{}');
            return profile.name || 'John Doe';
        } catch (error) {
            return 'John Doe';
        }
    },

    // Helper methods
    getClient(id) {
        return this.clients.find((c) => c.id === id);
    },

    getProject(id) {
        return this.projects.find((p) => p.id === id);
    },

    getProjectsByClient(clientId) {
        return this.projects.filter((p) => p.clientId === clientId);
    },

    getFilesByProject(projectId) {
        return this.files.filter((f) => f.projectId === projectId);
    },

    getConversationByClient(clientId) {
        return this.messages.find((m) => m.clientId === clientId);
    },

    getUnreadNotifications() {
        return this.notifications.filter((n) => !n.read);
    },

    getUnreadMessagesCount() {
        const currentUser = this.getCurrentUserName();
        let count = 0;
        this.messages.forEach((conversation) => {
            const lastMessage = conversation.messages[conversation.messages.length - 1];
            if (lastMessage && !lastMessage.read && lastMessage.sender !== currentUser) {
                count += 1;
            }
        });
        return count;
    },

    markNotificationAsRead(id) {
        const notification = this.notifications.find((n) => n.id === id);
        if (notification && !notification.read) {
            notification.read = true;
            this.emitUpdate();
        }
    },

    markAllNotificationsAsRead() {
        let touched = false;
        this.notifications.forEach((notification) => {
            if (!notification.read) {
                notification.read = true;
                touched = true;
            }
        });

        if (touched) {
            this.emitUpdate();
        }
    },

    markMessageAsRead(conversationId, messageId) {
        const conversation = this.messages.find((c) => c.id === conversationId);
        if (!conversation) return;

        const message = conversation.messages.find((m) => m.id === messageId);
        if (message && !message.read) {
            message.read = true;
            this.emitUpdate();
        }
    }
};

// Export for module usage
window.Data = Data;
