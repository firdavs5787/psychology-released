/**
 * ═══════════════════════════════════════════════════════════════════════
 * ADMIN DASHBOARD CONTROLLER - SENIOR-LEVEL FRONTEND ARCHITECTURE
 * ═══════════════════════════════════════════════════════════════════════
 * 
 * @author Senior Frontend Engineer
 * @version 2.0.0
 * @architecture Single Page Application (SPA)
 * @features Navigation, i18n, Theme Engine, State Management
 * 
 * DESIGN PRINCIPLES:
 * - Modular ES6+ JavaScript
 * - Event Delegation for Performance
 * - Centralized State Management
 * - CSS Variables for Theming
 * - localStorage Persistence
 */

// ═══════════════════════════════════════════════════════════════════════
// 1. CENTRALIZED APPLICATION STATE
// ═══════════════════════════════════════════════════════════════════════

const DashboardApp = {
    // Current state
    state: {
        currentPage: 'profile',
        currentLanguage: 'uz',
        currentTheme: 'light',
        isAuthenticated: false,
        adminData: null
    },

    // Configuration
    config: {
        defaultPage: 'profile',
        defaultLanguage: 'uz',
        defaultTheme: 'light',
        storageKeys: {
            language: 'admin_language',
            theme: 'admin_theme',
            auth: 'adminLoggedIn',
            authTime: 'adminLoginTime'
        }
    },

    // Initialize application
    init() {
        console.log('[Dashboard] Initializing...');

        // Check authentication first
        if (!this.checkAuthentication()) {
            return;
        }

        // Load saved preferences
        this.loadPreferences();

        // Initialize modules
        this.initNavigation();
        this.initLocalization();
        this.initThemeEngine();
        this.initEventListeners();

        // Apply initial state
        this.applyTheme(this.state.currentTheme);
        this.applyLanguage(this.state.currentLanguage);
        this.navigateToPage(this.state.currentPage);
        this.syncSettingsUI();

        console.log('[Dashboard] ✓ Initialized successfully');
    },

    // Sync Settings Page UI with current state
    syncSettingsUI() {
        const langSelect = document.getElementById('settingsLanguage');
        const themeToggle = document.getElementById('settingsThemeToggle');

        if (langSelect) langSelect.value = this.state.currentLanguage;
        if (themeToggle) themeToggle.checked = this.state.currentTheme === 'dark';
    },

    // Save settings from Settings Page
    saveSettings() {
        const langSelect = document.getElementById('settingsLanguage');
        const themeToggle = document.getElementById('settingsThemeToggle');

        if (langSelect) {
            this.changeLanguage(langSelect.value);
        }

        if (themeToggle) {
            this.changeTheme(themeToggle.checked ? 'dark' : 'light');
        }

        UI.toast('Sozlamalar saqlandi!', 'success');
    },

    resetSettings() {
        this.changeLanguage(this.config.defaultLanguage);
        this.changeTheme(this.config.defaultTheme);
        this.syncSettingsUI();
        UI.toast('Sozlamalar qayta o\'rnatildi', 'info');
    },

    // Check if admin is authenticated
    checkAuthentication() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        const adminToken = localStorage.getItem('adminToken');
        const adminLoginTime = localStorage.getItem('adminLoginTime');
        const now = Date.now();
        const sessionDuration = 4 * 60 * 60 * 1000; // 4 hours

        // Check if token exists and is valid
        if (!adminToken || !adminLoginTime || (now - parseInt(adminLoginTime)) > sessionDuration) {
            console.warn('[Dashboard] Session expired or invalid - redirecting');
            this.forceLogout();
            return false;
        }

        if (currentUser.role !== 'admin') {
            console.warn('[Dashboard] Insufficient permissions - redirecting');
            this.forceLogout();
            return false;
        }

        this.state.isAuthenticated = true;
        this.state.adminData = {
            username: currentUser.username || 'ADMIN',
            role: 'Boshqaruvchi'
        };

        return true;
    },

    // Force logout without confirmation (internal use)
    forceLogout() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminLoginTime');
        localStorage.removeItem('lastLoginTime');
        window.location.href = 'admin.html';
    },

    // Load saved preferences from localStorage
    loadPreferences() {
        const savedLang = localStorage.getItem(this.config.storageKeys.language);
        const savedTheme = localStorage.getItem(this.config.storageKeys.theme);

        this.state.currentLanguage = savedLang || this.config.defaultLanguage;
        this.state.currentTheme = savedTheme || this.config.defaultTheme;
    },

    // ═══════════════════════════════════════════════════════════════════════
    // 2. SPA NAVIGATION SYSTEM
    // ═══════════════════════════════════════════════════════════════════════

    initNavigation() {
        console.log('[Navigation] Initializing SPA navigation...');
    },

    navigateToPage(pageName) {
        console.log('[Navigation] Navigating to:', pageName);
        this.state.currentPage = pageName;

        // Hide all pages
        const pages = document.querySelectorAll('.page-content');
        pages.forEach(page => {
            page.classList.add('hidden');
        });

        // Show the selected page
        const targetPage = document.getElementById(pageName + 'Page');
        if (targetPage) {
            targetPage.classList.remove('hidden');
        }

        // Update sidebar active state
        const sidebarItems = document.querySelectorAll('.sidebar-item');
        sidebarItems.forEach(item => {
            item.classList.remove('active');
        });

        // Find and activate the corresponding sidebar item
        const targetSidebarItem = Array.from(sidebarItems).find(item => {
            const onclick = item.getAttribute('onclick');
            return onclick && onclick.includes(`'${pageName}'`);
        });
        if (targetSidebarItem) {
            targetSidebarItem.classList.add('active');
        }

        // Refresh data based on page
        if (pageName === 'results' && typeof loadResults === 'function') loadResults();
        if (pageName === 'users' && typeof loadUsers === 'function') loadUsers();
        if (pageName === 'complaints' && typeof loadComplaints === 'function') loadComplaints();
    },

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.toggle('collapsed');
        }
    },

    showLogoutModal() {
        if (typeof UI !== 'undefined' && UI.confirm) {
            UI.confirm(
                'Tizimdan chiqish',
                'Tizimdan chiqishni xohlaysizmi?',
                () => this.confirmLogout(),
                null,
                { confirmStyle: 'danger' }
            );
        } else {
            const confirmed = confirm('Tizimdan chiqishni xohlaysizmi?');
            if (confirmed) {
                this.confirmLogout();
            }
        }
    },

    closeLogoutModal() {
        // Modal is auto-closed by UI system
    },

    // ═══════════════════════════════════════════════════════════════════════
    // 3. THEME ENGINE
    // ═══════════════════════════════════════════════════════════════════════

    initThemeEngine() {
        console.log('[Theme] Initializing theme engine...');
    },

    toggleTheme() {
        const newTheme = this.state.currentTheme === 'light' ? 'dark' : 'light';
        this.changeTheme(newTheme);
    },

    changeTheme(theme) {
        this.state.currentTheme = theme;
        this.applyTheme(theme);
        localStorage.setItem(this.config.storageKeys.theme, theme);
    },

    applyTheme(theme) {
        document.body.classList.remove('light-mode', 'dark-mode');
        document.body.classList.add(theme + '-mode');

        // Update logo
        const brandLogo = document.getElementById('brandLogo');
        if (brandLogo) {
            brandLogo.src = theme === 'dark' ? 'Piimadark.svg' : 'Piimalight.png';
        }

        // Update dark mode icon
        const darkModeIcon = document.getElementById('darkModeIcon');
        if (darkModeIcon) {
            if (theme === 'dark') {
                // Moon icon
                darkModeIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />';
            } else {
                // Sun icon
                darkModeIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />';
            }
        }
    },

    // ═══════════════════════════════════════════════════════════════════════
    // 4. LOCALIZATION SYSTEM
    // ═══════════════════════════════════════════════════════════════════════

    initLocalization() {
        console.log('[i18n] Initializing localization...');
    },

    changeLanguage(lang) {
        this.state.currentLanguage = lang;
        this.applyLanguage(lang);
        localStorage.setItem(this.config.storageKeys.language, lang);

        // Update active language button
        const langButtons = document.querySelectorAll('.lang-btn');
        langButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-lang') === lang) {
                btn.classList.add('active');
            }
        });
    },

    applyLanguage(lang) {
        // Apply translations using translations.js system
        if (typeof updateTranslations === 'function') {
            updateTranslations();
        }
    },

    // ═══════════════════════════════════════════════════════════════════════
    // 5. EVENT LISTENERS
    // ═══════════════════════════════════════════════════════════════════════

    initEventListeners() {
        console.log('[Events] Setting up event listeners...');

        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (typeof UI !== 'undefined' && UI.closeAllDropdowns) {
                if (!e.target.closest('.ui-dropdown') && !e.target.closest('.icon-btn')) {
                    UI.closeAllDropdowns();
                }
            }
        });
    }
};

