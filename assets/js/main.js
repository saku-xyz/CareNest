import { apiCall } from './core/api.js';
import { navigate } from './core/router.js';
import { setState, state } from './core/state.js';

export async function loadLovedOnes() {
    try {
        const res = await apiCall('loved_ones/list');
        setState('lovedOnes', res.loved_ones || []);
        if (state.lovedOnes.length > 0 && !state.currentLovedOneId) {
            setState('currentLovedOneId', state.lovedOnes[0].id);
        }
    } catch (e) {
        // failed to load loved ones
    }
}

// Global Event Listeners
const logoutBtn = document.getElementById('logout-btn');
const sidebarLogoutBtn = document.getElementById('sidebar-logout');

const handleLogout = async () => {
    await apiCall('auth/logout', 'POST');
    setState('currentUser', null);
    setState('lovedOnes', []);
    setState('currentLovedOneId', null);
    navigate('login');
};

if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener('click', handleLogout);

// Global nav listeners
window.navigate = navigate; // Allow global bottom nav buttons to work if inline onclick used.

window.addEventListener('load', async () => {
    try {
        const res = await apiCall('auth/me');
        if (res.user) {
            setState('currentUser', res.user);
            await loadLovedOnes();
            navigate('dashboard');
        } else {
            navigate('login');
        }
    } catch (e) {
        navigate('login');
    }
});
