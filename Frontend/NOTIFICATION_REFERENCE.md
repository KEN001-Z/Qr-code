# Notification System - Quick Code Reference

## Basic Notifications

### Success Notification
```javascript
notificationSystem.success('Profile updated successfully!');
```
**Use for:** Completed actions, successful operations, form submissions

### Error Notification  
```javascript
notificationSystem.error('Failed to save settings. Please try again.');
```
**Use for:** Failed operations, validation errors, server errors

### Warning Notification
```javascript
notificationSystem.warning('This action cannot be undone.');
```
**Use for:** Caution messages, destructive actions, important warnings

### Info Notification
```javascript
notificationSystem.info('System maintenance scheduled for tonight.');
```
**Use for:** General information, status updates, announcements

## Confirmation Dialogs

### Logout Confirmation
```javascript
function logout() {
    notificationSystem.confirm(
        'Logout',
        'Are you sure you want to logout?',
        'Logout',
        'Cancel'
    ).then(confirmed => {
        if (confirmed) {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
            notificationSystem.success('You have been logged out.');
        }
    });
}
```

### Delete Confirmation
```javascript
function deleteUser(userId) {
    notificationSystem.confirm(
        'Delete User',
        'Are you sure you want to delete this user? This action cannot be undone.',
        'Delete',
        'Keep'
    ).then(confirmed => {
        if (confirmed) {
            // Delete user logic
            notificationSystem.success('User deleted successfully.');
        }
    });
}
```

### Custom Confirmation
```javascript
notificationSystem.confirm(
    'Apply to All',
    'Do you want to apply this setting to all users?',
    'Apply',
    'No'
).then(confirmed => {
    if (confirmed) {
        applySettingToAllUsers();
    }
});
```

## Form Validation

### Validate Single Field
```javascript
function validateEmail(email) {
    if (!email) {
        notificationSystem.warning('Please enter an email address.');
        return false;
    }
    if (!email.includes('@')) {
        notificationSystem.error('Please enter a valid email address.');
        return false;
    }
    return true;
}
```

### Validate Complete Form
```javascript
function submitForm(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validate all fields
    if (!email || !password || !confirmPassword) {
        notificationSystem.warning('Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        notificationSystem.error('Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        notificationSystem.error('Password must be at least 6 characters');
        return;
    }
    
    // Form is valid - proceed
    saveForm();
}
```

## Settings Management

### Save Settings Success
```javascript
function saveSettings() {
    try {
        const settings = {
            theme: document.getElementById('theme').value,
            language: document.getElementById('language').value,
            notifications: document.getElementById('notifications').checked
        };
        
        localStorage.setItem('admin_settings', JSON.stringify(settings));
        notificationSystem.success('Settings saved successfully!');
    } catch (error) {
        notificationSystem.error('Failed to save settings. Please try again.');
    }
}
```

### Update System Settings
```javascript
function updateSystemName(newName) {
    if (!newName.trim()) {
        notificationSystem.warning('System name cannot be empty.');
        return;
    }
    
    try {
        const settings = JSON.parse(localStorage.getItem('admin_settings') || '{}');
        settings.systemName = newName;
        localStorage.setItem('admin_settings', JSON.stringify(settings));
        notificationSystem.success(`System name updated to "${newName}"`);
    } catch (error) {
        notificationSystem.error('Failed to update system name.');
    }
}
```

## Loading States

### Simple Loading
```javascript
async function fetchData() {
    notificationSystem.loading('Loading data...');
    
    try {
        const response = await fetch('/api/data');
        const data = await response.json();
        notificationSystem.success('Data loaded successfully!');
        return data;
    } catch (error) {
        notificationSystem.error('Failed to load data.');
        return null;
    }
}
```

### Loading with Progress
```javascript
async function processFile() {
    notificationSystem.loading('Processing file...');
    
    try {
        // Simulate processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        notificationSystem.success('File processed successfully!');
    } catch (error) {
        notificationSystem.error('Error processing file.');
    }
}
```

### Multiple Loading States
```javascript
async function syncData() {
    notificationSystem.loading('Syncing data...');
    
    try {
        await syncStep1();
        await syncStep2();
        await syncStep3();
        notificationSystem.success('All data synced successfully!');
    } catch (error) {
        notificationSystem.error('Sync failed. Please try again.');
    }
}
```

## Authentication

### Signup Success
```javascript
function handleSignup(email, password) {
    try {
        // Create account
        createAccount(email, password);
        notificationSystem.success('Account created! Logging you in...');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
    } catch (error) {
        notificationSystem.error('Failed to create account. Please try again.');
    }
}
```

### Login Error Handling
```javascript
function handleLogin(email, password) {
    try {
        const user = authenticateUser(email, password);
        
        if (!user) {
            notificationSystem.error('Invalid email or password.');
            return;
        }
        
        localStorage.setItem('currentUser', JSON.stringify(user));
        notificationSystem.success('Login successful!');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } catch (error) {
        notificationSystem.error('Login failed. Please try again.');
    }
}
```

## Data Operations

### Add Item
```javascript
function addItem(name) {
    if (!name.trim()) {
        notificationSystem.warning('Item name cannot be empty.');
        return;
    }
    
    try {
        // Add item logic
        notificationSystem.success(`"${name}" added successfully!`);
    } catch (error) {
        notificationSystem.error('Failed to add item.');
    }
}
```

