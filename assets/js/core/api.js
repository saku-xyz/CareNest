export const API_BASE = 'api/index.php?route=';

import { showToast } from '../components/Toast.js';
import { navigate } from './router.js';
import { clearState } from './state.js';

export async function apiCall(endpoint, method = 'GET', data = null) {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'flex';

    try {
        const options = { method, headers: {} };
        if (data) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }

        // Fix for query parameters in endpoint
        let url = `${API_BASE}${endpoint}`;
        if (endpoint.includes('?')) {
            const parts = endpoint.split('?');
            url = `${API_BASE}${parts[0]}&${parts.slice(1).join('?')}`;
        }

        const response = await fetch(url, options);
        let result;
        try {
            result = await response.json();
        } catch (e) {
            throw new Error("Invalid response from server");
        }

        if (!response.ok) {
            if (response.status === 401 && !window.location.hash.includes('login') && !window.location.hash.includes('register')) {
                clearState();
                navigate('login');
            }
            throw new Error(result.error || 'Something went wrong');
        }

        return result;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    } finally {
        if (loader) loader.style.display = 'none';
    }
}
