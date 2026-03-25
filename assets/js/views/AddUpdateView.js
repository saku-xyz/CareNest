import { apiCall } from '../core/api.js';
import { navigate } from '../core/router.js';
import { state, setState } from '../core/state.js';
import { showToast } from '../components/Toast.js';

export async function renderAddUpdate(container) {
    if (state.lovedOnes.length === 0) {
        showToast('Please add a loved one first in Profile', 'error');
        navigate('profile');
        return;
    }

    container.innerHTML = `
        <div class="px-5 py-8 animate-slide-in flex justify-center w-full">
            <div class="w-full max-w-lg lg:max-w-5xl xl:max-w-6xl transition-all duration-300">
                <form id="add-update-form" class="bg-white p-6 sm:p-8 lg:p-10 rounded-3xl shadow-sm border border-gray-100 flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-10">
                    
                    <div class="lg:col-span-12 flex flex-col justify-center">
                        <div class="flex justify-between items-end mb-1 lg:mb-4">
                            <div>
                                <h2 class="text-2xl font-bold text-gray-800 tracking-wide">Update Log</h2>
                                <p class="text-sm text-gray-500 font-medium mt-1 hidden lg:block">Record wellbeing observations and checklist items for your loved ones.</p>
                            </div>
                        </div>
                        <div class="w-full h-px bg-gray-100 hidden lg:block"></div>
                    </div>

                    <!-- Who is this for? (High Priority Full Width) -->
                    <div class="lg:col-span-12 lg:bg-gray-50/50 lg:p-8 lg:rounded-3xl lg:border lg:border-gray-100 lg:flex lg:flex-col lg:items-center lg:shadow-sm w-full lg:mb-4">
                        <h3 class="text-sm lg:text-base font-bold text-gray-500 uppercase tracking-wider lg:tracking-widest mb-3 lg:mb-6 lg:text-center">Who is this update for?</h3>
                        <div class="flex gap-4 lg:gap-6 lg:justify-center flex-wrap w-full lg:max-w-3xl" id="radio-group-lovedone">
                            ${state.lovedOnes.map(lo => `
                                <label class="lo-radio flex-1 min-w-[120px] lg:min-w-[180px] max-w-[260px] text-center p-3 lg:p-6 border-2 border-gray-100 rounded-xl lg:rounded-2xl cursor-pointer hover:bg-gray-50 lg:hover:shadow-md transition-all ${lo.id == state.currentLovedOneId ? 'bg-brand-50 border-brand-500 ring-4 ring-brand-50 lg:ring-brand-50/50 lg:shadow-md' : 'bg-white lg:shadow-sm'}">
                                    <input type="radio" name="loved_one_id" value="${lo.id}" ${lo.id == state.currentLovedOneId ? 'checked' : ''} class="hidden">
                                    <span class="font-bold text-gray-700 lg:text-xl">${lo.name}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>

                    <div class="w-full h-px bg-gray-100 hidden lg:block lg:col-span-12 mb-2 lg:mb-4"></div>

                    <!-- Left Column Desktop -->
                    <div class="lg:col-span-5 flex flex-col gap-6">
                        <!-- Wellbeing -->
                        <div>
                            <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Wellbeing</h3>
                            <div class="grid grid-cols-3 gap-3">
                                <label class="flex flex-col items-center justify-center p-4 bg-emerald-50 border-2 border-transparent rounded-2xl cursor-pointer hover:bg-emerald-100 transition-all status-radio">
                                    <input type="checkbox" id="wb_good" class="hidden">
                                    <i class="fa-solid fa-face-smile text-3xl text-emerald-500 mb-2"></i>
                                    <span class="font-bold text-emerald-800">Good</span>
                                </label>
                                <label class="flex flex-col items-center justify-center p-4 bg-amber-50 border-2 border-transparent rounded-2xl cursor-pointer hover:bg-amber-100 transition-all status-radio">
                                    <input type="checkbox" id="wb_okay" class="hidden">
                                    <i class="fa-solid fa-face-meh text-3xl text-amber-500 mb-2"></i>
                                    <span class="font-bold text-amber-800">Okay</span>
                                </label>
                                <label class="flex flex-col items-center justify-center p-4 bg-red-50 border-2 border-transparent rounded-2xl cursor-pointer hover:bg-red-100 transition-all status-radio">
                                    <input type="checkbox" id="wb_concern" class="hidden">
                                    <i class="fa-solid fa-face-frown text-3xl text-red-500 mb-2"></i>
                                    <span class="font-bold text-red-800">Concern</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column Desktop -->
                    <div class="lg:col-span-7 flex flex-col gap-6 lg:pl-10 lg:border-l lg:border-gray-100">
                        <!-- Checklist -->
                        <div class="space-y-4">
                            <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 lg:mb-4">Checklist</h3>
                            
                            <!-- Carer Visit -->
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 lg:p-5 bg-gray-50 border border-gray-100 rounded-2xl gap-4 hover:bg-gray-100/50 transition-colors">
                                <div class="flex items-center gap-3 lg:gap-4">
                                    <div class="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-lg"><i class="fa-solid fa-user-nurse"></i></div>
                                    <span class="font-bold text-gray-700 lg:text-lg">Carer Visit</span>
                                </div>
                                <div class="flex bg-gray-200/50 p-1 rounded-xl w-full sm:w-auto">
                                    <label class="cursor-pointer flex-1">
                                        <input type="checkbox" id="carer_visit" class="peer hidden">
                                        <div class="text-center px-4 py-1.5 lg:py-2 text-sm lg:text-base font-bold text-gray-500 rounded-lg peer-checked:bg-white peer-checked:text-brand-600 peer-checked:shadow-sm transition-all relative z-10">Visited</div>
                                    </label>
                                    <label class="cursor-pointer flex-1">
                                        <input type="checkbox" id="carer_visit_missed" class="peer hidden">
                                        <div class="text-center px-4 py-1.5 lg:py-2 text-sm lg:text-base font-bold text-gray-500 rounded-lg peer-checked:bg-white peer-checked:text-red-500 peer-checked:shadow-sm transition-all relative z-10">Missed</div>
                                    </label>
                                </div>
                            </div>

                            <!-- Meals -->
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 lg:p-5 bg-gray-50 border border-gray-100 rounded-2xl gap-4 hover:bg-gray-100/50 transition-colors">
                                <div class="flex items-center gap-3 lg:gap-4">
                                    <div class="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg"><i class="fa-solid fa-utensils"></i></div>
                                    <span class="font-bold text-gray-700 lg:text-lg">Meals</span>
                                </div>
                                <div class="flex bg-gray-200/50 p-1 rounded-xl w-full sm:w-auto">
                                    <label class="cursor-pointer flex-1">
                                        <input type="checkbox" id="meal_eaten" class="peer hidden">
                                        <div class="text-center px-4 py-1.5 lg:py-2 text-sm lg:text-base font-bold text-gray-500 rounded-lg peer-checked:bg-white peer-checked:text-emerald-600 peer-checked:shadow-sm transition-all relative z-10">Eaten</div>
                                    </label>
                                    <label class="cursor-pointer flex-1">
                                        <input type="checkbox" id="meal_missed" class="peer hidden">
                                        <div class="text-center px-4 py-1.5 lg:py-2 text-sm lg:text-base font-bold text-gray-500 rounded-lg peer-checked:bg-white peer-checked:text-red-500 peer-checked:shadow-sm transition-all relative z-10">Didn't eat</div>
                                    </label>
                                </div>
                            </div>

                            <!-- Medication -->
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 lg:p-5 bg-gray-50 border border-gray-100 rounded-2xl gap-4 hover:bg-gray-100/50 transition-colors">
                                <div class="flex items-center gap-3 lg:gap-4">
                                    <div class="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-lg"><i class="fa-solid fa-pills"></i></div>
                                    <span class="font-bold text-gray-700 lg:text-lg">Medication</span>
                                </div>
                                <div class="flex bg-gray-200/50 p-1 rounded-xl w-full sm:w-auto">
                                    <label class="cursor-pointer flex-1">
                                        <input type="checkbox" id="medication_taken" class="peer hidden">
                                        <div class="text-center px-4 py-1.5 lg:py-2 text-sm lg:text-base font-bold text-gray-500 rounded-lg peer-checked:bg-white peer-checked:text-purple-600 peer-checked:shadow-sm transition-all relative z-10">Taken</div>
                                    </label>
                                    <label class="cursor-pointer flex-1">
                                        <input type="checkbox" id="medication_missed" class="peer hidden">
                                        <div class="text-center px-4 py-1.5 lg:py-2 text-sm lg:text-base font-bold text-gray-500 rounded-lg peer-checked:bg-white peer-checked:text-red-500 peer-checked:shadow-sm transition-all relative z-10">Missed</div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Notes Output -->
                        <div class="flex flex-col h-full lg:mt-2">
                            <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Notes (Optional)</h3>
                            <textarea id="notes" rows="3" placeholder="Add any details or observations..." class="w-full px-4 lg:px-5 py-3 lg:py-4 bg-gray-50/50 border border-gray-200 rounded-2xl mb-5 focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium placeholder-gray-400 resize-none transition-shadow flex-grow"></textarea>
                            
                            <button type="submit" class="w-full bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 text-white text-lg font-bold py-4 rounded-2xl shadow-lg shadow-brand-500/30 transition-all hover:shadow-xl hover:shadow-brand-500/40 active:scale-[0.98] mt-auto">
                                Submit Update
                            </button>
                        </div>
                    </div>

                </form>
            </div>
        </div>
    `;

    // Fetch latest data to pre-fill
    let latestData = [];
    try {
        const res = await apiCall('updates/latest');
        if (res.latest_updates) latestData = res.latest_updates;
    } catch (e) { }

    const selectWellbeing = (id) => {
        document.getElementById('wb_good').checked = false;
        document.getElementById('wb_okay').checked = false;
        document.getElementById('wb_concern').checked = false;
        document.querySelectorAll('.status-radio').forEach(r => r.classList.remove('border-emerald-200', 'border-amber-200', 'border-red-200', 'ring-4', 'ring-emerald-100', 'ring-amber-100', 'ring-red-100', 'bg-white'));

        const el = document.getElementById(id);
        if (!el) return;
        el.checked = true;
        const parent = el.closest('.status-radio');
        parent.classList.add('bg-white');

        if (id === 'wb_good') parent.classList.add('border-emerald-200', 'ring-4', 'ring-emerald-100');
        if (id === 'wb_okay') parent.classList.add('border-amber-200', 'ring-4', 'ring-amber-100');
        if (id === 'wb_concern') parent.classList.add('border-red-200', 'ring-4', 'ring-red-100');
    };

    const populateForm = (loId) => {
        const latest = latestData.find(u => u.loved_one_id == loId);

        // Ensure accurate check state of Loved One Radio manually if needed
        const loRadio = document.querySelector(`input[name="loved_one_id"][value="${loId}"]`);
        if (loRadio) loRadio.checked = true;

        // Reset form checkboxes first
        document.getElementById('carer_visit').checked = false;
        document.getElementById('carer_visit_missed').checked = false;
        document.getElementById('meal_eaten').checked = false;
        document.getElementById('meal_missed').checked = false;
        document.getElementById('medication_taken').checked = false;
        document.getElementById('medication_missed').checked = false;

        if (latest) {
            // Setup previously recorded options
            if (latest.wellbeing === 'Good') { selectWellbeing('wb_good'); }
            else if (latest.wellbeing === 'Okay') { selectWellbeing('wb_okay'); }
            else if (latest.wellbeing === 'Concern') { selectWellbeing('wb_concern'); }

            document.getElementById('carer_visit').checked = latest.carer_visit == 1;
            document.getElementById('carer_visit_missed').checked = latest.carer_visit == 0;

            document.getElementById('meal_eaten').checked = latest.meal_eaten == 1;
            document.getElementById('meal_missed').checked = latest.meal_eaten == 0;

            document.getElementById('medication_taken').checked = latest.medication_taken == 1;
            document.getElementById('medication_missed').checked = latest.medication_taken == 0;

            // clear notes because new update means new notes
            document.getElementById('notes').value = '';
        } else {
            selectWellbeing('wb_good');
        }
    };

    // Track explicit actions for activity logging
    const actionedItems = {
        wellbeing: false, carer_visit: false, meal_eaten: false, medication_taken: false
    };

    // Exclusive Checkbox Behaviors for Pairs
    const togglePairs = (id1, id2, itemKey) => {
        const cb1 = document.getElementById(id1);
        const cb2 = document.getElementById(id2);
        cb1.addEventListener('change', () => { if (cb1.checked) cb2.checked = false; actionedItems[itemKey] = true; });
        cb2.addEventListener('change', () => { if (cb2.checked) cb1.checked = false; actionedItems[itemKey] = true; });
    };

    togglePairs('carer_visit', 'carer_visit_missed', 'carer_visit');
    togglePairs('meal_eaten', 'meal_missed', 'meal_eaten');
    togglePairs('medication_taken', 'medication_missed', 'medication_taken');

    // Wellbeing face clicks
    document.querySelectorAll('.status-radio').forEach(label => {
        label.addEventListener('click', (e) => {
            e.preventDefault();
            const cb = label.querySelector('input');
            selectWellbeing(cb.id);
            actionedItems.wellbeing = true;
        });
    });

    // Loved one change
    document.getElementById('radio-group-lovedone').addEventListener('change', (e) => {
        document.querySelectorAll('.lo-radio').forEach(l => {
            l.className = "lo-radio flex-1 min-w-[120px] lg:min-w-[180px] max-w-[260px] text-center p-3 lg:p-6 border-2 border-gray-100 rounded-xl lg:rounded-2xl cursor-pointer hover:bg-gray-50 lg:hover:shadow-md transition-all bg-white lg:shadow-sm";
        });
        e.target.closest('label').className = "lo-radio flex-1 min-w-[120px] lg:min-w-[180px] max-w-[260px] text-center p-3 lg:p-6 border-2 border-brand-500 rounded-xl lg:rounded-2xl cursor-pointer hover:bg-gray-50 lg:hover:shadow-md transition-all bg-brand-50 ring-4 ring-brand-50 lg:ring-brand-50/50 lg:shadow-md";
        populateForm(e.target.value);
        // Reset action tracking on loved one switch
        Object.keys(actionedItems).forEach(k => actionedItems[k] = false);
    });

    // Pre-populate on initial render
    if (state.currentLovedOneId) {
        populateForm(state.currentLovedOneId);
    } else if (state.lovedOnes.length > 0) {
        populateForm(state.lovedOnes[0].id);
    }

    document.getElementById('add-update-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        let selectedWB = null;
        if (document.getElementById('wb_good').checked) selectedWB = 'Good';
        if (document.getElementById('wb_okay').checked) selectedWB = 'Okay';
        if (document.getElementById('wb_concern').checked) selectedWB = 'Concern';

        const data = {
            loved_one_id: document.querySelector('input[name="loved_one_id"]:checked').value,
            wellbeing: selectedWB,
            carer_visit: document.getElementById('carer_visit').checked,
            meal_eaten: document.getElementById('meal_eaten').checked,
            medication_taken: document.getElementById('medication_taken').checked,
            notes: document.getElementById('notes').value,
            actioned_items: actionedItems
        };

        if (!data.wellbeing) {
            showToast('Please select wellbeing status', 'error');
            return;
        }

        try {
            await apiCall('updates/add', 'POST', data);
            showToast('Update logged successfully!');
            setState('currentLovedOneId', data.loved_one_id);
            navigate('dashboard');
        } catch (e) { }
    });
}
