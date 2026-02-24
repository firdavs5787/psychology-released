/**
 * AETHER ADMIN COCKPIT
 * --------------------
 * Function: Real-Time Command Center
 * Integration: Socket.io + Chart.js
 */

const socket = io(); // Auto-connects to same origin

// Global State
let dashboardChart = null;
let realtimeStats = {
    activeUsers: 0,
    totalUsers: 0,
    totalTests: 0,
    complaints: 0
};

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    initializeAdminPanel();
    setupRealTimeListeners();
});

// --- Auth & Init ---

function checkAdminAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    // Simplified check for development/access restoration
    if (currentUser.role !== 'admin') {
        console.warn('[AUTH] Admin access denied - redirecting to login');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('adminToken');
        window.location.href = 'admin.html';
    }
}

async function initializeAdminPanel() {
    console.log('[AETHER] Admin Cockpit Initializing...');

    setupThemeToggle();
    setupSidebar();

    // Initial Data Load
    await Promise.all([
        refreshDashboard(),
        loadNews(),
        loadUsers(),
        loadComplaints(),
        loadTests(),
        loadClasses(),
        loadResults()
    ]);

    // Ensure profile is rendered
    if (window.DashboardApp && window.DashboardApp.renderAdminProfile) {
        window.DashboardApp.renderAdminProfile();
    }
}

// --- Real-Time Engine ---

function setupRealTimeListeners() {
    socket.emit('admin:subscribe');

    // 1. Live Stats
    socket.on('stats:update', (data) => {
        realtimeStats.activeUsers = data.activeUsers;
        updateLiveBadge();
    });

    // 2. Notifications
    socket.on('notification', (data) => {
        showNotification(data.message, 'info');
        // Refresh relevant data
        if (data.type === 'user') loadUsers();
        if (data.type === 'result') loadResults();
    });

    // 3. Urgent Alerts
    socket.on('urgent:complaint', (complaint) => {
        playAlertSound();
        showNotification(`Yangi Shikoyat: ${complaint.user}`, 'error');
        loadComplaints();
    });

    // 4. Content Sync
    socket.on('data:users', (users) => {
        renderUsersTable(users);
        updateDashboardCounters(users.length);
    });
}

function updateLiveBadge() {
    const badge = document.getElementById('activeUsersBadge');
    if (badge) {
        badge.innerText = `${realtimeStats.activeUsers} Online`;
        badge.className = realtimeStats.activeUsers > 0 ? 'badge green blink' : 'badge gray';
    }
}

function playAlertSound() {
    // Subtle beep
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 800; // Hz
    gain.gain.value = 0.1;
    osc.start();
    setTimeout(() => osc.stop(), 200);
}

// --- UI Logic ---

async function refreshDashboard() {
    try {
        const users = await db.getUsers();
        const tests = await db.getTests();

        // Update Counters
        updateDashboardCounters(users.length, tests.length);

        // Render Charts
        renderDemographicsChart(users);
        renderSubjectsChart();

    } catch (e) {
        console.error('Dashboard Error:', e);
    }
}





