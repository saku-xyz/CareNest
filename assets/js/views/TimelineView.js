import { apiCall } from '../core/api.js';
import { navigate } from '../core/router.js';
import { state, setState } from '../core/state.js';
import { showToast } from '../components/Toast.js';

export async function renderTimeline(container) {
    if (state.lovedOnes.length === 0) {
        showToast('Please add a loved one first.');
        navigate('profile');
        return;
    }

    if (!state.currentLovedOneId) setState('currentLovedOneId', state.lovedOnes[0].id);

    try {
        const [resUps, resActs] = await Promise.all([
            apiCall(`updates/list&loved_one_id=${state.currentLovedOneId || ''}`),
            apiCall(`updates/activities?loved_one_id=${state.currentLovedOneId || ''}`)
        ]);
        let updates = resUps.updates || [];
        const activities = resActs.activities || [];

        // Date Filter Logic
        const todayObj = new Date();
        const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;

        const yestObj = new Date();
        yestObj.setDate(yestObj.getDate() - 1);
        const yestStr = `${yestObj.getFullYear()}-${String(yestObj.getMonth() + 1).padStart(2, '0')}-${String(yestObj.getDate()).padStart(2, '0')}`;

        const getYYYYMMDD = (dStr) => {
            if (!dStr) return '';
            const p = dStr.split(' ');
            if (p.length > 1 && p[0].includes('-')) return p[0];
            const d = new Date(dStr);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };

        if (state.timelineFilter === 'today') {
            updates = updates.filter(u => getYYYYMMDD(u.created_at) === todayStr);
        } else if (state.timelineFilter === 'yesterday') {
            updates = updates.filter(u => getYYYYMMDD(u.created_at) === yestStr);
        } else if (state.timelineFilter === 'custom' && state.timelineCustomDate) {
            updates = updates.filter(u => getYYYYMMDD(u.created_at) === state.timelineCustomDate);
        }

        // Tab selection for filter
        let tabsHtml = `<div class="flex w-full bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm overflow-x-auto" id="timeline-tabs">`;

        state.lovedOnes.forEach(lo => {
            const isActive = lo.id == state.currentLovedOneId;
            const relationship = lo.relationship === 'Other' || !lo.relationship ? 'Loved One' : lo.relationship;
            tabsHtml += `
            <button data-id="${lo.id}" class="timeline-tab flex-1 py-3 text-center transition-all min-w-[120px] ${isActive ? 'border-b-[3px] border-brand-600 bg-brand-50/50' : 'border-b-[3px] border-transparent hover:bg-gray-50'}">
                <div class="text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-brand-500' : 'text-gray-400'}">${relationship}</div>
                <div class="font-bold text-sm ${isActive ? 'text-brand-700' : 'text-gray-600'}">${lo.name}</div>
            </button>`;
        });
        tabsHtml += `</div>`;

        // Date filter selection UI
        tabsHtml += `
            <div class="px-5 py-3 bg-gray-50 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-gray-100 shadow-sm sticky top-[60px] z-20 w-full animate-fade-in">
                <button class="date-filter-btn shrink-0 px-4 py-1.5 rounded-full text-sm font-bold transition-all ${!state.timelineFilter || state.timelineFilter === 'all' ? 'bg-gray-800 text-white shadow-md' : 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-gray-100'}" data-filter="all">All</button>
                <button class="date-filter-btn shrink-0 px-4 py-1.5 rounded-full text-sm font-bold transition-all ${state.timelineFilter === 'today' ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30' : 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-brand-50 hover:border-brand-200'}" data-filter="today">Today</button>
                <button class="date-filter-btn shrink-0 px-4 py-1.5 rounded-full text-sm font-bold transition-all ${state.timelineFilter === 'yesterday' ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30' : 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-brand-50 hover:border-brand-200'}" data-filter="yesterday">Yesterday</button>
                <div class="flex items-center ml-1 shrink-0 relative">
                    <input type="date" id="custom-date-picker" class="pl-3 pr-2 py-1.5 rounded-full text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer ${state.timelineFilter === 'custom' ? 'bg-brand-100 text-brand-700 border-2 border-brand-500' : 'bg-white border-2 border-gray-200 text-gray-500 hover:border-brand-300'}" value="${state.timelineCustomDate || ''}">
                </div>
            </div>
        `;

        let timelineHtml = `<div class="p-5 relative animate-slide-in">`;

        if (updates.length === 0) {
            timelineHtml += `<div class="text-center text-gray-500 py-10">No updates found for this selection.</div>`;
        } else {
            // Merge activities into updates
            updates.forEach(u => {
                u.activities = activities.filter(a => a.created_at === u.created_at && a.user_id == u.user_id && a.loved_one_id == u.loved_one_id);
            });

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

                const yDate = new Date();
                yDate.setDate(yDate.getDate() - 1);

                if (date === new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })) {
                    displayDate = "Today";
                } else if (date === yDate.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })) {
                    displayDate = "Yesterday";
                }

                timelineHtml += `
                    <div class="mb-8 relative z-10">
                        <div class="sticky top-16 z-20 w-fit">
                            <h3 class="bg-gray-100 text-brand-700 font-bold px-4 py-1.5 rounded-full shadow-sm border border-brand-100 inline-block text-sm mb-4 ml-12">${displayDate}</h3>
                        </div>
                        <div class="space-y-4">
                `;

                ups.forEach(u => {
                    const timeStr = new Date(u.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    let icon, bgClass, textClass, borderClass;
                    if (u.wellbeing === 'Good') {
                        icon = 'fa-face-smile'; bgClass = 'bg-emerald-50'; textClass = 'text-emerald-700'; borderClass = 'border-emerald-200';
                    } else if (u.wellbeing === 'Okay') {
                        icon = 'fa-face-meh'; bgClass = 'bg-amber-50'; textClass = 'text-amber-700'; borderClass = 'border-amber-200';
                    } else {
                        icon = 'fa-face-frown'; bgClass = 'bg-red-50'; textClass = 'text-red-700'; borderClass = 'border-red-200';
                    }

                    // Render logged activities clearly
                    let actHtml = '';
                    if (u.activities && u.activities.length > 0) {
                        actHtml = `<div class="mt-3 space-y-1.5">`;
                        u.activities.forEach(a => {
                            if (a.action_type !== 'Note') {
                                actHtml += `
                                <div class="text-sm font-medium text-gray-700 bg-gray-50 px-3 py-2 rounded-xl border border-gray-100 flex items-center gap-2">
                                    <div class="w-1.5 h-1.5 rounded-full bg-brand-500"></div>
                                    ${a.action_detail}
                                </div>`;
                            }
                        });
                        actHtml += `</div>`;
                    } else {
                        // Very old legacy posts fallback tags
                        let tags = [];
                        if (u.carer_visit) tags.push('<span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200"><i class="fa-solid fa-user-nurse mr-1"></i>Carer</span>');
                        if (u.meal_eaten) tags.push('<span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200"><i class="fa-solid fa-utensils mr-1"></i>Meal</span>');
                        if (u.medication_taken) tags.push('<span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200"><i class="fa-solid fa-pills mr-1"></i>Meds</span>');
                        if (tags.length > 0) actHtml += `<div class="flex flex-wrap gap-2 mt-2 mb-2 opacity-50 justify-end">${tags.join('')}</div>`;
                    }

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
                                ${actHtml}
                                ${u.notes ? `<p class="mt-3 text-sm text-gray-600 italic bg-amber-50 p-3 rounded-lg border border-amber-100 border-l-4 border-l-amber-400">"${u.notes}"</p>` : ''}
                            </div>
                        </div>
                    `;
                });

                timelineHtml += `</div></div>`;
            }
            timelineHtml += `</div>`;
        }

        container.innerHTML = tabsHtml + timelineHtml;

        document.querySelectorAll('.timeline-tab').forEach(btn => {
            btn.addEventListener('click', (e) => {
                setState('currentLovedOneId', e.currentTarget.dataset.id);
                renderTimeline(container);
            });
        });

        document.querySelectorAll('.date-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                setState('timelineFilter', e.currentTarget.dataset.filter);
                renderTimeline(container);
            });
        });

        document.getElementById('custom-date-picker').addEventListener('change', (e) => {
            if (e.target.value) {
                setState('timelineFilter', 'custom');
                setState('timelineCustomDate', e.target.value);
            } else {
                setState('timelineFilter', 'all');
            }
            renderTimeline(container);
        });
    } catch (e) { }
}
