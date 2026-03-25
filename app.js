const API_BASE = 'api';
let currentUser = null;
let lovedOnes = [];
let maxLovedOnes = 0;
let currentLovedOneId = null;

// DOM Elements
const appContainer = document.getElementById('view-container');
const bottomNav = document.getElementById('bottom-nav');
const header = document.getElementById('header');
const headerTitle = document.getElementById('header-title');
const loader = document.getElementById('loader');

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `px-4 py-3 rounded-xl shadow-lg text-white font-medium text-sm animate-slide-in pointer-events-auto ${type === 'success' ? 'bg-gray-800' : 'bg-red-500'}`;
    toast.textContent = message;

    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// API Wrapper
async function apiCall(endpoint, method = 'GET', data = null) {
    loader.style.display = 'flex';
    try {
        const options = { method, headers: {} };
        if (data) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }
        const response = await fetch(`${API_BASE}/${endpoint}`, options);
        const result = await response.json();

        if (!response.ok) {
            if (response.status === 401 && !window.location.hash.includes('login') && !window.location.hash.includes('register')) {
                currentUser = null;
                navigate('login');
            }
            throw new Error(result.error || 'Something went wrong');
        }

        return result;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    } finally {
        loader.style.display = 'none';
    }
}

// Initialization and Routing
window.addEventListener('load', async () => {
    try {
        const res = await apiCall('auth.php?action=me');
        if (res.user) {
            currentUser = res.user;
            await loadLovedOnes();
            navigate('dashboard');
        } else {
            navigate('login');
        }
    } catch (e) {
        navigate('login');
    }
});

async function loadLovedOnes() {
    const res = await apiCall('loved_ones.php?action=list');
    lovedOnes = res.loved_ones || [];
    if (lovedOnes.length > 0 && !currentLovedOneId) {
        currentLovedOneId = lovedOnes[0].id;
    }
}

function updateNavActive(page) {
    document.querySelectorAll('.nav-item').forEach(btn => {
        if (btn.dataset.target === page) {
            btn.classList.add('text-brand-600', 'active');
            btn.classList.remove('text-gray-400');
            btn.innerHTML = btn.innerHTML.replace('fa-regular', 'fa-solid');
        } else {
            btn.classList.remove('text-brand-600', 'active');
            btn.classList.add('text-gray-400');
            // Basic icon reset
            if (btn.dataset.target !== 'dashboard' && btn.dataset.target !== 'update' && btn.dataset.target !== 'timeline') {
                btn.innerHTML = btn.innerHTML.replace('fa-solid', 'fa-regular');
            }
        }
    });

    if (['login', 'register'].includes(page)) {
        bottomNav.classList.add('hidden');
        header.classList.add('hidden');
    } else {
        bottomNav.classList.remove('hidden');
        header.classList.remove('hidden');
    }
}

async function navigate(page) {
    updateNavActive(page);
    appContainer.innerHTML = '';

    switch (page) {
        case 'login': renderLogin(); break;
        case 'register': renderRegister(); break;
        case 'dashboard':
            headerTitle.textContent = 'CareNest Dashboard';
            await renderDashboard();
            break;
        case 'update':
            headerTitle.textContent = 'Add Update Log';
            renderAddUpdate();
            break;
        case 'timeline':
            headerTitle.textContent = 'Timeline History';
            await renderTimeline();
            break;
        case 'emergency':
            headerTitle.textContent = 'Emergency Profile';
            await renderEmergency();
            break;
        case 'profile':
            headerTitle.textContent = 'Loved One Profiles';
            await renderProfile();
            break;
    }
}

// Global Event Listeners
document.getElementById('logout-btn').addEventListener('click', async () => {
    await apiCall('auth.php?action=logout', 'POST');
    currentUser = null;
    lovedOnes = [];
    currentLovedOneId = null;
    navigate('login');
});

// ========================
// VIEWS
// ========================

