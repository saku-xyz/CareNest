export function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-gray-800' : 'bg-red-500';
    toast.className = `px-4 py-3 rounded-xl shadow-lg text-white font-medium text-sm animate-slide-in pointer-events-auto ${bgClass}`;
    toast.textContent = message;

    const container = document.getElementById('toast-container');
    if (container) {
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}
