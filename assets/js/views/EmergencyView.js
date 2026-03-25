import { navigate } from '../core/router.js';
import { state, setState } from '../core/state.js';
import { showToast } from '../components/Toast.js';

export async function renderEmergency(container) {
    if (state.lovedOnes.length === 0) {
        showToast('Please add a loved one first.');
        navigate('profile');
        return;
    }

    if (!state.currentLovedOneId) setState('currentLovedOneId', state.lovedOnes[0].id);
    let currLO = state.lovedOnes.find(l => l.id == state.currentLovedOneId);

    // Tab selection
    let tabsHtml = `<div class="flex w-full bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm overflow-x-auto" id="emergency-tabs">`;
    state.lovedOnes.forEach(lo => {
        const isActive = lo.id == state.currentLovedOneId;
        const relationship = lo.relationship === 'Other' || !lo.relationship ? 'Loved One' : lo.relationship;
        tabsHtml += `
        <button data-id="${lo.id}" class="emergency-tab flex-1 py-3 text-center transition-all min-w-[120px] ${isActive ? 'border-b-[3px] border-brand-600 bg-brand-50/50' : 'border-b-[3px] border-transparent hover:bg-gray-50'}">
            <div class="text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-brand-500' : 'text-gray-400'}">${relationship}</div>
            <div class="font-bold text-sm ${isActive ? 'text-brand-700' : 'text-gray-600'}">${lo.name}</div>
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
                <button id="btn-print" class="flex-1 bg-white text-gray-700 border border-gray-300 py-3 rounded-xl shadow-sm hover:bg-gray-50 flex justify-center items-center gap-2 font-semibold transition-colors">
                    <i class="fa-solid fa-print"></i> Print PDF
                </button>
            </div>
        </div>
    `;

    container.innerHTML = tabsHtml + eHtml;

    document.getElementById('btn-print').addEventListener('click', () => window.print());
    document.querySelectorAll('.emergency-tab').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setState('currentLovedOneId', e.currentTarget.dataset.id);
            renderEmergency(container);
        });
    });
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