function renderLogin() {
    appContainer.innerHTML = `
        <div class="h-full flex flex-col justify-center items-center px-8 bg-brand-600">
            <div class="w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl animate-slide-in">
                <div class="text-center mb-8">
                    <div class="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                        <i class="fa-solid fa-leaf"></i>
                    </div>
                    <h2 class="text-2xl font-bold text-gray-800">Welcome Back</h2>
                    <p class="text-sm text-gray-500 mt-1">Sign in to coordinate care.</p>
                </div>
                
                <form id="login-form" class="space-y-5">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input type="email" id="login-email" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input type="password" id="login-password" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all">
                    </div>
                    <button type="submit" class="w-full bg-brand-600 text-white font-semibold py-3 rounded-xl hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/30">
                        Sign In
                    </button>
                </form>
                
                <p class="text-center mt-6 text-sm text-gray-600">
                    Don't have an account? <a href="#" onclick="navigate('register')" class="text-brand-600 font-semibold hover:underline">Sign up</a>
                </p>
            </div>
        </div>
    `;

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        try {
            const res = await apiCall('auth.php?action=login', 'POST', { email, password });
            currentUser = res.user;
            await loadLovedOnes();
            navigate('dashboard');
        } catch (e) { }
    });
}

function renderRegister() {
    appContainer.innerHTML = `
        <div class="h-full flex flex-col justify-center items-center px-8 bg-brand-600 py-10 overflow-y-auto no-scrollbar">
            <div class="w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl animate-slide-in my-auto">
                <div class="text-center mb-6">
                    <h2 class="text-2xl font-bold text-gray-800">Create Account</h2>
                    <p class="text-sm text-gray-500 mt-1">Start coordinating care today.</p>
                </div>
                
                <form id="register-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input type="text" id="reg-name" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input type="email" id="reg-email" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input type="password" id="reg-password" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <button type="submit" class="w-full bg-brand-600 text-white font-semibold py-3 rounded-xl hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/30 mt-2">
                        Sign Up
                    </button>
                </form>
                
                <p class="text-center mt-6 text-sm text-gray-600">
                    Already have an account? <a href="#" onclick="navigate('login')" class="text-brand-600 font-semibold hover:underline">Log in</a>
                </p>
            </div>
        </div>
    `;

    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        try {
            await apiCall('auth.php?action=register', 'POST', { name, email, password });
            showToast('Account created successfully!');
            const res = await apiCall('auth.php?action=me');
            currentUser = res.user;
            navigate('profile'); // Let them create their first loved one
        } catch (e) { }
    });
}

