import { apiCall } from '../core/api.js';
import { navigate } from '../core/router.js';
import { state, setState } from '../core/state.js';

export async function renderDashboard(container) {
    if (state.lovedOnes.length === 0) {
        container.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center p-8 text-center animate-slide-in">
                <div class="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center text-brand-500 text-4xl mb-4 shadow-sm">
                    <i class="fa-solid fa-users"></i>
                </div>
                <h3 class="text-xl font-bold text-gray-800 mb-2">Welcome to CareNest</h3>
                <p class="text-gray-500 mb-6 font-medium">Add a loved one to start tracking their wellbeing and coordinate with your family.</p>
                <button id="add-lo-btn-empty" class="bg-brand-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-700 shadow-lg shadow-brand-500/30 transition-transform active:scale-95">
                    Add Loved One
                </button>
            </div>
        `;
        document.getElementById('add-lo-btn-empty').addEventListener('click', () => navigate('profile'));
        return;
    }

    try {
        const [resUpdates, resActivities] = await Promise.all([
            apiCall('updates/latest'),
            apiCall(`updates/activities?loved_one_id=${state.currentLovedOneId}`)
        ]);
        const latestUpdates = resUpdates.latest_updates || [];
        const activities = resActivities.activities || [];

        // Generate Tabs
        let tabsHtml = `<div class="flex w-full bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm" id="dashboard-tabs">`;
        state.lovedOnes.forEach(lo => {
            const isActive = lo.id == state.currentLovedOneId;
            const relationship = lo.relationship === 'Other' || !lo.relationship ? 'Loved One' : lo.relationship;
            tabsHtml += `
            <button data-id="${lo.id}" class="dashboard-tab flex-1 py-3 text-center transition-all ${isActive ? 'border-b-[3px] border-brand-600 bg-brand-50/50' : 'border-b-[3px] border-transparent hover:bg-gray-50'}">
                <div class="text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-brand-500' : 'text-gray-400'}">${relationship}</div>
                <div class="font-bold text-sm ${isActive ? 'text-brand-700' : 'text-gray-600'}">${lo.name}</div>
            </button>`;
        });
        tabsHtml += `</div>`;

        let currentUpdate = latestUpdates.find(u => u.loved_one_id == state.currentLovedOneId);
        let currLO = state.lovedOnes.find(l => l.id == state.currentLovedOneId);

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

            // Activities Timeline Generation
            let activitiesHtml = `
            <div class="w-full mt-8">
                <h3 class="text-lg font-bold text-gray-800 mb-5 px-1">Recent Activities</h3>
                <div class="relative pl-4 border-l-2 border-gray-100 space-y-6">
                    ${activities.length === 0 ? '<p class="text-sm text-gray-500">No recent activities found.</p>' : ''}
                    ${activities.map(act => {
                const time = new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const date = new Date(act.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' });

                let icon = 'fa-check';
                let color = 'bg-gray-100 text-gray-500';
                if (act.action_type === 'Wellbeing') { icon = 'fa-heart text-xs'; color = 'bg-rose-100 text-rose-500'; }
                else if (act.action_type === 'Carer Visit') { icon = 'fa-user-nurse text-xs'; color = 'bg-blue-100 text-blue-500'; }
                else if (act.action_type === 'Meal') { icon = 'fa-utensils text-xs'; color = 'bg-emerald-100 text-emerald-500'; }
                else if (act.action_type === 'Medication') { icon = 'fa-pills text-xs'; color = 'bg-purple-100 text-purple-500'; }
                else if (act.action_type === 'Note') { icon = 'fa-comment text-xs'; color = 'bg-amber-100 text-amber-500'; }

                return `
                        <div class="relative">
                            <div class="absolute -left-[30px] w-8 h-8 rounded-full border-[3px] border-white ${color} flex items-center justify-center shadow-sm">
                                <i class="fa-solid ${icon}"></i>
                            </div>
                            <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                <div class="flex justify-between items-start mb-1">
                                    <h4 class="font-bold text-gray-800 text-sm">${act.action_type}</h4>
                                    <span class="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md tracking-wide">${date} • ${time}</span>
                                </div>
                                <p class="text-sm text-gray-600 mb-2">${act.action_detail}</p>
                                <div class="flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                                    <i class="fa-solid fa-user-circle"></i>
                                    <span>${act.user_name}</span>
                                </div>
                            </div>
                        </div>
                        `;
            }).join('')}
                </div>
            </div>`;

            statusHtml = `
                <div class="px-5 mt-4 pb-10 animate-slide-in">
                    <!-- Status Card -->
                    <div class="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col items-center relative overflow-hidden">
                        <div class="absolute top-0 w-full h-2 ${statusBg}"></div>
                        <div class="flex items-center gap-4 w-full mt-2">
                            <div class="w-16 h-16 rounded-full flex-shrink-0 flex items-center justify-center text-gray-400 overflow-hidden shadow-inner border border-gray-100">
                                ${currLO.photo ? `<img src="${currLO.photo}" class="w-full h-full object-cover">` : `<div class="w-full h-full bg-gray-100 flex items-center justify-center"><i class="fa-solid fa-user text-2xl"></i></div>`}
                            </div>
                            <div class="flex-1">
                                <h2 class="text-xl font-bold text-gray-800">${currLO.name}</h2>
                                <p class="text-sm text-gray-500">Updated ${dateStr} at ${timeStr}</p>
                            </div>
                        </div>
                        
                        <div class="mt-6 w-full ${statusBg} rounded-2xl p-5 flex items-center justify-between border border-${statusColor.split('-')[1]}-100 shadow-sm">
                            <div>
                                <p class="text-sm font-bold ${statusColor} mb-1 uppercase tracking-wide">WELLBEING</p>
                                <h3 class="text-2xl font-black ${statusColor}">${statusText}</h3>
                            </div>
                            <i class="fa-solid ${statusIcon} text-5xl ${statusColor} opacity-90 drop-shadow-sm"></i>
                        </div>
                    </div>

                    ${activitiesHtml}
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
                        <button id="db-btn-first-update" class="bg-brand-600 text-white px-6 py-3 rounded-xl font-semibold shadow hover:bg-brand-700 active:scale-95 transition-transform">Add First Update</button>
                    </div>
                </div>
            `;
        }

        container.innerHTML = tabsHtml + statusHtml;

        // Attach events
        document.querySelectorAll('.dashboard-tab').forEach(btn => {
            btn.addEventListener('click', (e) => {
                setState('currentLovedOneId', e.currentTarget.dataset.id);
                renderDashboard(container);
            });
        });

        if (document.getElementById('db-btn-first-update')) document.getElementById('db-btn-first-update').addEventListener('click', () => navigate('update'));

    } catch (e) {
        container.innerHTML = `<div class="p-8 text-center text-red-500 font-bold">Failed to load dashboard. Make sure backend is running.</div>`;
    }
}
