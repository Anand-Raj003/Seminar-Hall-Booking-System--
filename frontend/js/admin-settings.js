// Admin Settings Page JavaScript
(function() {
  'use strict';

  const API_BASE_URL = (typeof API_CONFIG !== 'undefined' && API_CONFIG?.BASE_URL) || 'http://localhost:3000/api';

  // Get authentication token
  function getAuthToken() {
    return localStorage.getItem('authToken') || '';
  }

  // Show toast notification
  function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    // Remove toast after 3 seconds
    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s ease reverse';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3000);
  }

  // Load current user information
  async function loadUserInfo() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user information');
      }

      const data = await response.json();
      if (data.success && data.user) {
        // Populate form fields
        document.getElementById('adminName').value = data.user.name || '';
        document.getElementById('adminEmail').value = data.user.email || '';
      }
    } catch (error) {
      console.error('Error loading user info:', error);
      showToast('Failed to load user information', 'error');
    }
  }

  // Update user profile
  async function updateProfile(event) {
    event.preventDefault();

    const form = event.target;
    const name = document.getElementById('adminName').value.trim();
    const email = document.getElementById('adminEmail').value.trim();
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate name and email
    if (!name || !email) {
      showToast('Name and email are required', 'error');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    // If new password is provided, validate it
    if (newPassword) {
      if (!currentPassword) {
        showToast('Please enter current password to change password', 'error');
        return;
      }

      if (newPassword.length < 6) {
        showToast('New password must be at least 6 characters long', 'error');
        return;
      }

      if (newPassword !== confirmPassword) {
        showToast('New password and confirm password do not match', 'error');
        return;
      }
    }

    try {
      const updateData = {
        name: name,
        email: email
      };

      // Only include password fields if new password is provided
      if (newPassword) {
        updateData.currentPassword = currentPassword;
        updateData.newPassword = newPassword;
      }

      const response = await fetch(`${API_BASE_URL}/auth/update-profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(updateData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile');
      }

      showToast('Profile updated successfully!', 'success');

      // Update localStorage
      if (data.user) {
        if (data.user.name) localStorage.setItem('userName', data.user.name);
        if (data.user.email) localStorage.setItem('userEmail', data.user.email);
      }

      // Clear password fields
      document.getElementById('currentPassword').value = '';
      document.getElementById('newPassword').value = '';
      document.getElementById('confirmPassword').value = '';

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        window.location.href = '/html/admin/admin-dashboard.html';
      }, 2000);
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast(error.message || 'Failed to update profile. Please try again.', 'error');
    }
  }

  // Initialize settings page
  function initAdminSettings() {
    // Load current user information
    loadUserInfo();

    // Set up form submission
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
      settingsForm.addEventListener('submit', updateProfile);
    }
  }

  // Expose init function globally
  window.initAdminSettings = initAdminSettings;

})();

