import { apiCall } from '../core/api.js';
import { navigate } from '../core/router.js';
import { state, setState } from '../core/state.js';
import { showToast } from '../components/Toast.js';
import { loadLovedOnes } from '../main.js';

export async function renderProfile(container) {
    let listHtml = `
        <div class="p-5 animate-slide-in">
            <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 px-2">Family Members Being Cared For</h3>
            <div class="space-y-3 mb-8">
    `;

    if (state.lovedOnes.length > 0) {
        state.lovedOnes.forEach(lo => {
            listHtml += `
                <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer edit-lo-btn" data-id="${lo.id}">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xl shadow-inner">
                             ${lo.photo ? `<img src="${lo.photo}" class="w-full h-full object-cover rounded-full">` : `<i class="fa-regular fa-user"></i>`}
                        </div>
                        <div>
                            <h4 class="font-bold text-gray-800 text-lg">${lo.name} <span class="text-brand-500 text-sm ml-1 font-semibold">(${lo.relationship || 'Loved One'})</span></h4>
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
            
            <button id="add-lo-btn-profile" class="w-full bg-white border-2 border-dashed border-gray-300 text-gray-600 py-4 rounded-2xl font-semibold hover:border-brand-500 hover:text-brand-600 hover:bg-brand-50 transition-all flex items-center justify-center gap-2">
                <i class="fa-solid fa-plus"></i> Add New Loved One
            </button>

            <!-- Settings Area Placeholder -->
            <div class="mt-10 mb-4 px-2">
                 <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Account</h3>
                 <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div class="p-4 flex items-center gap-4 border-b border-gray-50">
                        <div class="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex justify-center items-center"><i class="fa-solid fa-user-circle text-xl"></i></div>
                        <div>
                            <p class="font-bold text-gray-800">${state.currentUser?.name}</p>
                            <p class="text-xs text-gray-500">${state.currentUser?.role} Member</p>
                        </div>
                    </div>
                    <button class="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors border-b border-gray-50" onclick="alert('Inviting features coming soon.')">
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

    container.innerHTML = listHtml;

    document.querySelectorAll('.edit-lo-btn').forEach(btn => {
        btn.addEventListener('click', (e) => editLovedOne(e.currentTarget.dataset.id, container));
    });

    document.getElementById('add-lo-btn-profile').addEventListener('click', () => editLovedOne(null, container));
}

function editLovedOne(id = null, container) {
    let lo = id ? state.lovedOnes.find(l => l.id == id) : {};
    const isNew = !id;

    const header = document.getElementById('header');
    const headerTitle = document.getElementById('header-title');
    headerTitle.textContent = isNew ? 'Add Loved One' : 'Edit Profile';

    const oldHeaderHtml = header.innerHTML;
    header.innerHTML = `
        <button id="header-back-btn" class="text-brand-600 text-lg flex items-center gap-1 active:scale-95 transition-transform"><i class="fa-solid fa-chevron-left"></i></button>
        <h1 class="text-xl font-bold text-gray-800">${isNew ? 'New Loved One' : 'Edit Profile'}</h1>
        <div class="w-6"></div> <!-- Spacer -->
    `;

    const restoreHeaderAndProfile = () => {
        header.innerHTML = oldHeaderHtml;
        headerTitle.textContent = 'Loved One Profiles';
        document.getElementById('logout-btn')?.addEventListener('click', async () => {
            await apiCall('auth/logout', 'POST');
            navigate('login');
        });
        renderProfile(container);
    };

    document.getElementById('header-back-btn').addEventListener('click', restoreHeaderAndProfile);

    container.innerHTML = `
        <div class="p-5 animate-slide-in pb-24">
            <form id="lo-form" class="space-y-6">
                <input type="hidden" id="lo-id" value="${lo.id || ''}">
                <input type="hidden" id="lo-photo-base64" value="">
                
                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                    <div class="relative w-28 h-28 mb-1 group">
                        <div id="photo-preview-container" class="w-full h-full rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 overflow-hidden cursor-pointer hover:bg-gray-100 transition-colors shadow-inner">
                            ${lo.photo ? `<img src="${lo.photo}" class="w-full h-full object-cover">` : `<i class="fa-solid fa-camera text-2xl mb-1 mt-1"></i><span class="text-[10px] font-bold uppercase tracking-wider">Add Photo</span>`}
                        </div>
                        <div class="absolute bottom-0 right-0 w-8 h-8 bg-brand-600 rounded-full border-2 border-white flex items-center justify-center text-white shadow-md pointer-events-none">
                            <i class="fa-solid fa-pen text-xs"></i>
                        </div>
                        <input type="file" id="lo-photo-input" class="hidden" accept="image/*">
                    </div>
                </div>

                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                    <h4 class="font-bold text-gray-800 border-b border-gray-100 pb-2 mb-4">Basic Information</h4>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Full Name *</label>
                        <input type="text" id="lo-name" required value="${lo.name || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Relationship to You *</label>
                        <select id="lo-relationship" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium text-gray-700">
                            <option value="Mom" ${lo.relationship === 'Mom' ? 'selected' : ''}>Mom</option>
                            <option value="Dad" ${lo.relationship === 'Dad' ? 'selected' : ''}>Dad</option>
                            <option value="Grandpa" ${lo.relationship === 'Grandpa' ? 'selected' : ''}>Grandpa</option>
                            <option value="Grandma" ${lo.relationship === 'Grandma' ? 'selected' : ''}>Grandma</option>
                            <option value="Husband" ${lo.relationship === 'Husband' ? 'selected' : ''}>Husband</option>
                            <option value="Wife" ${lo.relationship === 'Wife' ? 'selected' : ''}>Wife</option>
                            <option value="Other" ${(!lo.relationship || lo.relationship === 'Other') ? 'selected' : ''}>Other</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Date of Birth</label>
                        <input type="date" id="lo-dob" value="${lo.dob || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors text-gray-700 font-medium">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                        <textarea id="lo-address" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium">${lo.address || ''}</textarea>
                    </div>
                </div>

                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                    <h4 class="font-bold text-brand-600 flex items-center gap-2 border-b border-gray-100 pb-2 mb-4"><i class="fa-solid fa-stethoscope"></i> Medical Profile</h4>
                    
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">GP Details</label>
                        <textarea id="lo-gp" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium" placeholder="Dr. Smith - 555-0100">${lo.gp_details || ''}</textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-1">Medicare Number</label>
                            <input type="text" id="lo-medicare" value="${lo.medicare_number || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-1">Insurance</label>
                            <input type="text" id="lo-insurance" value="${lo.insurance || ''}" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium">
                        </div>
                    </div>
                </div>

                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4 shadow-red-500/5">
                    <h4 class="font-bold text-red-500 flex items-center gap-2 border-b border-gray-100 pb-2 mb-4"><i class="fa-solid fa-triangle-exclamation"></i> Emergency Info</h4>
                    
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Medical Conditions</label>
                        <textarea id="lo-conditions" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium" placeholder="E.g. Hypertension, Diabetes">${lo.conditions || ''}</textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Allergies</label>
                        <textarea id="lo-allergies" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium">${lo.allergies || ''}</textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Current Medications</label>
                        <textarea id="lo-medications" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium">${lo.medications || ''}</textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Other Notes</label>
                        <textarea id="lo-notes" rows="2" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none focus:bg-white transition-colors font-medium">${lo.notes || ''}</textarea>
                    </div>
                </div>

                <div class="sticky bottom-16 z-50 pt-2 pb-6 flex flex-col gap-3 bg-gray-50/90 backdrop-blur pb-env">
                    <button type="submit" class="w-full bg-brand-600 text-white font-bold text-lg py-4 rounded-2xl hover:bg-brand-700 shadow-xl shadow-brand-500/30 active:scale-95 transition-transform">
                        Save Profile
                    </button>
                    ${!isNew ? `<button type="button" id="delete-lo-btn" class="w-full bg-white text-red-500 font-bold text-lg py-4 rounded-2xl hover:bg-red-50 border border-red-200 shadow-sm active:scale-95 transition-transform">Delete Loved One</button>` : ''}
                </div>
            </form>
        </div>
    `;

    document.getElementById('photo-preview-container').addEventListener('click', () => {
        document.getElementById('lo-photo-input').click();
    });

    document.getElementById('lo-photo-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                document.getElementById('lo-photo-base64').value = evt.target.result;
                const container = document.getElementById('photo-preview-container');
                container.innerHTML = `<img src="${evt.target.result}" class="w-full h-full object-cover">`;
                container.classList.remove('border-dashed', 'border-gray-300');
            };
            reader.readAsDataURL(file);
        }
    });

    document.getElementById('lo-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            id: document.getElementById('lo-id').value,
            name: document.getElementById('lo-name').value,
            relationship: document.getElementById('lo-relationship').value,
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

        const photoB64 = document.getElementById('lo-photo-base64').value;
        if (photoB64) {
            data.photo = photoB64;
        }

        try {
            const endpoint = data.id ? 'loved_ones/update' : 'loved_ones/add';
            await apiCall(endpoint, 'POST', data);
            showToast('Profile saved successfully!');
            await loadLovedOnes();
            restoreHeaderAndProfile();
        } catch (e) { }
    });

    const deleteBtn = document.getElementById('delete-lo-btn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', async () => {
            if (confirm('Are you sure you want to delete this loved one? All related updates and activities will also be lost.')) {
                try {
                    await apiCall('loved_ones/delete', 'POST', { id: lo.id });
                    showToast('Loved One profile deleted', 'success');
                    setState('currentLovedOneId', null); // clear selection
                    await loadLovedOnes();
                    restoreHeaderAndProfile();
                } catch (e) {
                    showToast('Failed to delete loved one', 'error');
                }
            }
        });
    }
}
