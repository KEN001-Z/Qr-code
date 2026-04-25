document.addEventListener('DOMContentLoaded', () => {
    const profileForm = document.getElementById('profileForm');
    const successOverlay = document.getElementById('success-overlay');
    const submitBtn = document.getElementById('submitBtn');

    // Check if user is logged in and verify session is valid
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser || !currentUser.email) {
        if (typeof notificationSystem !== 'undefined' && notificationSystem) {
            notificationSystem.error('You must be logged in to access this page');
        } else {
            alert('You must be logged in to access this page');
        }
        window.location.href = 'index.html';
        throw new Error('User not authenticated');
    }

    // Verify user exists in registered users
    const savedUsers = JSON.parse(localStorage.getItem('welsu_users')) || [];
    const userExists = savedUsers.find(u => u.email.toLowerCase() === currentUser.email.toLowerCase());

    if (!userExists) {
        if (typeof notificationSystem !== 'undefined' && notificationSystem) {
            notificationSystem.error('Your session is invalid. Please log in again.');
        } else {
            alert('Your session is invalid. Please log in again.');
        }
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
        throw new Error('User session validation failed');
    }

    // Check if user has already completed their profile
    const userProfiles = JSON.parse(localStorage.getItem('welsu_profiles')) || {};
    const userProfile = userProfiles[currentUser.email.toLowerCase()];

    if (userProfile) {
        console.log('User profile already completed. Redirecting to student page...');
        // Profile already completed, redirect to student page
        window.location.href = 'student.html';
        throw new Error('Profile already completed');
    }

    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get form data
            const fullname = document.getElementById('fullname').value.trim();
            const dob = document.getElementById('dob').value;
            const gender = document.getElementById('gender').value;
            const bio = document.getElementById('bio').value.trim();
            const phone = document.getElementById('phone').value.trim();

            // Validate all fields
            if (!fullname || !dob || !gender || !phone) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.warning('Please fill in all required fields');
                } else {
                    alert('Please fill in all required fields');
                }
                return;
            }

            // Show loading state
            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving Profile...';

            // Get current user from localStorage
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            
            if (!currentUser || !currentUser.email) {
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('User session not found. Please sign up again.');
                } else {
                    alert('User session not found. Please sign up again.');
                }
                window.location.href = 'index.html';
                return;
            }

            // Save profile data to localStorage
            try {
                const userProfiles = JSON.parse(localStorage.getItem('welsu_profiles')) || {};
                // Use lowercase email as key for consistency
                const emailKey = currentUser.email.toLowerCase();
                userProfiles[emailKey] = {
                    fullname,
                    dob,
                    gender,
                    bio,
                    phone,
                    email: currentUser.email,
                    completedAt: new Date().toISOString()
                };
                localStorage.setItem('welsu_profiles', JSON.stringify(userProfiles));
                console.log('Profile saved successfully for:', emailKey);

                // Update current user with name
                localStorage.setItem('currentUser', JSON.stringify({ 
                    email: currentUser.email,
                    name: fullname,
                    userType: 'student' 
                }));

                // Show success overlay
                successOverlay.classList.remove('overlay-hidden');
                successOverlay.classList.add('overlay-visible');

                // Reset button after showing overlay
                setTimeout(() => {
                    successOverlay.classList.remove('overlay-visible');
                    successOverlay.classList.add('overlay-hidden');
                    
                    // Clear the form
                    profileForm.reset();
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Complete Setup';
                    
                    // Show completion message and redirect to student page
                    if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                        notificationSystem.success('Profile completed successfully! Welcome to Attendify.');
                    } else {
                        alert('Profile completed successfully! Welcome to Attendify.');
                    }
                    
                    // Redirect to student page
                    window.location.href = 'student.html';
                }, 3000);
            } catch (error) {
                console.error('Error saving profile:', error);
                if (typeof notificationSystem !== 'undefined' && notificationSystem) {
                    notificationSystem.error('Error saving profile. Please try again.');
                } else {
                    alert('Error saving profile. Please try again.');
                }
                submitBtn.disabled = false;
                submitBtn.textContent = 'Complete Setup';
            }
        });
    }
});