// ═══════════════════════════════════════════════════════════════════════
// LOGOUT FUNCTION
// ═══════════════════════════════════════════════════════════════════════

DashboardApp.confirmLogout = function () {
    console.log('[Auth] Logging out...');

    // Clear all session data - consistent with auth.js
    localStorage.removeItem('currentUser');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminLoginTime');
    localStorage.removeItem(this.config.storageKeys.auth);
    localStorage.removeItem(this.config.storageKeys.authTime);
    localStorage.removeItem('lastLoginTime');

    // Redirect to login
    window.location.href = 'admin.html';
};

// ═══════════════════════════════════════════════════════════════════════
// 6. GLOBAL FUNCTION EXPORTS (for backwards compatibility)
// ═══════════════════════════════════════════════════════════════════════

// Export functions to global scope for onclick handlers
window.showPage = (pageName, event) => {
    if (event) event.preventDefault();
    DashboardApp.navigateToPage(pageName);
};

window.changeLanguage = (lang, event) => {
    if (event) event.preventDefault();
    DashboardApp.changeLanguage(lang);
};

window.toggleDarkMode = () => {
    DashboardApp.toggleTheme();
};

window.toggleSidebar = () => {
    DashboardApp.toggleSidebar();
};

window.showLogoutModal = () => {
    DashboardApp.showLogoutModal();
};

