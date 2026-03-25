import { apiCall } from '../core/api.js';
import { navigate } from '../core/router.js';
import { state, setState } from '../core/state.js';
import { loadLovedOnes } from '../main.js';

export function renderLogin(container) {
    container.innerHTML = `
        <div class="fixed inset-0 z-[100] w-screen h-screen flex flex-col justify-center items-center bg-gray-50 overflow-hidden px-6">
            
            <!-- Enhanced Abstract Background Shapes matching logo colors -->
            <div class="absolute top-[-10%] left-[-10%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-cyan-400 rounded-full mix-blend-multiply filter blur-[80px] md:blur-[120px] opacity-60 animate-pulse" style="animation-duration: 4s;"></div>
            <div class="absolute bottom-[-10%] right-[-10%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-amber-400 rounded-full mix-blend-multiply filter blur-[80px] md:blur-[120px] opacity-60 animate-pulse" style="animation-duration: 5s;"></div>
            <div class="absolute top-[30%] left-[20%] w-[200px] md:w-[300px] h-[200px] md:h-[300px] bg-brand-400 rounded-full mix-blend-multiply filter blur-[80px] md:blur-[120px] opacity-40"></div>

            <div class="w-full max-w-md z-10 animate-slide-up">
                
                <!-- Logo & Heading -->
                <div class="text-center mb-10">
                    <img src="assets/img/logo.png" alt="CareNest Logo" class="w-24 h-24 mx-auto mb-6 object-contain drop-shadow-md">
                    <h1 class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-amber-500 tracking-tight mb-2">CareNest</h1>
                    <p class="text-gray-500 font-medium tracking-wide">Coordinate care with love.</p>
                </div>
                
                <!-- Login Form -->
                <form id="login-form" class="space-y-5 bg-white p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100">
                    <h2 class="text-xl font-bold text-gray-800 mb-6 text-center">Welcome Back</h2>
                    
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <i class="fa-solid fa-envelope text-gray-400"></i>
                        </div>
                        <input type="email" id="login-email" required placeholder="Email Address" 
                            class="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 shadow-sm transition-all focus:shadow-md outline-none font-medium">
                    </div>
                    
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <i class="fa-solid fa-lock text-gray-400"></i>
                        </div>
                        <input type="password" id="login-password" required placeholder="Password" 
                            class="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 shadow-sm transition-all focus:shadow-md outline-none font-medium">
                    </div>
                    
                    <button type="submit" 
                        class="w-full bg-gradient-to-r from-cyan-500 to-amber-500 text-white font-bold text-lg py-4 rounded-2xl shadow-lg shadow-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/40 active:scale-[0.98] transition-all outline-none mt-2">
                        Sign In
                    </button>
                    
                    <p class="text-center mt-6 text-sm text-gray-600 font-medium pt-2">
                        New to CareNest? 
                        <span id="to-register" class="text-amber-600 hover:text-cyan-600 font-bold cursor-pointer transition-colors px-1">Sign Up</span>
                    </p>
                </form>
            </div>
        </div>
    `;

    document.getElementById('to-register').addEventListener('click', () => navigate('register'));

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        try {
            const res = await apiCall('auth/login', 'POST', { email, password });
            setState('currentUser', res.user);
            await loadLovedOnes();
            navigate('dashboard');
        } catch (e) {
            // Error is handled by apiCall
        }
    });
}