// View: Household Dashboard
async function renderDashboard() {
    if (lovedOnes.length === 0) {
        appContainer.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center p-8 text-center animate-slide-in">
                <div class="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center text-brand-500 text-4xl mb-4 shadow-sm">
                    <i class="fa-solid fa-users"></i>
                </div>
                <h3 class="text-xl font-bold text-gray-800 mb-2">Welcome to CareNest</h3>
                <p class="text-gray-500 mb-6 font-medium">Add a loved one to start tracking their wellbeing and coordinate with your family.</p>
                <button onclick="navigate('profile')" class="bg-brand-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-700 shadow-lg shadow-brand-500/30 transition-transform active:scale-95">
                    Add Loved One
                </button>
            </div>
        `;
        return;
    }

    try {
        const res = await apiCall('updates.php?action=latest');
        const latestUpdates = res.latest_updates || [];

        // Generate Tabs
        let tabsHtml = `<div class="flex w-full bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">`;
        lovedOnes.forEach(lo => {
            const isActive = lo.id == currentLovedOneId;
            tabsHtml += `
            <button onclick="setDashboardLovedOne(${lo.id})" class="flex-1 py-4 text-center font-bold text-sm tracking-wide transition-all ${isActive ? 'text-brand-600 border-b-[3px] border-brand-600 bg-brand-50/50' : 'text-gray-500 border-b-[3px] border-transparent hover:bg-gray-50'}">
                ${lo.name}
            </button>`;
        });
        tabsHtml += `</div>`;

        let currentUpdate = latestUpdates.find(u => u.loved_one_id == currentLovedOneId);
        let currLO = lovedOnes.find(l => l.id == currentLovedOneId);

        let statusHtml = '';
        if (currentUpdate) {
            let statusIcon, statusColor, statusBg, statusText;
            if (currentUpdate.wellbeing === 'Good') {
                statusIcon = 'fa-face-smile'; statusColor = 'text-emerald-500'; statusBg = 'bg-emerald-50'; statusText = 'Good';
            } else if (currentUpdate.wellbeing === 'Okay') {
                statusIcon = 'fa-face-meh'; statusColor = 'text-amber-500'; statusBg = 'bg-amber-50'; statusText = 'Okay';
            } else {
                statusIcon = 'fa-face-frown'; statusColor = 'text-red-500'; statusBg = 'bg-red-50'; statusText = 'Concern';
            }

            const timeStr = new Date(currentUpdate.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateStr = new Date(currentUpdate.created_at).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

            statusHtml = `
                <div class="px-5 mt-4 animate-slide-in">
                    <!-- Status Card -->
                    <div class="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col items-center relative overflow-hidden">
                        <div class="absolute top-0 w-full h-2 ${statusBg}"></div>
                        <div class="flex items-center gap-4 w-full mt-2">
                            <div class="w-16 h-16 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center text-gray-400 overflow-hidden shadow-inner">
                                ${currLO.photo ? `<img src="${currLO.photo}" class="w-full h-full object-cover">` : `<i class="fa-regular fa-user text-2xl"></i>`}
                            </div>
                            <div class="flex-1">
                                <h2 class="text-xl font-bold text-gray-800">${currLO.name}</h2>
                                <p class="text-sm text-gray-500">Updated ${dateStr} at ${timeStr}</p>
                            </div>
                        </div>
                        
                        <div class="mt-6 w-full ${statusBg} rounded-2xl p-5 flex items-center justify-between border border-${statusColor.split('-')[1]}-100">
                            <div>
                                <p class="text-sm font-medium ${statusColor} mb-1 uppercase tracking-wide">Status</p>
                                <h3 class="text-2xl font-bold ${statusColor}">${statusText}</h3>
                            </div>
                            <i class="fa-solid ${statusIcon} text-5xl ${statusColor} opacity-80"></i>
                        </div>

                        <!-- Quick Summary -->
                        <div class="w-full mt-5 space-y-3">
                            ${currentUpdate.carer_visit ? `
                                <div class="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                                    <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center"><i class="fa-solid fa-user-nurse"></i></div>
                                    <span class="font-medium text-gray-700">Carer visited</span>
                                </div>` : ''}
                            ${currentUpdate.meal_eaten ? `
                                <div class="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                                    <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center"><i class="fa-solid fa-utensils"></i></div>
                                    <span class="font-medium text-gray-700">Meal eaten</span>
                                </div>` : ''}
                            ${currentUpdate.medication_taken ? `
                                <div class="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                                    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><i class="fa-solid fa-pills"></i></div>
                                    <span class="font-medium text-gray-700">Medication taken</span>
                                </div>` : ''}
                            ${currentUpdate.notes ? `
                                <div class="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 text-gray-600 text-sm italic">
                                    "${currentUpdate.notes}"
                                </div>` : ''}
                        </div>
                    </div>

                    <!-- Quick Action Buttons -->
                    <div class="grid grid-cols-2 gap-3 mt-4">
                        <button onclick="navigate('update')" class="bg-brand-600 text-white py-4 rounded-2xl font-semibold shadow-md shadow-brand-500/20 active:scale-95 transition-transform flex flex-col items-center justify-center gap-1">
                            <i class="fa-solid fa-plus text-xl mb-1"></i> Add Update
                        </button>
                        <button onclick="navigate('emergency')" class="bg-red-500 text-white py-4 rounded-2xl font-semibold shadow-md shadow-red-500/20 active:scale-95 transition-transform flex flex-col items-center justify-center gap-1">
                            <i class="fa-solid fa-kit-medical text-xl mb-1"></i> Emergency
                        </button>
                    </div>
                </div>
            `;
        } else {
            statusHtml = `
                <div class="px-5 mt-8 text-center animate-slide-in">
                    <div class="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <div class="w-16 h-16 bg-brand-50 rounded-full mx-auto flex items-center justify-center mb-4 text-brand-500 text-2xl">
                            <i class="fa-regular fa-clipboard"></i>
                        </div>
                        <h3 class="text-lg font-bold text-gray-800 mb-2">No updates yet</h3>
                        <p class="text-gray-500 mb-6 text-sm">Log the first update for ${currLO.name} today.</p>
                        <button onclick="navigate('update')" class="bg-brand-600 text-white px-6 py-3 rounded-xl font-semibold shadow hover:bg-brand-700">Add First Update</button>
                    </div>
                </div>
            `;
        }

        appContainer.innerHTML = tabsHtml + statusHtml;

    } catch (e) {
        appContainer.innerHTML = `<div class="p-8 text-center text-red-500">Failed to load dashboard.</div>`;
    }
}

window.setDashboardLovedOne = function (id) {
    currentLovedOneId = id;
    renderDashboard();
}

// View: Add Update
function renderAddUpdate() {
    if (lovedOnes.length === 0) {
        showToast('Please add a loved one first in Profile', 'error');
        navigate('profile');
        return;
    }

    let lovedOneRadios = lovedOnes.map(lo => `
        <label class="flex items-center p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors ${lo.id == currentLovedOneId ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500' : 'bg-white'}">
            <input type="radio" name="loved_one_id" value="${lo.id}" ${lo.id == currentLovedOneId ? 'checked' : ''} class="w-5 h-5 text-brand-600 focus:ring-brand-500 border-gray-300">
            <span class="ml-3 font-semibold text-gray-800">${lo.name}</span>
        </label>
    `).join('');

    appContainer.innerHTML = `
        <div class="p-5 animate-slide-in">
            <form id="add-update-form" class="space-y-6">
                
                <!-- Who is this for? -->
                <div>
                    <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Who is this for?</h3>
                    <div class="grid grid-cols-2 gap-3" id="radio-group-lovedone">
                        ${lovedOneRadios}
                    </div>
                </div>

                <!-- Wellbeing -->
                <div>
                    <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Wellbeing</h3>
                    <div class="grid grid-cols-3 gap-3">
                        <label class="flex flex-col items-center justify-center p-4 bg-emerald-50 border border-emerald-200 rounded-xl cursor-pointer hover:bg-emerald-100 transition-colors status-radio">
                            <input type="radio" name="wellbeing" value="Good" required class="hidden">
                            <i class="fa-solid fa-face-smile text-3xl text-emerald-500 mb-2"></i>
                            <span class="font-medium text-emerald-800">Good</span>
                        </label>
                        <label class="flex flex-col items-center justify-center p-4 bg-amber-50 border border-amber-200 rounded-xl cursor-pointer hover:bg-amber-100 transition-colors status-radio">
                            <input type="radio" name="wellbeing" value="Okay" required class="hidden">
                            <i class="fa-solid fa-face-meh text-3xl text-amber-500 mb-2"></i>
                            <span class="font-medium text-amber-800">Okay</span>
                        </label>
                        <label class="flex flex-col items-center justify-center p-4 bg-red-50 border border-red-200 rounded-xl cursor-pointer hover:bg-red-100 transition-colors status-radio">
                            <input type="radio" name="wellbeing" value="Concern" required class="hidden">
                            <i class="fa-solid fa-face-frown text-3xl text-red-500 mb-2"></i>
                            <span class="font-medium text-red-800">Concern</span>
                        </label>
                    </div>
                </div>

                <!-- Activities -->
                <div>
                    <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Checklist</h3>
                    <div class="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm shadow-gray-100/50">
                        <label class="flex items-center justify-between p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600"><i class="fa-solid fa-user-nurse"></i></div>
                                <span class="font-medium text-gray-800">Carer visit completed</span>
                            </div>
                            <input type="checkbox" id="carer_visit" class="custom-checkbox rounded border-gray-300">
                        </label>
                        <label class="flex items-center justify-between p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600"><i class="fa-solid fa-utensils"></i></div>
                                <span class="font-medium text-gray-800">Meal eaten</span>
                            </div>
                            <input type="checkbox" id="meal_eaten" class="custom-checkbox rounded border-gray-300">
                        </label>
                        <label class="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600"><i class="fa-solid fa-pills"></i></div>
                                <span class="font-medium text-gray-800">Medication taken</span>
                            </div>
                            <input type="checkbox" id="medication_taken" class="custom-checkbox rounded border-gray-300">
                        </label>
                    </div>
                </div>

                <!-- Notes -->
                <div>
                     <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Notes (Optional)</h3>
                     <textarea id="notes" rows="3" class="w-full p-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none resize-none shadow-sm" placeholder="Add any details or observations..."></textarea>
                </div>

                <button type="submit" class="w-full bg-brand-600 text-white font-bold text-lg py-4 rounded-2xl hover:bg-brand-700 shadow-xl shadow-brand-500/30 active:scale-95 transition-transform">
                    Submit Update
                </button>
            </form>
        </div>
    `;

    // Radio button UI toggle logic
    document.querySelectorAll('.status-radio').forEach(label => {
        label.addEventListener('click', () => {
            document.querySelectorAll('.status-radio').forEach(r => r.classList.remove('ring-2', 'ring-offset-2', 'ring-brand-500'));
            label.classList.add('ring-2', 'ring-offset-2', 'ring-brand-500');
        });
    });

    document.getElementById('radio-group-lovedone').addEventListener('change', (e) => {
        document.querySelectorAll('#radio-group-lovedone label').forEach(l => {
            l.className = "flex items-center p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors bg-white";
        });
        e.target.closest('label').className = "flex items-center p-4 border border-brand-500 rounded-xl cursor-pointer bg-brand-50 ring-1 ring-brand-500 transition-colors";
    });

    document.getElementById('add-update-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            loved_one_id: document.querySelector('input[name="loved_one_id"]:checked').value,
            wellbeing: document.querySelector('input[name="wellbeing"]:checked').value,
            carer_visit: document.getElementById('carer_visit').checked,
            meal_eaten: document.getElementById('meal_eaten').checked,
            medication_taken: document.getElementById('medication_taken').checked,
            notes: document.getElementById('notes').value
        };

        try {
            await apiCall('updates.php?action=add', 'POST', data);
            showToast('Update logged successfully!');
            currentLovedOneId = data.loved_one_id;
            navigate('dashboard');
        } catch (e) { }
    });
}

// View: Timeline History
async function renderTimeline() {
    if (lovedOnes.length === 0) {
        showToast('Please add a loved one first.');
        navigate('profile');
        return;
    }

    try {
        const res = await apiCall(`updates.php?action=list&loved_one_id=${currentLovedOneId || ''}`);
        const updates = res.updates || [];

        // Tab selection for filter
        let tabsHtml = `<div class="flex overflow-x-auto no-scrollbar gap-2 px-4 pt-4 pb-2 bg-white sticky top-0 z-10 shadow-sm">`;
        tabsHtml += `
            <button onclick="setTimelineFilter(null)" class="whitespace-nowrap px-6 py-2 rounded-full font-semibold transition-all shadow-sm ${!currentLovedOneId ? 'bg-brand-600 text-white shadow-brand-500/30' : 'bg-white text-gray-600 border border-gray-200'}">
                All History
            </button>`;
        lovedOnes.forEach(lo => {
            const isActive = lo.id == currentLovedOneId;
            tabsHtml += `
            <button onclick="setTimelineFilter(${lo.id})" class="whitespace-nowrap px-6 py-2 rounded-full font-semibold transition-all shadow-sm ${isActive ? 'bg-brand-600 text-white shadow-brand-500/30' : 'bg-white text-gray-600 border border-gray-200'}">
                ${lo.name}
            </button>`;
        });
        tabsHtml += `</div>`;

        let timelineHtml = `<div class="p-5 relative animate-slide-in">`;

        if (updates.length === 0) {
            timelineHtml += `<div class="text-center text-gray-500 py-10">No updates found for this selection.</div>`;
        } else {
            // Group by day
            const grouped = {};
            updates.forEach(u => {
                const date = new Date(u.created_at).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
                if (!grouped[date]) grouped[date] = [];
                grouped[date].push(u);
            });

            // Timeline line
            timelineHtml += `<div class="absolute left-9 top-5 bottom-5 w-px bg-brand-200"></div>`;

            for (const [date, ups] of Object.entries(grouped)) {
                let displayDate = date;
                // Just to make it dynamic, check if today
                if (date === new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })) {
                    displayDate = "Today";
                }

                timelineHtml += `
                    <div class="mb-8 relative z-10">
                        <div class="sticky top-16 z-20 w-fit">
                            <h3 class="bg-gray-100 text-brand-700 font-bold px-4 py-1.5 rounded-full shadow-sm border border-brand-100 inline-block text-sm mb-4ml-12">${displayDate}</h3>
                        </div>
                        <div class="space-y-4">
                `;

                ups.forEach(u => {
                    const timeStr = new Date(u.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    let icon, bgClass, textClass;
                    if (u.wellbeing === 'Good') {
                        icon = 'fa-face-smile'; bgClass = 'bg-emerald-50'; textClass = 'text-emerald-700'; borderClass = 'border-emerald-200';
                    } else if (u.wellbeing === 'Okay') {
                        icon = 'fa-face-meh'; bgClass = 'bg-amber-50'; textClass = 'text-amber-700'; borderClass = 'border-amber-200';
                    } else {
                        icon = 'fa-face-frown'; bgClass = 'bg-red-50'; textClass = 'text-red-700'; borderClass = 'border-red-200';
                    }

                    // Build summary tags
                    let tags = [];
                    if (u.carer_visit) tags.push('<span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200"><i class="fa-solid fa-user-nurse mr-1"></i>Carer</i></span>');
                    if (u.meal_eaten) tags.push('<span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200"><i class="fa-solid fa-utensils mr-1"></i>Meal</span>');
                    if (u.medication_taken) tags.push('<span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200"><i class="fa-solid fa-pills mr-1"></i>Meds</span>');

                    timelineHtml += `
                        <div class="flex gap-4 group">
                            <!-- Bullet -->
                            <div class="mt-1 flex flex-col items-center">
                                <div class="w-8 h-8 rounded-full ${bgClass} ${textClass} border ${borderClass} flex items-center justify-center shadow-sm relative z-10 transition-transform group-hover:scale-110">
                                    <i class="fa-solid ${icon}"></i>
                                </div>
                            </div>
                            <!-- Content -->
                            <div class="flex-1 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                                <div class="flex justify-between items-start mb-1">
                                    <div class="font-bold text-gray-800">${u.loved_one_name} <span class="text-sm font-normal text-gray-500 ml-1">· ${u.wellbeing}</span></div>
                                    <span class="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-1 rounded-full">${timeStr}</span>
                                </div>
                                <div class="text-xs text-gray-500 mb-2">Logged by ${u.user_name}</div>
                                ${tags.length > 0 ? `<div class="flex flex-wrap gap-2 mt-2 mb-2">${tags.join('')}</div>` : ''}
                                ${u.notes ? `<p class="mt-2 text-sm text-gray-600 italic bg-gray-50 p-3 rounded-lg border border-gray-100">"${u.notes}"</p>` : ''}
                            </div>
                        </div>
                    `;
                });

                timelineHtml += `</div></div>`;
            }
            timelineHtml += `</div>`;
        }

        appContainer.innerHTML = tabsHtml + timelineHtml;
    } catch (e) { }
}

window.setTimelineFilter = function (id) {
    currentLovedOneId = id;
    renderTimeline();
}

// View: Emergency Profile
async function renderEmergency() {
    if (lovedOnes.length === 0) {
        showToast('Please add a loved one first.');
        navigate('profile');
        return;
    }

    if (!currentLovedOneId) currentLovedOneId = lovedOnes[0].id;
    let currLO = lovedOnes.find(l => l.id == currentLovedOneId);

    // Tab selection
    let tabsHtml = `<div class="flex overflow-x-auto no-scrollbar gap-2 px-4 pt-4 pb-2">`;
    lovedOnes.forEach(lo => {
        const isActive = lo.id == currentLovedOneId;
        tabsHtml += `
        <button onclick="setEmergencyFilter(${lo.id})" class="whitespace-nowrap px-6 py-2 rounded-full font-semibold transition-all shadow-sm ${isActive ? 'bg-red-500 text-white shadow-red-500/30' : 'bg-white text-gray-600 border border-gray-200'}">
            ${lo.name}
        </button>`;
    });
    tabsHtml += `</div>`;

    let eHtml = `
        <div class="p-5 animate-slide-in">
            <div class="bg-white rounded-3xl shadow-lg border border-red-100 overflow-hidden print-area">
                
                <div class="bg-red-500 p-6 text-white text-center rounded-t-3xl relative">
                    <i class="fa-solid fa-kit-medical text-4xl mb-2 opacity-80"></i>
                    <h2 class="text-2xl font-bold">Emergency Profile</h2>
                    <p class="opacity-90 mt-1">${currLO.name}</p>
                    ${currLO.dob ? `<p class="text-sm opacity-80 uppercase tracking-widest mt-2">DOB: ${currLO.dob}</p>` : ''}
                </div>

                <div class="p-6 space-y-5">
                    
                    ${createDetailRow('Conditions', currLO.conditions, 'fa-notes-medical', 'text-red-500')}
                    ${createDetailRow('Allergies', currLO.allergies, 'fa-triangle-exclamation', 'text-amber-500')}
                    ${createDetailRow('Medications', currLO.medications, 'fa-pills', 'text-blue-500')}
                    
                    <div class="border-t border-gray-100 my-4 pt-4"></div>
                    
                    ${createDetailRow('GP Details', currLO.gp_details, 'fa-user-doctor')}
                    ${createDetailRow('Medicare Number', currLO.medicare_number, 'fa-id-card')}
                    ${createDetailRow('Insurance', currLO.insurance, 'fa-shield-halved')}
                    ${createDetailRow('Address', currLO.address, 'fa-location-dot')}
                    ${createDetailRow('Other Notes', currLO.notes, 'fa-circle-info')}

                </div>
            </div>

            <div class="mt-6 flex gap-3">
                <button onclick="window.print()" class="flex-1 bg-white text-gray-700 border border-gray-300 py-3 rounded-xl shadow-sm hover:bg-gray-50 flex justify-center items-center gap-2 font-semibold transition-colors">
                    <i class="fa-solid fa-print"></i> Print PDF
                </button>
            </div>
        </div>
    `;

    appContainer.innerHTML = tabsHtml + eHtml;
}

window.setEmergencyFilter = function (id) {
    currentLovedOneId = id;
    renderEmergency();
}

function createDetailRow(title, value, icon, iconColorClass = 'text-gray-400') {
    if (!value) return '';
    return `
        <div class="flex gap-4">
            <div class="pt-1">
                <div class="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center ${iconColorClass}"><i class="fa-solid ${icon}"></i></div>
            </div>
            <div class="flex-1">
                <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">${title}</h4>
                <p class="text-gray-800 font-medium whitespace-pre-wrap">${value}</p>
            </div>
        </div>
    `;
}

// View: Profile & Settings
async function renderProfile() {
    let listHtml = `
        <div class="p-5 animate-slide-in">
            <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 px-2">Family Members Being Cared For</h3>
            <div class="space-y-3 mb-8">
    `;

    if (lovedOnes.length > 0) {
        lovedOnes.forEach(lo => {
            listHtml += `
                <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer" onclick="editLovedOne(${lo.id})">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xl shadow-inner">
                             ${lo.photo ? `<img src="${lo.photo}" class="w-full h-full object-cover rounded-full">` : `<i class="fa-regular fa-user"></i>`}
                        </div>
                        <div>
                            <h4 class="font-bold text-gray-800 text-lg">${lo.name}</h4>
                            <p class="text-xs text-gray-500 uppercase tracking-wider">${lo.dob ? 'DOB: ' + lo.dob : 'Tap to edit profile'}</p>
                        </div>
                    </div>
                    <div class="w-8 h-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
                        <i class="fa-solid fa-chevron-right"></i>
                    </div>
                </div>
            `;
        });
    } else {
        listHtml += `<div class="text-center p-6 bg-white rounded-2xl border border-gray-200 text-gray-500">No loved ones added yet.</div>`;
    }

    listHtml += `
            </div>
            
            <button onclick="editLovedOne()" class="w-full bg-white border-2 border-dashed border-gray-300 text-gray-600 py-4 rounded-2xl font-semibold hover:border-brand-500 hover:text-brand-600 hover:bg-brand-50 transition-all flex items-center justify-center gap-2">
                <i class="fa-solid fa-plus"></i> Add New Loved One
            </button>

            <!-- Settings Area Placeholder -->
            <div class="mt-10 mb-4 px-2">
                 <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Account</h3>
                 <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div class="p-4 flex items-center gap-4 border-b border-gray-50">
                        <div class="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex justify-center items-center"><i class="fa-solid fa-user-circle text-xl"></i></div>
                        <div>
                            <p class="font-bold text-gray-800">${currentUser?.name}</p>
                            <p class="text-xs text-gray-500">${currentUser?.role} Member</p>
                        </div>
                    </div>
                    <!-- Invite family feature placeholder for MVP -->
                    <button class="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors border-b border-gray-50" onclick="showToast('Inviting features coming in V2!')">
                        <div class="flex items-center gap-3">
                            <i class="fa-solid fa-user-plus text-brand-500 w-5 text-center"></i>
                            <span class="font-medium text-gray-700">Invite Family Member</span>
                        </div>
                        <i class="fa-solid fa-chevron-right text-gray-300 text-xs"></i>
                    </button>
                 </div>
            </div>
        </div>
    `;

    appContainer.innerHTML = listHtml;
}

window.editLovedOne = function (id = null) {
    let lo = id ? lovedOnes.find(l => l.id == id) : {};
    const isNew = !id;

    headerTitle.textContent = isNew ? 'Add Loved One' : 'Edit Profile';

    // Back button in header (temporary swap)
    const oldHeaderHtml = header.innerHTML;
    header.innerHTML = `
        <button onclick="restoreHeaderAndProfile()" class="text-brand-600 text-lg flex items-center gap-1 active:scale-95 transition-transform"><i class="fa-solid fa-chevron-left"></i></button>
        <h1 class="text-xl font-bold text-gray-800">${isNew ? 'New Loved One' : 'Edit Profile'}</h1>
        <div class="w-6"></div> <!-- Spacer for center alignment -->
    `;

    window.restoreHeaderAndProfile = function () {
        header.innerHTML = oldHeaderHtml;
        headerTitle.textContent = 'Loved One Profiles';
        // Need to reattach logout event since we replaced innerHTML completely
        document.getElementById('logout-btn')?.addEventListener('click', async () => {
            await apiCall('auth.php?action=logout', 'POST');
            currentUser = null;
            lovedOnes = [];
            currentLovedOneId = null;
            navigate('login');
        });
        renderProfile();
    }

    appContainer.innerHTML = `
        <div class="p-5 animate-slide-in pb-24">
            <form id="lo-form" class="space-y-6">
                <input type="hidden" id="lo-id" value="${lo.id || ''}">
                
                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                    <h4 class="font-bold text-gray-800 border-b border-gray-100 pb-2 mb-4">Basic Information</h4>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Full Name *</label>
                        <input type="text" id="lo-name" required value="${lo.name || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Date of Birth</label>
                        <input type="date" id="lo-dob" value="${lo.dob || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-gray-700">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                        <textarea id="lo-address" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">${lo.address || ''}</textarea>
                    </div>
                </div>

                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                    <h4 class="font-bold text-brand-600 flex items-center gap-2 border-b border-gray-100 pb-2 mb-4"><i class="fa-solid fa-stethoscope"></i> Medical Profile</h4>
                    
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">GP Details</label>
                        <textarea id="lo-gp" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none" placeholder="Dr. Smith - 555-0100">${lo.gp_details || ''}</textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-1">Medicare Number</label>
                            <input type="text" id="lo-medicare" value="${lo.medicare_number || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-1">Insurance</label>
                            <input type="text" id="lo-insurance" value="${lo.insurance || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">
                        </div>
                    </div>
                </div>

                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4 shadow-red-500/5">
                    <h4 class="font-bold text-red-500 flex items-center gap-2 border-b border-gray-100 pb-2 mb-4"><i class="fa-solid fa-triangle-exclamation"></i> Emergency Info</h4>
                    
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Medical Conditions</label>
                        <textarea id="lo-conditions" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none" placeholder="E.g. Hypertension, Diabetes">${lo.conditions || ''}</textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Allergies</label>
                        <textarea id="lo-allergies" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">${lo.allergies || ''}</textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Current Medications</label>
                        <textarea id="lo-medications" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">${lo.medications || ''}</textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Other Notes</label>
                        <textarea id="lo-notes" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none">${lo.notes || ''}</textarea>
                    </div>
                </div>

                <div class="sticky bottom-16 z-50 pt-2 pb-6 bg-gray-50/90 backdrop-blur pb-env">
                    <button type="submit" class="w-full bg-brand-600 text-white font-bold text-lg py-4 rounded-2xl hover:bg-brand-700 shadow-xl shadow-brand-500/30 active:scale-95 transition-transform">
                        Save Profile
                    </button>
                </div>
            </form>
        </div>
    `;

    document.getElementById('lo-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            id: document.getElementById('lo-id').value,
            name: document.getElementById('lo-name').value,
            dob: document.getElementById('lo-dob').value,
            address: document.getElementById('lo-address').value,
            gp_details: document.getElementById('lo-gp').value,
            medicare_number: document.getElementById('lo-medicare').value,
            insurance: document.getElementById('lo-insurance').value,
            conditions: document.getElementById('lo-conditions').value,
            allergies: document.getElementById('lo-allergies').value,
            medications: document.getElementById('lo-medications').value,
            notes: document.getElementById('lo-notes').value
        };

        try {
            await apiCall('loved_ones.php?action=save', 'POST', data);
            showToast('Profile saved successfully!');
            await loadLovedOnes();
            restoreHeaderAndProfile();
        } catch (e) { }
    });
}