window.closeLogoutModal = () => {
    DashboardApp.closeLogoutModal();
};

window.confirmLogout = () => {
    DashboardApp.confirmLogout();
};

// Note: toggleEditProfile and changePassword are defined later in the file (lines 415-438)

DashboardApp.toggleEditMode = function () {
    const profilePage = document.getElementById('profilePage');
    if (!profilePage) return;

    const values = profilePage.querySelectorAll('.value');
    const isEditing = profilePage.classList.toggle('editing-mode');
    const editBtn = profilePage.querySelector('.btn-edit-profile');

    if (isEditing) {
        values.forEach(el => {
            const currentVal = el.textContent;
            const id = el.id;
            if (id && id.startsWith('det')) {
                el.innerHTML = `<input type="text" class="edit-input" value="${currentVal}" style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 4px;">`;
            }
        });
        if (editBtn) editBtn.innerHTML = `<span>${t('save')}</span>`;
    } else {
        values.forEach(el => {
            const input = el.querySelector('input');
            if (input) {
                const newVal = input.value;
                el.textContent = newVal;
                // Update state and localStorage
                this.updateAdminField(el.id.replace('det', '').toLowerCase(), newVal);
            }
        });
        if (editBtn) editBtn.innerHTML = `<span>${t('edit_profile')}</span>`;
        this.renderAdminProfile(); // Refresh sidebar/header info
    }
};

DashboardApp.updateAdminField = function (field, value) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const map = {
        'ism': 'name',
        'familiya': 'family',
        'ota': 'fatherName',
        'email': 'email',
        'tel': 'phone',
        'tugilgan': 'birthday',
        'viloyat': 'region',
        'tuman': 'district',
        'davlat': 'country'
    };
    const key = map[field] || field;
    currentUser[key] = value;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    // Sync with DB
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const idx = users.findIndex(u => u.id === currentUser.id);
    if (idx !== -1) {
        users[idx][key] = value;
        localStorage.setItem('users', JSON.stringify(users));
    }
};

