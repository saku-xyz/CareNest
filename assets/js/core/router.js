import { renderLogin } from '../views/LoginView.js';
import { renderRegister } from '../views/RegisterView.js';
import { renderDashboard } from '../views/DashboardView.js';
import { renderAddUpdate } from '../views/AddUpdateView.js';
import { renderTimeline } from '../views/TimelineView.js';
import { renderEmergency } from '../views/EmergencyView.js';
import { renderProfile } from '../views/ProfileView.js';

function updateNavActive(page) {
    document.querySelectorAll('.nav-item').forEach(btn => {
        if (btn.dataset.target === page) {
            btn.classList.add('text-brand-600', 'active', 'md:bg-brand-50', 'md:font-bold');
            btn.classList.remove('text-gray-400', 'text-gray-500');
            btn.innerHTML = btn.innerHTML.replace('fa-regular', 'fa-solid');
        } else {
            btn.classList.remove('text-brand-600', 'active', 'md:bg-brand-50', 'md:font-bold');
            btn.classList.add('text-gray-400');
            // Basic icon reset
            if (btn.dataset.target !== 'dashboard' && btn.dataset.target !== 'update' && btn.dataset.target !== 'timeline') {
                btn.innerHTML = btn.innerHTML.replace('fa-solid', 'fa-regular');
            }
        }
    });

    const bottomNav = document.getElementById('bottom-nav');
    const header = document.getElementById('header');

    if (['login', 'register'].includes(page)) {
        document.body.classList.add('is-auth-page');
        if (bottomNav) bottomNav.classList.add('hidden');
        if (header) header.classList.add('hidden');
    } else {
        document.body.classList.remove('is-auth-page');
        if (bottomNav) bottomNav.classList.remove('hidden');
        if (header) header.classList.remove('hidden');
    }
}

export async function navigate(page) {
    // Update active nav styles
    updateNavActive(page);

    const appContainer = document.getElementById('view-container');
    if (!appContainer) return;

    appContainer.innerHTML = ''; // clear current view
    const headerTitle = document.getElementById('header-title');

    switch (page) {
        case 'login':
            renderLogin(appContainer);
            break;
        case 'register':
            renderRegister(appContainer);
            break;
        case 'dashboard':
            if (headerTitle) headerTitle.textContent = 'CareNest Dashboard';
            await renderDashboard(appContainer);
            break;
        case 'update':
            if (headerTitle) headerTitle.textContent = 'Add Update Log';
            await renderAddUpdate(appContainer);
            break;
        case 'timeline':
            if (headerTitle) headerTitle.textContent = 'Timeline History';
            await renderTimeline(appContainer);
            break;
        case 'emergency':
            if (headerTitle) headerTitle.textContent = 'Emergency Profile';
            await renderEmergency(appContainer);
            break;
        case 'profile':
            if (headerTitle) headerTitle.textContent = 'Loved One Profiles';
            await renderProfile(appContainer);
            break;
        default:
            renderLogin(appContainer);
    }
}