### Update Item
```javascript
function updateItem(id, data) {
    notificationSystem.loading('Updating item...');
    
    try {
        // Update logic
        setTimeout(() => {
            notificationSystem.success('Item updated successfully!');
        }, 1500);
    } catch (error) {
        notificationSystem.error('Failed to update item.');
    }
}
```

### Delete Item
```javascript
function deleteItem(id) {
    notificationSystem.confirm(
        'Delete Item',
        'Are you sure you want to delete this item?',
        'Delete',
        'Keep'
    ).then(confirmed => {
        if (confirmed) {
            try {
                // Delete logic
                notificationSystem.success('Item deleted successfully!');
            } catch (error) {
                notificationSystem.error('Failed to delete item.');
            }
        }
    });
}
```

## Attendance Tracking

### Check-in Success
```javascript
function markAttendance() {
    try {
        recordAttendance();
        notificationSystem.success('✓ Attendance marked successfully!');
    } catch (error) {
        notificationSystem.error('Failed to mark attendance.');
    }
}
```

### QR Code Scanned
```javascript
function handleQRCodeScan(data) {
    notificationSystem.info('Processing QR code...');
    
    try {
        processQRCode(data);
        notificationSystem.success('QR code processed!');
    } catch (error) {
        notificationSystem.error('Invalid QR code.');
    }
}
```

## Profile Management

### Profile Update
```javascript
function updateProfile(profileData) {
    try {
        // Validation
        if (!profileData.fullname || !profileData.email) {
            notificationSystem.warning('Please fill in all required fields.');
            return;
        }
        
        // Update
        saveProfile(profileData);
        notificationSystem.success('Profile updated successfully!');
    } catch (error) {
        notificationSystem.error('Failed to update profile.');
    }
}
```

### Change Password
```javascript
function changePassword(oldPassword, newPassword, confirmPassword) {
    if (newPassword !== confirmPassword) {
        notificationSystem.error('New passwords do not match.');
        return;
    }
    
    if (newPassword.length < 6) {
        notificationSystem.error('Password must be at least 6 characters.');
        return;
    }
    
    try {
        updatePassword(oldPassword, newPassword);
        notificationSystem.success('Password changed successfully!');
    } catch (error) {
        notificationSystem.error('Failed to change password.');
    }
}
```

## Error Handling Patterns

### Try-Catch with Notifications
```javascript
try {
    // Operation
    doSomething();
    notificationSystem.success('Operation completed!');
} catch (error) {
    console.error(error);
    notificationSystem.error('An error occurred. Please try again.');
}
```

### Async-Await Pattern
```javascript
async function performAsyncAction() {
    try {
        notificationSystem.loading('Processing...');
        const result = await asyncFunction();
        notificationSystem.success('Success!');
        return result;
    } catch (error) {
        notificationSystem.error('Error: ' + error.message);
        return null;
    }
}
```

### Promise Pattern
```javascript
function performAction() {
    return new Promise((resolve, reject) => {
        notificationSystem.loading('Processing...');
        
        setTimeout(() => {
            if (Math.random() > 0.5) {
                notificationSystem.success('Success!');
                resolve();
            } else {
                notificationSystem.error('Failed!');
                reject();
            }
        }, 2000);
    });
}
```

## Notification Styling Tips

### Use Emojis for Visual Impact
```javascript
notificationSystem.success('✅ Operation completed successfully!');
notificationSystem.error('❌ Something went wrong!');
notificationSystem.warning('⚠️ Please review before proceeding!');
notificationSystem.info('ℹ️ This is important information!');
```

### Include Action Names
```javascript
notificationSystem.success('Settings saved successfully!');
notificationSystem.error('Failed to delete user.');
notificationSystem.warning('Profile picture upload cancelled.');
```

### Keep Messages Clear and Concise
```javascript
// ✅ Good
notificationSystem.success('Email updated successfully!');

// ❌ Avoid
notificationSystem.success('The email address in your profile has been successfully updated in the database.');
```

---

## Common Mistakes to Avoid

### ❌ Using alert() instead of notification system
```javascript
// Wrong
alert('Settings saved!');

// Correct
notificationSystem.success('Settings saved!');
```

### ❌ Forgetting .then() with confirm()
```javascript
// Wrong
const result = notificationSystem.confirm('Confirm?');
if (result) { }  // This won't work

// Correct
notificationSystem.confirm('Confirm?', 'Are you sure?').then(confirmed => {
    if (confirmed) { }
});
```

### ❌ Not handling errors
```javascript
// Wrong
try {
    saveData();
} catch (error) {
    // Silent failure
}

// Correct
try {
    saveData();
    notificationSystem.success('Data saved!');
} catch (error) {
    notificationSystem.error('Failed to save data.');
}
```

### ❌ Too many notifications at once
```javascript
// Wrong - notification spam
notificationSystem.info('Step 1');
notificationSystem.info('Step 2');
notificationSystem.info('Step 3');
notificationSystem.info('Step 4');
notificationSystem.info('Step 5');

// Better - one notification per major event
notificationSystem.loading('Processing...');
// ... do work ...
notificationSystem.success('All done!');
```

---

For more information, see **NOTIFICATION_SYSTEM_GUIDE.md** and test examples at **notification-demo.html**
