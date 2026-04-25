document.addEventListener('DOMContentLoaded', () => {

    // --- Helper Function: Show Loading on Button ---
    const setButtonLoading = (button, isLoading) => {
        if (isLoading) {
            button.classList.add('btn-loading');
            button.disabled = true;
        } else {
            button.classList.remove('btn-loading');
            button.disabled = false;
        }
    };

    // Initial loading timer - show splash screen then login
    setTimeout(() => {
        showScreen('login-screen');
    }, 2000);

    // --- SIGNUP LOGIC ---
    const signupForm = document.getElementById('signupForm');

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Check if registration is allowed
            if (!SettingsManager.canStudentRegister()) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('❌ Student registration is currently disabled by the administrator.');
                } else {
                    alert('❌ Student registration is currently disabled by the administrator.');
                }
                return;
            }

            const btn = document.getElementById('signupBtn') || signupForm.querySelector('button[type="submit"]');
            const email = document.getElementById('s-email').value.trim();
            const password = document.getElementById('s-password').value.trim();
            const confirmPassword = document.getElementById('s-confirm').value.trim();

            // Basic validation
            if (!email || !password || !confirmPassword) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.warning('Please fill in all fields');
                } else {
                    alert('Please fill in all fields');
                }
                return;
            }

            // Prevent admin account from being created through signup
            if (email.toLowerCase() === 'admin') {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('The admin account cannot be created through signup. Please use the login form with your student credentials.');
                } else {
                    alert('The admin account cannot be created through signup. Please use the login form with your student credentials.');
                }
                return;
            }

            if (password !== confirmPassword) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('Passwords do not match');
                } else {
                    alert('Passwords do not match');
                }
                return;
            }

            if (password.length < 6) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('Password must be at least 6 characters');
                } else {
                    alert('Password must be at least 6 characters');
                }
                return;
            }

            setButtonLoading(btn, true);

            // Check if email already exists
            let users = [];
            try {
                const savedUsers = localStorage.getItem('welsu_users');
                users = savedUsers ? JSON.parse(savedUsers) : [];
            } catch (error) {
                console.error('Error reading users from localStorage:', error);
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('Error accessing storage. Please try again.');
                } else {
                    alert('Error accessing storage. Please try again.');
                }
                setButtonLoading(btn, false);
                return;
            }

            if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.warning('Email already registered. Please log in instead.');
                } else {
                    alert('Email already registered. Please log in instead.');
                }
                setButtonLoading(btn, false);
                return;
            }

            // Save user to localStorage
            try {
                users.push({ 
                    email: email.toLowerCase(), 
                    password: password, 
                    createdAt: new Date().toISOString() 
                });
                localStorage.setItem('welsu_users', JSON.stringify(users));
                console.log('Account created successfully:', email);
                
                // Save current logged in user as student by default
                localStorage.setItem('currentUser', JSON.stringify({ 
                    email: email.toLowerCase(),
                    role: 'student',
                    createdAt: new Date().toISOString()
                }));
                
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.success('Account created successfully! You are now logged in.');
                } else {
                    alert('Account created successfully! You are now logged in.');
                }
                setButtonLoading(btn, false);
                showScreen('student-screen');
            } catch (error) {
                console.error('Error saving account:', error);
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('Error creating account. Please check your browser storage settings.');
                } else {
                    alert('Error creating account. Please check your browser storage settings.');
                }
                setButtonLoading(btn, false);
            }
        });
    }

    // --- LOGIN LOGIC ---
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const btn = document.getElementById('loginBtn') || loginForm.querySelector('button[type="submit"]');
            setButtonLoading(btn, true);

            const email = document.getElementById('l-email').value.trim();
            const password = document.getElementById('l-password').value.trim();

            // Basic validation
            if (!email || !password) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.warning('Please fill in all fields');
                } else {
                    alert('Please fill in all fields');
                }
                setButtonLoading(btn, false);
                return;
            }

            let users = [];
            try {
                const savedUsers = localStorage.getItem('welsu_users');
                users = savedUsers ? JSON.parse(savedUsers) : [];
                console.log('Registered users:', users);
            } catch (error) {
                console.error('Error reading users:', error);
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('Error accessing storage. Please try again.');
                } else {
                    alert('Error accessing storage. Please try again.');
                }
                setButtonLoading(btn, false);
                return;
            }

            // Check if it's admin login
            if (email.toLowerCase() === 'admin' && password === 'admin') {
                console.log('Admin login successful');
                // Save admin user
                localStorage.setItem('currentUser', JSON.stringify({ email: 'admin', userType: 'admin', name: 'Administrator' }));
                btn.textContent = 'Admin Logged In! Redirecting...';

                setTimeout(() => {
                    window.location.href = 'Home.html';
                }, 1500);
                return;
            }

            // Check if email exists in registered student accounts
            const emailExists = users.find(u => u.email.toLowerCase() === email.toLowerCase());

            setTimeout(() => {
                if (!emailExists) {
                    console.log('Login failed - email not registered');
                    if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                        notificationSystem.error("Email not found! You don't have an account. Please sign up to create one.");
                    } else {
                        alert("Email not found! You don't have an account. Please sign up to create one.");
                    }
                    setButtonLoading(btn, false);
                    return;
                }

                // Email exists, now verify password
                const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

                if (user) {
                    console.log('Login successful:', email);
                    
                    // Check if student has completed their profile
                    const userProfiles = JSON.parse(localStorage.getItem('welsu_profiles')) || {};
                    const profileCompleted = userProfiles[user.email.toLowerCase()];
                    
                    // Save current logged in user as student with name if available
                    const userData = { 
                        email: user.email, 
                        userType: 'student'
                    };
                    
                    // Add name if profile is completed
                    if (profileCompleted && profileCompleted.fullname) {
                        userData.name = profileCompleted.fullname;
                    }
                    
                    localStorage.setItem('currentUser', JSON.stringify(userData));
                    
                    btn.textContent = 'Logged in! Redirecting...';
                    
                    // If profile not completed, go to personal page. Otherwise, go to student page.
                    const redirectPage = profileCompleted ? 'student.html' : 'personal.html';
                    
                    setTimeout(() => {
                        window.location.href = redirectPage;
                    }, 1500);
                } else {
                    console.log('Login failed - incorrect password');
                    if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                        notificationSystem.error("Incorrect password! Please check your password and try again.");
                    } else {
                        alert("Incorrect password! Please check your password and try again.");
                    }
                    setButtonLoading(btn, false);
                }
            }, 1500);
        });
    }
});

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