/**
 * Internationalization (i18n) Module
 * Handles multi-language support for the Client Portal
 */

const I18n = {
    currentLang: 'en',
    translations: {},
    supportedLanguages: ['en', 'es', 'pt'],
    defaultLang: 'en',

    /**
     * Initialize i18n system
     */
    async init() {
        // Setup language selector event listeners
        this.setupLanguageSelector();

        // Preload supported translations for seamless switching
        await Promise.all(
            this.supportedLanguages.map((lang) => this.loadTranslations(lang))
        );

        // Load saved language preference
        const savedLang = localStorage.getItem('portal-language') || this.defaultLang;
        await this.setLanguage(savedLang);
    },

    /**
     * Load translations for a language
     */
    async loadTranslations(lang) {
        if (this.translations[lang]) {
            return this.translations[lang];
        }

        try {
            const response = await fetch(`i18n/${lang}.json`);
            if (response.ok) {
                this.translations[lang] = await response.json();
                return this.translations[lang];
            }
        } catch (error) {
            console.warn(`Could not load ${lang} translations, using inline defaults`);
        }

        // Return inline translations as fallback
        const fallback = this.getInlineTranslations(lang);
        this.translations[lang] = fallback;
        return fallback;
    },

    /**
     * Get inline translations (fallback)
     */
    getInlineTranslations(lang) {
        const translations = {
            en: {
                app: { name: 'Client Portal' },
                nav: {
                    dashboard: 'Dashboard',
                    clients: 'Clients',
                    projects: 'Projects',
                    files: 'Files',
                    messages: 'Messages',
                    settings: 'Settings'
                },
                dashboard: {
                    title: 'Dashboard',
                    subtitle: 'Welcome back! Here\'s what\'s happening with your projects.',
                    totalClients: 'Total Clients',
                    activeProjects: 'Active Projects',
                    pendingTasks: 'Pending Tasks',
                    totalFiles: 'Total Files',
                    projectProgress: 'Project Progress',
                    recentActivity: 'Recent Activity',
                    recentFiles: 'Recent Files',
                    quickStats: 'Quick Stats',
                    completed: 'Completed',
                    inProgress: 'In Progress',
                    onHold: 'On Hold',
                    viewAll: 'View All'
                },
                clients: {
                    title: 'Clients',
                    subtitle: 'Manage your client relationships and information.',
                    addClient: 'Add Client',
                    searchPlaceholder: 'Search clients...',
                    empty: {
                        title: 'No clients found',
                        description: 'Add your first client to get started.',
                        addFirst: 'Add First Client'
                    }
                },
                projects: {
                    title: 'Projects',
                    subtitle: 'Track and manage all your projects in one place.',
                    addProject: 'Add Project',
                    searchPlaceholder: 'Search projects...',
                    empty: {
                        title: 'No projects found',
                        description: 'Create your first project to get started.',
                        addFirst: 'Add First Project'
                    }
                },
                files: {
                    title: 'Files',
                    subtitle: 'Manage and share files with your clients.',
                    upload: 'Upload File',
                    downloadAll: 'Download All',
                    dragDrop: 'Drag and drop files here, or click to browse',
                    supportedFormats: 'Supported formats: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, ZIP',
                    searchPlaceholder: 'Search files...',
                    name: 'Name',
                    category: 'Category',
                    project: 'Project',
                    size: 'Size',
                    date: 'Date',
                    actions: 'Actions',
                    empty: {
                        title: 'No files uploaded',
                        description: 'Upload your first file to get started.',
                        uploadFirst: 'Upload First File'
                    }
                },
                messages: {
                    title: 'Messages',
                    subtitle: 'Communicate with your clients.',
                    conversations: 'Conversations',
                    searchPlaceholder: 'Search conversations...',
                    selectConversation: 'Select a conversation to start messaging',
                    typePlaceholder: 'Type your message...'
                },
                settings: {
                    title: 'Settings',
                    subtitle: 'Customize your portal experience.',
                    profile: 'Profile',
                    appearance: 'Appearance',
                    language: 'Language',
                    notifications: 'Notifications',
                    profileSettings: 'Profile Settings',
                    name: 'Name',
                    email: 'Email',
                    phone: 'Phone',
                    company: 'Company',
                    role: 'Role',
                    saveProfile: 'Save Changes',
                    appearanceSettings: 'Appearance Settings',
                    theme: 'Theme',
                    lightMode: 'Light Mode',
                    darkMode: 'Dark Mode',
                    systemDefault: 'System Default',
                    accentColor: 'Accent Color',
                    languageSettings: 'Language Settings',
                    defaultLanguage: 'Default Language',
                    languageHint: 'Select your preferred language for the portal interface. This can be changed at any time.',
                    notificationSettings: 'Notification Settings',
                    notifyProjectUpdates: 'Project Updates',
                    notifyProjectUpdatesDesc: 'Get notified when project status changes',
                    notifyNewMessages: 'New Messages',
                    notifyNewMessagesDesc: 'Get notified when you receive new messages',
                    notifyFileUploads: 'File Uploads',
                    notifyFileUploadsDesc: 'Get notified when files are uploaded',
                    notifyClientActivity: 'Client Activity',
                    notifyClientActivityDesc: 'Get notified about client activity'
                },
                filters: {
                    allStatus: 'All Status',
                    active: 'Active',
                    inactive: 'Inactive',
                    completed: 'Completed',
                    onHold: 'On Hold',
                    allClients: 'All Clients',
                    allCategories: 'All Categories',
                    documents: 'Documents',
                    images: 'Images',
                    spreadsheets: 'Spreadsheets',
                    archives: 'Archives',
                    allProjects: 'All Projects'
                },
                actions: {
                    export: 'Export',
                    newProject: 'New Project',
                    save: 'Save',
                    cancel: 'Cancel',
                    delete: 'Delete',
                    edit: 'Edit',
                    view: 'View',
                    download: 'Download',
                    upload: 'Upload'
                },
                notifications: {
                    title: 'Notifications',
                    markAllRead: 'Mark all as read'
                },
                user: {
                    admin: 'Administrator'
                },
                accessibility: {
                    skipToMain: 'Skip to main content'
                },
                status: {
                    active: 'Active',
                    inactive: 'Inactive',
                    pending: 'Pending',
                    completed: 'Completed',
                    onHold: 'On Hold'
                },
                common: {
                    noData: 'No data available',
                    loading: 'Loading...',
                    error: 'An error occurred',
                    success: 'Success',
                    confirm: 'Confirm',
                    close: 'Close'
                }
            },
            es: {
                app: { name: 'Portal del Cliente' },
                nav: {
                    dashboard: 'Panel',
                    clients: 'Clientes',
                    projects: 'Proyectos',
                    files: 'Archivos',
                    messages: 'Mensajes',
                    settings: 'Configuración'
                },
                dashboard: {
                    title: 'Panel',
                    subtitle: '¡Bienvenido de nuevo! Esto es lo que está pasando con tus proyectos.',
                    totalClients: 'Total de Clientes',
                    activeProjects: 'Proyectos Activos',
                    pendingTasks: 'Tareas Pendientes',
                    totalFiles: 'Total de Archivos',
                    projectProgress: 'Progreso del Proyecto',
                    recentActivity: 'Actividad Reciente',
                    recentFiles: 'Archivos Recientes',
                    quickStats: 'Estadísticas Rápidas',
                    completed: 'Completado',
                    inProgress: 'En Progreso',
                    onHold: 'En Espera',
                    viewAll: 'Ver Todo'
                },
                clients: {
                    title: 'Clientes',
                    subtitle: 'Gestiona tus relaciones con clientes y su información.',
                    addClient: 'Agregar Cliente',
                    searchPlaceholder: 'Buscar clientes...',
                    empty: {
                        title: 'No se encontraron clientes',
                        description: 'Agrega tu primer cliente para comenzar.',
                        addFirst: 'Agregar Primer Cliente'
                    }
                },
                projects: {
                    title: 'Proyectos',
                    subtitle: 'Rastrea y gestiona todos tus proyectos en un solo lugar.',
                    addProject: 'Agregar Proyecto',
                    searchPlaceholder: 'Buscar proyectos...',
                    empty: {
                        title: 'No se encontraron proyectos',
                        description: 'Crea tu primer proyecto para comenzar.',
                        addFirst: 'Crear Primer Proyecto'
                    }
                },
                files: {
                    title: 'Archivos',
                    subtitle: 'Gestiona y comparte archivos con tus clientes.',
                    upload: 'Subir Archivo',
                    downloadAll: 'Descargar Todo',
                    dragDrop: 'Arrastra y suelta archivos aquí, o haz clic para explorar',
                    supportedFormats: 'Formatos soportados: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, ZIP',
                    searchPlaceholder: 'Buscar archivos...',
                    name: 'Nombre',
                    category: 'Categoría',
                    project: 'Proyecto',
                    size: 'Tamaño',
                    date: 'Fecha',
                    actions: 'Acciones',
                    empty: {
                        title: 'No hay archivos subidos',
                        description: 'Sube tu primer archivo para comenzar.',
                        uploadFirst: 'Subir Primer Archivo'
                    }
                },
                messages: {
                    title: 'Mensajes',
                    subtitle: 'Comunícate con tus clientes.',
                    conversations: 'Conversaciones',
                    searchPlaceholder: 'Buscar conversaciones...',
                    selectConversation: 'Selecciona una conversación para comenzar a escribir',
                    typePlaceholder: 'Escribe tu mensaje...'
                },
                settings: {
                    title: 'Configuración',
                    subtitle: 'Personaliza tu experiencia del portal.',
                    profile: 'Perfil',
                    appearance: 'Apariencia',
                    language: 'Idioma',
                    notifications: 'Notificaciones',
                    profileSettings: 'Configuración del Perfil',
                    name: 'Nombre',
                    email: 'Correo Electrónico',
                    phone: 'Teléfono',
                    company: 'Empresa',
                    role: 'Cargo',
                    saveProfile: 'Guardar Cambios',
                    appearanceSettings: 'Configuración de Apariencia',
                    theme: 'Tema',
                    lightMode: 'Modo Claro',
                    darkMode: 'Modo Oscuro',
                    systemDefault: 'Predeterminado del Sistema',
                    accentColor: 'Color de Acento',
                    languageSettings: 'Configuración de Idioma',
                    defaultLanguage: 'Idioma Predeterminado',
                    languageHint: 'Selecciona tu idioma preferido para la interfaz del portal. Esto se puede cambiar en cualquier momento.',
                    notificationSettings: 'Configuración de Notificaciones',
                    notifyProjectUpdates: 'Actualizaciones de Proyecto',
                    notifyProjectUpdatesDesc: 'Recibe notificaciones cuando el estado del proyecto cambie',
                    notifyNewMessages: 'Nuevos Mensajes',
                    notifyNewMessagesDesc: 'Recibe notificaciones cuando recibas nuevos mensajes',
                    notifyFileUploads: 'Subidas de Archivos',
                    notifyFileUploadsDesc: 'Recibe notificaciones cuando se suban archivos',
                    notifyClientActivity: 'Actividad del Cliente',
                    notifyClientActivityDesc: 'Recibe notificaciones sobre actividad del cliente'
                },
                filters: {
                    allStatus: 'Todos los Estados',
                    active: 'Activo',
                    inactive: 'Inactivo',
                    completed: 'Completado',
                    onHold: 'En Espera',
                    allClients: 'Todos los Clientes',
                    allCategories: 'Todas las Categorías',
                    documents: 'Documentos',
                    images: 'Imágenes',
                    spreadsheets: 'Hojas de Cálculo',
                    archives: 'Archivos Comprimidos',
                    allProjects: 'Todos los Proyectos'
                },
                actions: {
                    export: 'Exportar',
                    newProject: 'Nuevo Proyecto',
                    save: 'Guardar',
                    cancel: 'Cancelar',
                    delete: 'Eliminar',
                    edit: 'Editar',
                    view: 'Ver',
                    download: 'Descargar',
                    upload: 'Subir'
                },
                notifications: {
                    title: 'Notificaciones',
                    markAllRead: 'Marcar todo como leído'
                },
                user: {
                    admin: 'Administrador'
                },
                accessibility: {
                    skipToMain: 'Saltar al contenido principal'
                },
                status: {
                    active: 'Activo',
                    inactive: 'Inactivo',
                    pending: 'Pendiente',
                    completed: 'Completado',
                    onHold: 'En Espera'
                },
                common: {
                    noData: 'No hay datos disponibles',
                    loading: 'Cargando...',
                    error: 'Ocurrió un error',
                    success: 'Éxito',
                    confirm: 'Confirmar',
                    close: 'Cerrar'
                }
            },
            pt: {
                app: { name: 'Portal do Cliente' },
                nav: {
                    dashboard: 'Painel',
                    clients: 'Clientes',
                    projects: 'Projetos',
                    files: 'Arquivos',
                    messages: 'Mensagens',
                    settings: 'Configurações'
                },
                dashboard: {
                    title: 'Painel',
                    subtitle: 'Bem-vindo de volta! Aqui está o que está acontecendo com seus projetos.',
                    totalClients: 'Total de Clientes',
                    activeProjects: 'Projetos Ativos',
                    pendingTasks: 'Tarefas Pendentes',
                    totalFiles: 'Total de Arquivos',
                    projectProgress: 'Progresso do Projeto',
                    recentActivity: 'Atividade Recente',
                    recentFiles: 'Arquivos Recentes',
                    quickStats: 'Estatísticas Rápidas',
                    completed: 'Concluído',
                    inProgress: 'Em Progresso',
                    onHold: 'Em Espera',
                    viewAll: 'Ver Tudo'
                },
                clients: {
                    title: 'Clientes',
                    subtitle: 'Gerencie seus relacionamentos com clientes e informações.',
                    addClient: 'Adicionar Cliente',
                    searchPlaceholder: 'Buscar clientes...',
                    empty: {
                        title: 'Nenhum cliente encontrado',
                        description: 'Adicione seu primeiro cliente para começar.',
                        addFirst: 'Adicionar Primeiro Cliente'
                    }
                },
                projects: {
                    title: 'Projetos',
                    subtitle: 'Acompanhe e gerencie todos os seus projetos em um só lugar.',
                    addProject: 'Adicionar Projeto',
                    searchPlaceholder: 'Buscar projetos...',
                    empty: {
                        title: 'Nenhum projeto encontrado',
                        description: 'Crie seu primeiro projeto para começar.',
                        addFirst: 'Criar Primeiro Projeto'
                    }
                },
                files: {
                    title: 'Arquivos',
                    subtitle: 'Gerencie e compartilhe arquivos com seus clientes.',
                    upload: 'Enviar Arquivo',
                    downloadAll: 'Baixar Tudo',
                    dragDrop: 'Arraste e solte arquivos aqui, ou clique para navegar',
                    supportedFormats: 'Formatos suportados: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, ZIP',
                    searchPlaceholder: 'Buscar arquivos...',
                    name: 'Nome',
                    category: 'Categoria',
                    project: 'Projeto',
                    size: 'Tamanho',
                    date: 'Data',
                    actions: 'Ações',
                    empty: {
                        title: 'Nenhum arquivo enviado',
                        description: 'Envie seu primeiro arquivo para começar.',
                        uploadFirst: 'Enviar Primeiro Arquivo'
                    }
                },
                messages: {
                    title: 'Mensagens',
                    subtitle: 'Comunique-se com seus clientes.',
                    conversations: 'Conversas',
                    searchPlaceholder: 'Buscar conversas...',
                    selectConversation: 'Selecione uma conversa para começar a enviar mensagens',
                    typePlaceholder: 'Digite sua mensagem...'
                },
                settings: {
                    title: 'Configurações',
                    subtitle: 'Personalize sua experiência no portal.',
                    profile: 'Perfil',
                    appearance: 'Aparência',
                    language: 'Idioma',
                    notifications: 'Notificações',
                    profileSettings: 'Configurações do Perfil',
                    name: 'Nome',
                    email: 'E-mail',
                    phone: 'Telefone',
                    company: 'Empresa',
                    role: 'Cargo',
                    saveProfile: 'Salvar Alterações',
                    appearanceSettings: 'Configurações de Aparência',
                    theme: 'Tema',
                    lightMode: 'Modo Claro',
                    darkMode: 'Modo Escuro',
                    systemDefault: 'Padrão do Sistema',
                    accentColor: 'Cor de Destaque',
                    languageSettings: 'Configurações de Idioma',
                    defaultLanguage: 'Idioma Padrão',
                    languageHint: 'Selecione seu idioma preferido para a interface do portal. Isso pode ser alterado a qualquer momento.',
                    notificationSettings: 'Configurações de Notificação',
                    notifyProjectUpdates: 'Atualizações de Projeto',
                    notifyProjectUpdatesDesc: 'Receba notificações quando o status do projeto mudar',
                    notifyNewMessages: 'Novas Mensagens',
                    notifyNewMessagesDesc: 'Receba notificações quando receber novas mensagens',
                    notifyFileUploads: 'Envios de Arquivos',
                    notifyFileUploadsDesc: 'Receba notificações quando arquivos forem enviados',
                    notifyClientActivity: 'Atividade do Cliente',
                    notifyClientActivityDesc: 'Receba notificações sobre atividade do cliente'
                },
                filters: {
                    allStatus: 'Todos os Status',
                    active: 'Ativo',
                    inactive: 'Inativo',
                    completed: 'Concluído',
                    onHold: 'Em Espera',
                    allClients: 'Todos os Clientes',
                    allCategories: 'Todas as Categorias',
                    documents: 'Documentos',
                    images: 'Imagens',
                    spreadsheets: 'Planilhas',
                    archives: 'Arquivos Compactados',
                    allProjects: 'Todos os Projetos'
                },
                actions: {
                    export: 'Exportar',
                    newProject: 'Novo Projeto',
                    save: 'Salvar',
                    cancel: 'Cancelar',
                    delete: 'Excluir',
                    edit: 'Editar',
                    view: 'Ver',
                    download: 'Baixar',
                    upload: 'Enviar'
                },
                notifications: {
                    title: 'Notificações',
                    markAllRead: 'Marcar tudo como lido'
                },
                user: {
                    admin: 'Administrador'
                },
                accessibility: {
                    skipToMain: 'Pular para o conteúdo principal'
                },
                status: {
                    active: 'Ativo',
                    inactive: 'Inativo',
                    pending: 'Pendente',
                    completed: 'Concluído',
                    onHold: 'Em Espera'
                },
                common: {
                    noData: 'Nenhum dado disponível',
                    loading: 'Carregando...',
                    error: 'Ocorreu um erro',
                    success: 'Sucesso',
                    confirm: 'Confirmar',
                    close: 'Fechar'
                }
            }
        };

        return translations[lang] || translations.en;
    },

    /**
     * Set current language
     */
    async setLanguage(lang) {
        if (!this.supportedLanguages.includes(lang)) {
            lang = this.defaultLang;
        }

        this.currentLang = lang;
        localStorage.setItem('portal-language', lang);
        
        // Update document lang attribute
        document.documentElement.lang = lang;
        
        // Load translations
        this.translations[lang] = await this.loadTranslations(lang);
        
        // Update language selector UI
        this.updateLanguageSelectorUI();
        
        // Translate the page
        this.translatePage();

        window.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang } }));
    },

    /**
     * Translate all elements with data-i18n attribute
     */
    translatePage() {
        const elements = document.querySelectorAll('[data-i18n]');
        
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.getTranslation(key);
            
            if (translation) {
                element.textContent = translation;
            }
        });

        // Handle placeholders
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = this.getTranslation(key);
            
            if (translation) {
                element.placeholder = translation;
            }
        });

        // Handle titles/tooltips
        const titleElements = document.querySelectorAll('[data-i18n-title]');
        titleElements.forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            const translation = this.getTranslation(key);
            
            if (translation) {
                element.title = translation;
            }
        });

        // Handle aria-label attributes
        const ariaLabelElements = document.querySelectorAll('[data-i18n-aria-label]');
        ariaLabelElements.forEach(element => {
            const key = element.getAttribute('data-i18n-aria-label');
            const translation = this.getTranslation(key);

            if (translation) {
                element.setAttribute('aria-label', translation);
            }
        });
    },

    /**
     * Translation helper with fallback
     */
    t(key, fallback = '') {
        return this.getTranslation(key) || fallback || key;
    },

    /**
     * Get translation by key (supports nested keys like 'dashboard.title')
     */
    getTranslation(key) {
        const currentTranslations = this.translations[this.currentLang] || {};
        const defaultTranslations = this.translations[this.defaultLang] || this.getInlineTranslations(this.defaultLang);
        const keys = key.split('.');

        let value = currentTranslations;
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                value = null;
                break;
            }
        }

        if (typeof value === 'string') {
            return value;
        }

        let defaultValue = defaultTranslations;
        for (const k of keys) {
            if (defaultValue && typeof defaultValue === 'object' && k in defaultValue) {
                defaultValue = defaultValue[k];
            } else {
                return null;
            }
        }

        return typeof defaultValue === 'string' ? defaultValue : null;
    },

    /**
     * Setup language selector event listeners
     */
    setupLanguageSelector() {
        const languageBtn = document.getElementById('languageBtn');
        const languageDropdown = document.getElementById('languageDropdown');
        const languageSelector = document.querySelector('.language-selector');
        const languageOptions = document.querySelectorAll('.language-option');

        if (languageBtn && languageDropdown) {
            languageBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = languageDropdown.classList.toggle('open');
                languageBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            });

            document.addEventListener('click', (e) => {
                if (!languageDropdown.contains(e.target)) {
                    languageDropdown.classList.remove('open');
                    languageBtn.setAttribute('aria-expanded', 'false');
                }
            });
        }

        languageOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                const lang = option.getAttribute('data-lang');
                this.setLanguage(lang);
                languageDropdown?.classList.remove('open');
                languageBtn?.setAttribute('aria-expanded', 'false');
            });

            option.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    option.click();
                }
            });
        });
    },

    /**
     * Update language selector UI to show current language
     */
    updateLanguageSelectorUI() {
        const currentLangSpan = document.getElementById('currentLang');
        const languageOptions = document.querySelectorAll('.language-option');
        
        if (currentLangSpan) {
            currentLangSpan.textContent = this.currentLang.toUpperCase();
        }

        languageOptions.forEach(option => {
            const lang = option.getAttribute('data-lang');
            if (lang === this.currentLang) {
                option.classList.add('active');
                option.setAttribute('aria-selected', 'true');
            } else {
                option.classList.remove('active');
                option.setAttribute('aria-selected', 'false');
            }
        });
    }
};

// Export for module usage
window.I18n = I18n;
