// Initial loading timer - show splash screen then login
setTimeout(() => {
    showScreen('login-screen');
}, 2000);

// Simple function to switch screens
function showScreen(screenId) {
    // Hide all screens
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));
    
    // Show target screen
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add('active');
    }
}