// Render admin profile information
DashboardApp.renderAdminProfile = function () {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    // Priority fallbacks for 'admin' user to ensure consistency
    const isAdmin = currentUser.username === 'admin' || currentUser.role === 'admin';

    // Update profile page fields
    const fields = {
        'detIsm': currentUser.firstName || currentUser.name || (isAdmin ? 'Saodat' : '-'),
        'detFamiliya': currentUser.lastName || currentUser.family || (isAdmin ? 'Muminova' : '-'),
        'detOta': currentUser.fatherName || (isAdmin ? "Jo'rayevna" : '-'),
        'detEmail': currentUser.email || (isAdmin ? 'admin@itma.uz' : '-'),
        'detTel': currentUser.phone || (isAdmin ? '+998935890977' : '-'),
        'detTugilgan': currentUser.birthday || '-',
        'detPinfl': currentUser.pinfl || '-',
        'detDavlat': currentUser.country || "O'zbekiston",
        'detViloyat': currentUser.viloyat || currentUser.region || (isAdmin ? 'Surxondaryo' : '-'),
        'detTuman': currentUser.tuman || currentUser.district || (isAdmin ? 'Bandixon tumani' : '-'),
        'detManzil': currentUser.address || '-',
        'profFullName': `${currentUser.firstName || currentUser.name || (isAdmin ? 'Saodat' : '')} ${currentUser.lastName || currentUser.family || (isAdmin ? 'Muminova' : '')} ${currentUser.fatherName || (isAdmin ? "Jo'rayevna" : '')}`.trim() || (isAdmin ? 'ADMIN SYSTEM' : '-'),
        'profRoleBadge': currentUser.roleTitle || (isAdmin ? 'Maktab Psixologi' : 'Boshqaruvchi'),
        'profUsername': currentUser.username || (isAdmin ? 'admin' : '-'),
        'profInstitution': currentUser.school || (isAdmin ? 'ITMA Markazi' : '-')
    };

    Object.keys(fields).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = fields[id];
        }
    });

    // Update sidebar/header admin name if exists
    const adminNameEl = document.querySelector('.admin-name');
    if (adminNameEl) {
        const fullName = `${currentUser.firstName || currentUser.name || 'Admin'} ${currentUser.lastName || currentUser.family || ''}`;
        adminNameEl.textContent = fullName.trim();
    }

    // Update role display
    const roleEl = document.querySelector('.admin-role');
    if (roleEl) {
        roleEl.textContent = currentUser.roleTitle || t('management');
    }
};

// ═══════════════════════════════════════════════════════════════════════
// 7. AUTO-INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    DashboardApp.init();
    // Load admin profile data
    setTimeout(() => DashboardApp.renderAdminProfile(), 100);
});


// ═══════════════════════════════════════════════════════════════════════
// 8. DROPDOWN HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════

// Mark all notifications as read
window.markAllNotificationsRead = () => {
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        badge.textContent = '0';
        badge.style.display = 'none';
    }

    // Close dropdown
    UI.closeAllDropdowns();

    // Show toast
    UI.toast('All notifications marked as read', 'success');
};

// Compose new message
window.composeMessage = () => {
    UI.prompt(
        'New Message',
        'Enter recipient username:',
        '',
        (recipient) => {
            if (recipient) {
                UI.prompt(
                    'Message to ' + recipient,
                    'Enter your message:',
                    '',
                    (message) => {
                        if (message) {
                            UI.toast(`Message sent to ${recipient}`, 'success');
                            // Here you would actually send the message via API
                        }
                    }
                );
            }
        }
    );
};

// Export for external use
window.DashboardApp = DashboardApp;