function renderDemographicsChart(users) {
    const ctx = document.getElementById('studentsChart');
    if (!ctx) return;

    const male = users.filter(u => !u.gender || u.gender === 'male').length; // Mock gender
    const female = users.length - male;

    if (dashboardChart) dashboardChart.destroy();

    dashboardChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Erkaklar', 'Ayollar'],
            datasets: [{
                data: [male, female],
                backgroundColor: ['#3b82f6', '#ec4899'],
                borderWidth: 0
            }]
        },
        options: {
            cutout: '70%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderSubjectsChart() {
    const ctx = document.getElementById('subjectsChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Matematika', 'Fizika', 'Ingliz tili', 'Ona tili'],
            datasets: [{
                label: 'Score',
                data: [82, 75, 91, 88],
                backgroundColor: '#3b82f6',
                borderRadius: 4
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true, grid: { display: false } },
                x: { grid: { display: false } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

// --- Generic Loaders & Renderers (Restored from previous version) ---

// News
async function loadNews() {
    const grid = document.getElementById('newsGrid');
    if (grid) grid.innerHTML = '<div class="loading">Yuklanmoqda...</div>';

    try {
        const list = await db.getNews();
        renderNewsGrid(list);
    } catch (error) {
        console.error('Error loading news:', error);
        if (grid) grid.innerHTML = '<div class="error">Xatolik yuz berdi.</div>';
    }
}
function renderNewsGrid(newsList) {
    const grid = document.getElementById('newsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (!newsList.length) {
        grid.innerHTML = '<p>Yangiliklar yo\'q</p>';
        return;
    }

    newsList.forEach(n => {
        const card = document.createElement('div');
        card.className = 'news-card';

        const imgDiv = document.createElement('div');
        imgDiv.className = 'news-image';
        imgDiv.innerHTML = '<div style="width:100%;height:100%;background:#eee;"></div>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'news-content';

        const h3 = document.createElement('h3');
        h3.textContent = SecurityUtils.sanitizeHTML(n.title);

        const p = document.createElement('p');
        p.textContent = SecurityUtils.sanitizeHTML(n.content || '');

        const delBtn = document.createElement('button');
        delBtn.textContent = 'O\'chirish';
        delBtn.style.color = 'red';
        delBtn.onclick = () => {
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            deleteNews(n.id, currentUser.token);
        };

        contentDiv.appendChild(h3);
        contentDiv.appendChild(p);
        contentDiv.appendChild(delBtn);

        card.appendChild(imgDiv);
        card.appendChild(contentDiv);
        grid.appendChild(card);
    });
}
window.deleteNews = async (id, token) => {
    UI.confirm('O\'chirish', 'Ushbu yangilikni o\'chirishga ishonchingiz komilmi?', async () => {
        await db.deleteNews(id, token);
        loadNews();
        showNotification('Yangilik o\'chirildi', 'success');
    }, null, { confirmStyle: 'danger' });
};
// Complaints
async function loadComplaints() {
    const grid = document.getElementById('complaintsGrid');
    if (grid) grid.innerHTML = '<div class="loading">Yuklanmoqda...</div>';

    try {
        const list = await db.getComplaints();
        grid.innerHTML = '';
        if (!list.length) {
            grid.innerHTML = '<p>Shikoyatlar yo\'q</p>';
            return;
        }

        list.forEach(c => {
            const card = document.createElement('div');
            card.className = 'complaint-card';

            const h4 = document.createElement('h4');
            h4.textContent = SecurityUtils.sanitizeHTML(c.user) + ' ';
            const small = document.createElement('small');
            small.textContent = SecurityUtils.sanitizeHTML(c.type);
            h4.appendChild(small);

            const p = document.createElement('p');
            p.textContent = SecurityUtils.sanitizeHTML(c.text);

            const btn = document.createElement('button');
            btn.textContent = 'Resolve';
            btn.onclick = () => window.deleteComplaint(c.id);

            card.appendChild(h4);
            card.appendChild(p);
            card.appendChild(btn);
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading complaints:', error);
        if (grid) grid.innerHTML = '<div class="error">Xatolik yuz berdi.</div>';
    }
}
window.deleteComplaint = async (id) => {
    UI.confirm('Homiylikni bekor qilish', 'Ushbu shikoyatni obar olingan (Resolved) deb belgilamoqchimisiz?', async () => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        await db.deleteComplaint(id, currentUser.token);
        loadComplaints();
        showNotification('Shikoyat ko\'rib chiqildi', 'success');
    }, null, { confirmStyle: 'primary' });
};

// Tests
async function loadTests() {
    const list = document.getElementById('questionsList');
    if (list) list.innerHTML = '<div class="loading">Yuklanmoqda...</div>';

    try {
        const tests = await db.getTests();
        if (!list) return;
        list.innerHTML = tests.map(t => `
            <div class="question-card" style="cursor: pointer;" onclick="openQuestionEditor('${t.id}')">
                <div class="question-header">
                    <strong id="testTitle_${t.id}"></strong>
                    <span class="badge ${t.status === 'active' ? 'success' : 'warning'}">${t.status}</span>
                </div>
                <p id="testDesc_${t.id}"></p>
                <div class="meta-info" style="margin-top: 10px; font-size: 0.85rem; color: #666;">
                    <span id="testCount_${t.id}"></span>
                    <span style="margin-left: 10px;">✨ Psixologik test</span>
                </div>
                <div class="actions" style="margin-top: 10px; display: flex; justify-content: flex-end; gap: 10px;">
                    <button onclick="event.stopPropagation(); deleteTest('${t.id}')" class="btn-sm btn-danger">O'chirish</button>
                </div>
            </div>
        `).join('');

        // Secure display
        tests.forEach(t => {
            const titleEl = document.getElementById(`testTitle_${t.id}`);
            const descEl = document.getElementById(`testDesc_${t.id}`);
            const countEl = document.getElementById(`testCount_${t.id}`);
            if (titleEl) titleEl.textContent = t.title;
            if (descEl) descEl.textContent = t.description || '';
            if (countEl) countEl.textContent = `📚 ${t.questions ? t.questions.length : 0} ta savol`;
        });
    } catch (error) {
        console.error('Error loading tests:', error);
        if (list) list.innerHTML = '<div class="error">Xatolik yuz berdi.</div>';
    }
}
window.deleteTest = async (id) => {
    UI.confirm('O\'chirish', 'Ushbu testni o\'chirishga ishonchingiz komilmi?', async () => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        await db.deleteTest(id, currentUser.token);
        loadTests();
        showNotification('Test o\'chirildi', 'success');
    }, null, { confirmStyle: 'danger' });
};

// Classes
async function loadClasses() {
    // Placeholder for classes logic if needed
}

// Users
async function loadUsers() {
    const tbody = document.getElementById('usersTableBody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Yuklanmoqda...</td></tr>';

    try {
        const users = await db.getUsers();
        renderUsersTable(users);
    } catch (error) {
        console.error('Error loading users:', error);
        if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:red">Xatolik yuz berdi.</td></tr>';
    }
}
function renderUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    users.forEach((u, i) => {
        const tr = document.createElement('tr');

        const tdIndex = document.createElement('td');
        tdIndex.textContent = i + 1;

        const tdName = document.createElement('td');
        tdName.textContent = `${u.name} ${u.family || ''}`;

        const tdClass = document.createElement('td');
        tdClass.textContent = u.class || '-';

        const tdEmail = document.createElement('td');
        tdEmail.textContent = u.email;

        const tdDate = document.createElement('td');
        tdDate.textContent = new Date(u.registeredAt).toLocaleDateString();

        const tdActions = document.createElement('td');
        const delBtn = document.createElement('button');
        delBtn.textContent = '🗑️';
        delBtn.onclick = () => deleteUser(u.id);
        tdActions.appendChild(delBtn);

        tr.appendChild(tdIndex);
        tr.appendChild(tdName);
        tr.appendChild(tdClass);
        tr.appendChild(tdEmail);
        tr.appendChild(tdDate);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}
window.deleteUser = async (id) => {
    UI.confirm('O\'chirish', 'Ushbu foydalanuvchini o\'chirishga ishonchingiz komilmi?', async () => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        await db.deleteUser(id, currentUser.token);
        loadUsers();
        showNotification('Foydalanuvchi o\'chirildi', 'success');
    }, null, { confirmStyle: 'danger' });
};

window.addUser = () => {
    UI.prompt('Yangi foydalanuvchi', 'Foydalanuvchi ismini kiriting:', '', (name) => {
        if (!name) return;
        UI.prompt('Yangi foydalanuvchi', 'Foydalanuvchi familiyasini kiriting:', '', (family) => {
            UI.prompt('Yangi foydalanuvchi', 'Email kiriting:', '', (email) => {
                UI.prompt('Yangi foydalanuvchi', 'Parol kiriting:', '123456', async (password) => {
                    try {
                        await db.addUser({
                            name,
                            family,
                            email,
                            password,
                            role: 'user',
                            class: 'Noma\'lum'
                        });
                        loadUsers();
                        showNotification('Foydalanuvchi muvaffaqiyatli qo\'shildi', 'success');
                    } catch (e) {
                        showNotification(e.message, 'error');
                    }
                });
            });
        });
    });
};

window.addNews = () => {
    UI.prompt('Yangi yangilik', 'Sarlavhani kiriting:', '', (title) => {
        if (!title) return;
        UI.prompt('Yangi yangilik', 'Batafsil ma\'lumotni kiriting:', '', async (content) => {
            if (!content) return;
            try {
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                await db.addNews({ title, content }, currentUser.token);
                loadNews();
                showNotification('Yangilik qo\'shildi', 'success');
            } catch (e) {
                showNotification(e.message, 'error');
            }
        });
    });
};

window.addTest = () => {
    UI.prompt('Yangi test', 'Test sarlavhasini kiriting:', '', (title) => {
        if (!title) return;
        UI.prompt('Yangi test', 'Tavsifni kiriting:', '', async (description) => {
            if (!description) return;
            try {
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                await db.addTest({ title, description, questions: [] }, currentUser.token);
                loadTests();
                showNotification('Test muvaffaqiyatli qo\'shildi', 'success');
            } catch (e) {
                showNotification(e.message, 'error');
            }
        });
    });
};

// =============================================
// RESULTS LOADING
// =============================================

async function loadResults() {
    const tbody = document.getElementById('resultsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="6" style="padding:40px; text-align:center; color:#9ca3af;">Yuklanmoqda...</td></tr>';

    try {
        const results = JSON.parse(localStorage.getItem('testResults') || '[]');
        const users = JSON.parse(localStorage.getItem('users') || '[]');

        // Update stats
        const totalTestsEl = document.getElementById('totalTests');
        const avgScoreEl = document.getElementById('avgScore');
        const todayTestsEl = document.getElementById('todayTests');
        const uniqueUsersEl = document.getElementById('uniqueUsers');

        if (totalTestsEl) totalTestsEl.textContent = results.length;

        if (avgScoreEl) {
            const scores = results.filter(r => r.score !== undefined).map(r => r.score);
            const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
            avgScoreEl.textContent = avg + '%';
        }

        if (todayTestsEl) {
            const today = new Date().toDateString();
            const todayCount = results.filter(r => new Date(r.date).toDateString() === today).length;
            todayTestsEl.textContent = todayCount;
        }

        if (uniqueUsersEl) {
            const uniqueIds = new Set(results.map(r => r.userId));
            uniqueUsersEl.textContent = uniqueIds.size;
        }

        if (results.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="padding:40px; text-align:center; color:#9ca3af;">Hali natijalar yo\'q</td></tr>';
            return;
        }

        // Sort newest first
        const sorted = [...results].sort((a, b) => new Date(b.date) - new Date(a.date));

        tbody.innerHTML = sorted.map((r, idx) => {
            // Find user name
            const user = users.find(u => u.id === r.userId);
            const userName = user ? `${user.name || ''} ${user.family || ''}`.trim() : (r.userId === 'guest' ? 'Mehmon' : r.userId);
            const score = r.score !== undefined ? r.score + '%' : (r.personalityCode || '-');
            const scoreColor = r.score >= 85 ? '#10b981' : r.score >= 60 ? '#f59e0b' : '#ef4444';
            const date = r.date ? new Date(r.date).toLocaleString('uz-UZ') : '-';
            const testType = r.testType || 'regular';

            return `<tr style="border-bottom:1px solid #f3f4f6; transition:background 0.2s;" onmouseover="this.style.background='#f9fafb'" onmouseout="this.style.background=''">
                <td style="padding:16px; font-weight:600; color:#111827;">${SecurityUtils.sanitizeHTML(userName)}</td>
                <td style="padding:16px; color:#374151;">${SecurityUtils.sanitizeHTML(r.testTitle || 'Noma\'lum')}</td>
                <td style="padding:16px;"><span style="background:#e0e7ff; color:#4338ca; padding:4px 10px; border-radius:20px; font-size:12px; font-weight:600;">${SecurityUtils.sanitizeHTML(testType)}</span></td>
                <td style="padding:16px; font-weight:700; color:${scoreColor};">${SecurityUtils.sanitizeHTML(String(score))}</td>
                <td style="padding:16px; color:#6b7280; font-size:13px;">${date}</td>
                <td style="padding:16px;">
                    <button onclick="deleteResult('${r.id}')" style="background:#fee2e2; color:#ef4444; border:none; padding:6px 14px; border-radius:6px; cursor:pointer; font-weight:600; font-size:13px;">O'chirish</button>
                </td>
            </tr>`;
        }).join('');

    } catch (error) {
        console.error('Error loading results:', error);
        if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="padding:40px; text-align:center; color:red;">Xatolik yuz berdi.</td></tr>';
    }
}

window.deleteResult = (id) => {
    UI.confirm('O\'chirish', 'Bu natijani o\'chirmoqchimisiz?', () => {
        const results = JSON.parse(localStorage.getItem('testResults') || '[]');
        const updated = results.filter(r => r.id !== id);
        localStorage.setItem('testResults', JSON.stringify(updated));
        loadResults();
        showNotification('Natija o\'chirildi', 'success');
    }, null, { confirmStyle: 'danger' });
};

window.filterResults = () => {
    loadResults(); // Re-render (filtering can be enhanced later)
};

// =============================================
// CROSS-TAB REAL-TIME SYNC (localStorage storage event)
// =============================================

window.addEventListener('storage', (event) => {
    // When another tab changes localStorage, update the relevant section
    if (event.key === 'complaints') {
        loadComplaints();
        showNotification('Yangi shikoyat keldi!', 'error');
    }
    if (event.key === 'users') {
        loadUsers();
        showNotification('Yangi foydalanuvchi ro\'yxatdan o\'tdi!', 'info');
    }
    if (event.key === 'testResults') {
        loadResults();
        showNotification('Yangi test natijasi keldi!', 'success');
    }
});
