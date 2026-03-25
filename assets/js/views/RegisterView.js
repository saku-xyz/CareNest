import { apiCall } from '../core/api.js';
import { navigate } from '../core/router.js';
import { setState } from '../core/state.js';
import { showToast } from '../components/Toast.js';

export function renderRegister(container) {
    container.innerHTML = `
        <div class="fixed inset-0 z-[100] w-screen h-screen flex flex-col justify-center items-center bg-gray-50 overflow-x-hidden overflow-y-auto px-6 py-6 no-scrollbar">
            
            <!-- Enhanced Abstract Background Shapes matching logo colors -->
            <div class="absolute top-[-10%] right-[-10%] w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-amber-400 rounded-full mix-blend-multiply filter blur-[80px] md:blur-[120px] opacity-60 animate-pulse" style="animation-duration: 4s;"></div>
            <div class="absolute bottom-[-10%] left-[-10%] w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-cyan-400 rounded-full mix-blend-multiply filter blur-[80px] md:blur-[120px] opacity-60 animate-pulse" style="animation-duration: 5s;"></div>
            <div class="absolute top-[40%] right-[20%] w-[200px] md:w-[400px] h-[200px] md:h-[400px] bg-brand-400 rounded-full mix-blend-multiply filter blur-[80px] md:blur-[120px] opacity-40"></div>

            <div class="w-full max-w-md z-10 animate-slide-up my-auto">
                
                <!-- Logo & Heading -->
                <div class="text-center mb-8 mt-4">
                    <img src="assets/img/logo.png" alt="CareNest Logo" class="w-20 h-20 mx-auto mb-4 object-contain drop-shadow-md">
                    <h1 class="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-amber-500 tracking-tight">CareNest</h1>
                </div>
                
                <!-- Register Form -->
                <form id="register-form" class="space-y-4 bg-white p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100">
                    <h2 class="text-xl font-bold text-gray-800 mb-6 text-center">Create Account</h2>
                    
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <i class="fa-solid fa-user text-gray-400 mt-1"></i>
                        </div>
                        <input type="text" id="reg-name" required placeholder="Full Name" 
                            class="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 shadow-sm transition-all focus:shadow-md outline-none font-medium">
                    </div>

                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <i class="fa-solid fa-envelope text-gray-400 mt-1"></i>
                        </div>
                        <input type="email" id="reg-email" required placeholder="Email Address" 
                            class="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 shadow-sm transition-all focus:shadow-md outline-none font-medium">
                    </div>
                    
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <i class="fa-solid fa-lock text-gray-400 mt-1"></i>
                        </div>
                        <input type="password" id="reg-password" required placeholder="Password" 
                            class="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 shadow-sm transition-all focus:shadow-md outline-none font-medium">
                    </div>
                    
                    <button type="submit" 
                        class="w-full bg-gradient-to-r from-amber-500 to-cyan-500 text-white font-bold text-lg py-4 rounded-2xl shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 active:scale-[0.98] transition-all outline-none mt-4">
                        Sign Up
                    </button>
                    
                    <p class="text-center mt-6 text-sm text-gray-600 font-medium pt-2">
                        Already have an account? 
                        <span id="to-login" class="text-cyan-600 hover:text-amber-600 font-bold cursor-pointer transition-colors px-1">Log In</span>
                    </p>
                </form>
            </div>
        </div>
    `;

    document.getElementById('to-login').addEventListener('click', () => navigate('login'));

    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        try {
            await apiCall('auth/register', 'POST', { name, email, password });
            showToast('Account created successfully!');
            const res = await apiCall('auth/me');
            setState('currentUser', res.user);
            navigate('profile'); // Let them create their first loved one
        } catch (e) { }
    });
}
