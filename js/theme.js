/**
 * Theme Module
 * Handles light/dark mode and accent color customization
 */

const Theme = {
    initialized: false,
    currentTheme: 'light',
    currentAccent: 'blue',
    themes: ['light', 'dark', 'system'],
    accents: ['indigo', 'blue', 'green', 'purple', 'pink', 'orange'],

    /**
     * Initialize theme system
     */
    init() {
        if (this.initialized) {
            this.updateThemeUI();
            this.updateAccentUI();
            return;
        }

        // Load saved preferences
        this.currentTheme = localStorage.getItem('portal-theme') || 'light';
        this.currentAccent = localStorage.getItem('portal-accent') || 'blue';

        // Apply initial theme
        this.applyTheme();
        this.applyAccent();

        // Setup theme toggle
        this.setupThemeToggle();

        // Setup accent color selector
        this.setupAccentSelector();

        // Setup system preference listener
        this.setupSystemPreferenceListener();

        // Handle theme option radios in settings
        this.setupThemeOptions();

        this.initialized = true;
    },

    /**
     * Toggle between light and dark theme
     */
    toggle() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('portal-theme', this.currentTheme);
        this.applyTheme();
        this.updateThemeUI();
    },

    /**
     * Set specific theme
     */
    setTheme(theme) {
        if (!this.themes.includes(theme)) {
            theme = 'light';
        }
        this.currentTheme = theme;
        localStorage.setItem('portal-theme', theme);
        this.applyTheme();
        this.updateThemeUI();
    },

    /**
     * Set accent color
     */
    setAccent(color) {
        if (!this.accents.includes(color)) {
            color = 'blue';
        }
        this.currentAccent = color;
        localStorage.setItem('portal-accent', color);
        this.applyAccent();
        this.updateAccentUI();
    },

    /**
     * Apply theme to document
     */
    applyTheme() {
        let effectiveTheme = this.currentTheme;

        // Handle system preference
        if (this.currentTheme === 'system') {
            effectiveTheme = this.getSystemPreference();
        }

        document.documentElement.setAttribute('data-theme', effectiveTheme);
        document.documentElement.setAttribute('data-theme-mode', this.currentTheme);
        this.updateThemeToggleIcons(effectiveTheme);
    },

    /**
     * Apply accent color to document
     */
    applyAccent() {
        document.documentElement.setAttribute('data-accent', this.currentAccent);
    },

    /**
     * Get system color scheme preference
     */
    getSystemPreference() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    },

    /**
     * Setup theme toggle button
     */
    setupThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggle();
            });
        }
    },

    /**
     * Update header toggle icon state
     */
    updateThemeToggleIcons(effectiveTheme) {
        const sunIcon = document.querySelector('#themeToggle .sun-icon');
        const moonIcon = document.querySelector('#themeToggle .moon-icon');
        if (!sunIcon || !moonIcon) return;

        const isDark = effectiveTheme === 'dark';
        sunIcon.style.display = isDark ? 'none' : '';
        moonIcon.style.display = isDark ? '' : 'none';
    },

    /**
     * Setup accent color selector
     */
    setupAccentSelector() {
        const accentColors = document.querySelectorAll('.accent-color');
        
        accentColors.forEach(colorBtn => {
            colorBtn.addEventListener('click', () => {
                const color = colorBtn.getAttribute('data-color');
                this.setAccent(color);
            });
        });
    },

    /**
     * Setup system preference listener
     */
    setupSystemPreferenceListener() {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            
            mediaQuery.addEventListener('change', (e) => {
                if (this.currentTheme === 'system') {
                    this.applyTheme();
                }
            });
        }
    },

    /**
     * Setup theme option radios in settings
     */
    setupThemeOptions() {
        const themeRadios = document.querySelectorAll('input[name="theme"]');
        
        themeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.setTheme(e.target.value);
            });
        });

        // Set initial state of radio buttons
        this.updateThemeUI();
    },

    /**
     * Update theme UI (radio buttons state)
     */
    updateThemeUI() {
        const themeRadios = document.querySelectorAll('input[name="theme"]');
        
        themeRadios.forEach(radio => {
            if (radio.value === this.currentTheme) {
                radio.checked = true;
            }
        });

        this.updateThemeToggleIcons(document.documentElement.getAttribute('data-theme') || 'light');
    },

    /**
     * Update accent color UI
     */
    updateAccentUI() {
        const accentColors = document.querySelectorAll('.accent-color');
        
        accentColors.forEach(colorBtn => {
            const color = colorBtn.getAttribute('data-color');
            if (color === this.currentAccent) {
                colorBtn.classList.add('active');
            } else {
                colorBtn.classList.remove('active');
            }
        });
    }
};

// Export for module usage
window.Theme = Theme;