// --- Uzbekistan Regional Data ---
const UZ_DATA = {
    "Toshkent shahri": ["Olmazor", "Bektemir", "Mirobod", "Mirzo Ulug'bek", "Sergeli", "Uchtepa", "Chilonzor", "Shayxontohur", "Yunusobod", "Yakkasaroy", "Yashnobod"],
    "Toshkent viloyati": ["Angren", "Olmaliq", "Chirchiq", "Bekobod", "Oqqo'rg'on", "Ohangaron", "Bo'stonliq", "Bo'ka", "Zangiota", "Qibray", "Parkent", "Piskent", "Chinoz", "Yuqori Chirchiq", "Yangiyo'l"],
    "Andijon": ["Andijon shahri", "Asaka", "Baliqchi", "Bo'ston", "Buloqboshi", "Izboskan", "Jalaquduq", "Kurgontepa", "Marhamat", "Oltinko'l", "Paxtaobod", "Ulug'nor", "Xo'jaobod", "Shahrixon"],
    "Farg'ona": ["Farg'ona shahri", "Marg'ilon", "Qo'qon", "Quva", "Beshariq", "Bog'dod", "Buvayda", "Dang'ara", "Yozyovon", "Oltiariq", "Rishton", "So'x", "Toshloq", "O'zbekiston", "Uchko'prik", "Furqat"],
    "Namangan": ["Namangan shahri", "Kosonsoy", "Mingbuloq", "Norin", "Pop", "To'raqo'rg'on", "Uychi", "Uchqo'rg'on", "Chortoq", "Chust", "Yangiqo'rg'on"],
    "Sirdaryo": ["Guliston shahri", "Boyovut", "Oqoltin", "Sayhunobod", "Sardoba", "Sirdaryo tumani", "Xovos", "Shirin shahri", "Yangiyer"],
    "Jizzax": ["Jizzax shahri", "Arnasoy", "Baxmal", "Do'stlik", "Forish", "G'allaorol", "Sharof Rashidov", "Mirzacho'l", "Paxtakor", "Yangiobod", "Zomin", "Zafarobod", "Zarbdor"],
    "Samarqand": ["Samarqand shahri", "Oqdaryo", "Bulung'ur", "Ishtixon", "Jomboy", "Kattaqo'rg'on", "Narpay", "Nurobod", "Oqdaryo", "Paxtachi", "Payariq", "Pastdarg'om", "Toyloq", "Urgut", "Samarqand tumani"],
    "Buxoro": ["Buxoro shahri", "G'ijduvon", "Jondor", "Kogon", "Olot", "Peshku", "Qorako'l", "Qorovulbozor", "Romitan", "Shofirkon", "Vobkent"],
    "Navoiy": ["Navoiy shahri", "Konimex", "Karmana", "Qiziltepa", "Navbahor", "Nurota", "Tomdi", "Uchkuduk", "Xatirchi"],
    "Qashqadaryo": ["Qarshi shahri", "Dehqonobod", "Kasbi", "Kitob", "Koson", "Mirishkor", "Muborak", "Nishon", "Qamashi", "Shahrisabz", "Chiroqchi", "Yakkabog'"],
    "Surxondaryo": ["Termiz shahri", "Angor", "Boysun", "Denov", "Jarqo'rg'on", "Muzrabot", "Oltinsoy", "Boysun", "Qiziriq", "Qumqo'rg'on", "Sariosiyo", "Sherobod", "Sho'rchi", "Termiz tumani", "Uzun"],
    "Xorazm": ["Urganch shahri", "Bog'ot", "Gurlan", "Xiva", "Xonqa", "Hazorasp", "Shovot", "Yangiariq", "Yangibozor", "Qo'shko'pir"],
    "Qoraqalpog'iston": ["Nukus shahri", "Amudaryo", "Beruniy", "Ellikqal'a", "Kegeyli", "Mo'ynoq", "Nukus tumani", "Qonliko'l", "Qorao'zak", "Qo'ng'irot", "Shumanay", "Taxtako'pir", "To'rtko'l", "Xo'jayli", "Chimboy"]
};

// Global Exports for Settings Page
window.saveSettings = () => DashboardApp.saveSettings();
window.resetSettings = () => DashboardApp.resetSettings();

window.toggleEditProfile = () => {
    DashboardApp.toggleEditMode();
};

window.changePassword = () => {
    UI.prompt('Parolni o\'zgartirish', 'Yangi parolni kiriting:', '', (newPass) => {
        if (newPass && newPass.length >= 6) {
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            currentUser.password = newPass;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));

            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const idx = users.findIndex(u => u.id === currentUser.id);
            if (idx !== -1) {
                users[idx].password = newPass;
                localStorage.setItem('users', JSON.stringify(users));
            }

            UI.toast('Parol muvaffaqiyatli o\'zgartirildi', 'success');
        } else if (newPass) {
            UI.toast('Parol kamida 6 belgidan iborat bo\'lishi kerak', 'error');
        }
    });
};

window.verifyPINFL = () => {
    const pinflInput = document.querySelector('.edit-input[data-field="pinfl"]');
    if (!pinflInput) return;

    const pinfl = pinflInput.value;
    if (pinfl.length === 14 && /^\d+$/.test(pinfl)) {
        UI.toast('PINFL muvaffaqiyatli tasdiqlandi!', 'success');
        pinflInput.style.borderColor = '#10b981';
        pinflInput.disabled = true;
        // Keep in state
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        currentUser.pinflVerified = true;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
        UI.toast('Xato: PINFL 14 ta raqamdan iborat bo\'lishi kerak', 'error');
        pinflInput.style.borderColor = '#ef4444';
    }
};

DashboardApp.toggleEditMode = function () {
    const profilePage = document.getElementById('profilePage');
    if (!profilePage) return;

    const values = profilePage.querySelectorAll('.value');
    const isEditing = profilePage.classList.toggle('editing-mode');
    const editBtn = profilePage.querySelector('.btn-edit-profile');

    if (isEditing) {
        values.forEach(el => {
            const currentVal = el.textContent.trim() === '-' ? '' : el.textContent.trim();
            const id = el.id;
            if (id && id.startsWith('det')) {
                const field = id.replace('det', '').toLowerCase();

                if (field === 'tugilgan') {
                    el.innerHTML = `<input type="date" class="edit-input" data-field="${field}" value="${currentVal}" style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 4px;">`;
                } else if (field === 'viloyat') {
                    let options = Object.keys(UZ_DATA).map(v => `<option value="${v}" ${v === currentVal ? 'selected' : ''}>${v}</option>`).join('');
                    el.innerHTML = `<select class="edit-input" data-field="${field}" style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 4px;" onchange="DashboardApp.updateDistricts(this.value)">
                        <option value="">Tanlang...</option>
                        ${options}
                    </select>`;
                } else if (field === 'tuman') {
                    el.innerHTML = `<select class="edit-input" data-field="${field}" id="districtSelect" style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 4px;">
                        <option value="${currentVal}">${currentVal || 'Avval viloyatni tanlang'}</option>
                    </select>`;
                } else if (field === 'pinfl') {
                    el.innerHTML = `
                        <div style="display: flex; gap: 8px;">
                            <input type="text" class="edit-input" data-field="${field}" value="${currentVal}" maxlength="14" style="flex: 1; padding: 4px; border: 1px solid #ddd; border-radius: 4px;">
                            <button onclick="verifyPINFL()" style="padding: 4px 8px; background: #3b82f6; color: white; border: none; border-radius: 4px; font-size: 12px; cursor: pointer;">Tasdiqlash</button>
                        </div>`;
                } else if (field === 'davlat') {
                    el.innerHTML = `<select class="edit-input" data-field="${field}" style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 4px;">
                        <option value="O'zbekiston" selected>O'zbekiston</option>
                        <option value="Qozog'iston">Qozog'iston</option>
                        <option value="Rossiya">Rossiya</option>
                    </select>`;
                } else {
                    el.innerHTML = `<input type="text" class="edit-input" data-field="${field}" value="${currentVal}" style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 4px;">`;
                }
            }
        });
        if (editBtn) editBtn.innerHTML = `<span>${t('save')}</span>`;
    } else {
        values.forEach(el => {
            const input = el.querySelector('.edit-input');
            if (input) {
                const newVal = input.value;
                el.textContent = newVal || '-';
                this.updateAdminField(el.id.replace('det', '').toLowerCase(), newVal);
            }
        });
        if (editBtn) editBtn.innerHTML = `<span>${t('edit_profile')}</span>`;
        this.renderAdminProfile();
    }
};

DashboardApp.updateDistricts = function (region) {
    const districtSelect = document.getElementById('districtSelect');
    if (!districtSelect || !UZ_DATA[region]) return;

    districtSelect.innerHTML = UZ_DATA[region].map(d => `<option value="${d}">${d}</option>`).join('');
};

// ═══════════════════════════════════════════════════════════════════════
// TEST RESULTS MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════

let allResults = [];
let filteredResults = [];

// Load and display test results
window.loadTestResults = function () {
    console.log('[Results] Loading test results...');

    // Get all test results from localStorage
    allResults = JSON.parse(localStorage.getItem('testResults')) || [];
    filteredResults = [...allResults];

    // Calculate and display statistics
    updateResultsStatistics();

    // Display results table
    displayResults();
};

// Update statistics cards
function updateResultsStatistics() {
    const totalTests = allResults.length;
    document.getElementById('totalTests').textContent = totalTests;

    // Calculate average score
    let totalScore = 0;
    let scoreCount = 0;
    allResults.forEach(result => {
        if (result.score !== undefined) {
            totalScore += result.score;
            scoreCount++;
        }
    });
    const avgScore = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;
    document.getElementById('avgScore').textContent = avgScore + '%';

    // Count today's tests
    const today = new Date().toDateString();
    const todayTests = allResults.filter(result => {
        const resultDate = new Date(result.date).toDateString();
        return resultDate === today;
    }).length;
    document.getElementById('todayTests').textContent = todayTests;

    // Count unique users
    const uniqueUserIds = new Set(allResults.map(r => r.userId));
    document.getElementById('uniqueUsers').textContent = uniqueUserIds.size;
}

// Display results in table
function displayResults() {
    const tbody = document.getElementById('resultsTableBody');

    if (filteredResults.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 40px; text-align: center; color: #9ca3af;">
                    ${t('loading')}
                </td>
            </tr>
        `;
        return;
    }

    // Get all users for name lookup
    const users = JSON.parse(localStorage.getItem('users')) || [];

    tbody.innerHTML = filteredResults.map(result => {
        // Find user
        const user = users.find(u => u.id === result.userId);
        const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username : 'Noma\'lum';

        // Format date
        const date = new Date(result.date);
        const formattedDate = date.toLocaleDateString('uz-UZ', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Get test type label
        const testTypeLabels = {
            'personality': t('personality_type'),
            'iq': 'IQ',
            'eq': 'EQ',
            'career': t('game_num_mem_name') === 'Number Memory' ? 'Career' : 'Kasbga yo\'naltirish', // Simplified or use separate key
            'stress': 'Stress',
            'regular': t('all_tests')
        };
        const testTypeLabel = testTypeLabels[result.testType] || t('all_tests');

        // Format result
        let resultText = '';
        if (result.score !== undefined) {
            resultText = `${result.score}%`;
        } else if (result.mbtiType) {
            resultText = result.mbtiType;
        } else if (result.careerCategory) {
            resultText = result.careerCategory;
        } else {
            resultText = t('completed_tests');
        }

        // Result color based on score
        let resultColor = '#6b7280';
        if (result.score !== undefined) {
            if (result.score >= 80) resultColor = '#10b981';
            else if (result.score >= 60) resultColor = '#f59e0b';
            else resultColor = '#ef4444';
        }

        return `
            <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 16px; color: #111827; font-weight: 500;">${userName}</td>
                <td style="padding: 16px; color: #6b7280;">${result.testTitle || 'Test'}</td>
                <td style="padding: 16px;">
                    <span style="background: #f3f4f6; padding: 4px 12px; border-radius: 12px; font-size: 13px; color: #374151;">
                        ${testTypeLabel}
                    </span>
                </td>
                <td style="padding: 16px;">
                    <span style="color: ${resultColor}; font-weight: 600;">
                        ${resultText}
                    </span>
                </td>
                <td style="padding: 16px; color: #6b7280; font-size: 14px;">${formattedDate}</td>
                <td style="padding: 16px;">
                    <button onclick="viewResultDetail('${result.id}')" style="padding: 6px 12px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px;">
                        ${t('view_details')}
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// Filter results based on selected filters
window.filterResults = function () {
    const testTypeFilter = document.getElementById('testTypeFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    const searchFilter = document.getElementById('searchFilter').value.toLowerCase();

    filteredResults = allResults.filter(result => {
        // Filter by test type
        if (testTypeFilter && result.testType !== testTypeFilter) {
            return false;
        }

        // Filter by date
        if (dateFilter) {
            const resultDate = new Date(result.date);
            const now = new Date();

            if (dateFilter === 'today') {
                if (resultDate.toDateString() !== now.toDateString()) return false;
            } else if (dateFilter === 'week') {
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                if (resultDate < weekAgo) return false;
            } else if (dateFilter === 'month') {
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                if (resultDate < monthAgo) return false;
            }
        }

        // Filter by search
        if (searchFilter) {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.id === result.userId);
            const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username : '';
            if (!userName.toLowerCase().includes(searchFilter)) {
                return false;
            }
        }

        return true;
    });

    displayResults();
};

// View detailed result
window.viewResultDetail = function (resultId) {
    const result = allResults.find(r => r.id === resultId);
    if (result) {
        alert(`Natija tafsilotlari:\n\nTest: ${result.testTitle}\nNatija: ${result.score || result.mbtiType || 'Bajarildi'}\nSana: ${new Date(result.date).toLocaleString('uz-UZ')}`);
    }
};

// Hook into page navigation to load results when results page is shown
const originalNavigateToPage = DashboardApp.navigateToPage;
DashboardApp.navigateToPage = function (pageName) {
    originalNavigateToPage.call(this, pageName);

    // Load results when results page is shown
    if (pageName === 'results') {
        setTimeout(() => loadTestResults(), 100);
    }
};
