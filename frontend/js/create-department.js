// Create Department JavaScript
(function() {
  const API_BASE_URL = (typeof API_CONFIG !== 'undefined' && API_CONFIG?.BASE_URL) || 'http://localhost:3000/api';

  // Get authentication token
  function getAuthToken() {
    return localStorage.getItem('authToken') || '';
  }

  // Toast notification function
  function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? '✅' : '❌';
    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
      toast.classList.add('hide');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3000);
  }

  // Handle form submission
  document.addEventListener('DOMContentLoaded', function() {
    const createDeptForm = document.getElementById('createDeptForm');

    if (createDeptForm) {
      createDeptForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = createDeptForm.querySelector('.btn-submit');
        const token = getAuthToken();

        // Check if user is authenticated
        if (!token) {
          showToast('Please login to create a department', 'error');
          setTimeout(() => {
            window.location.href = '/html/login.html';
          }, 2000);
          return;
        }

        // Get form values
        const deptName = document.getElementById('deptName').value.trim();
        const hodName = document.getElementById('hodName').value.trim();
        const hodEmail = document.getElementById('hodEmail').value.trim().toLowerCase();
        const hodPassword = document.getElementById('hodPassword').value;

        // Validation
        if (!deptName) {
          showToast('Department name is required', 'error');
          return;
        }

        if (!hodName) {
          showToast('HOD name is required', 'error');
          return;
        }

        if (!hodEmail) {
          showToast('Email is required', 'error');
          return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(hodEmail)) {
          showToast('Please enter a valid email address', 'error');
          return;
        }

        if (!hodPassword || hodPassword.length < 6) {
          showToast('Password must be at least 6 characters long', 'error');
          return;
        }

        // Prepare form data
        const formData = {
          deptName: deptName,
          hodName: hodName,
          hodEmail: hodEmail,
          hodPassword: hodPassword
        };

        try {
          // Disable submit button
          submitBtn.disabled = true;
          submitBtn.textContent = 'Creating...';

          console.log('Creating department with data:', { ...formData, hodPassword: '***' });

          // Send request to backend
          const response = await fetch(`${API_BASE_URL}/departments/create-with-hod`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(formData)
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || 'Failed to create department');
          }

          console.log('Department created successfully:', data);

          // Show success message
          showToast('Department created successfully!', 'success');

          // Store success message in sessionStorage for redirect
          sessionStorage.setItem('deptSuccessMessage', 'Department created successfully!');

          // Redirect to departments page after a short delay
          setTimeout(() => {
            window.location.href = '/html/admin/department.html';
          }, 1500);

        } catch (error) {
          console.error('Error creating department:', error);
          showToast(error.message || 'Failed to create department. Please try again.', 'error');
          
          // Re-enable submit button
          submitBtn.disabled = false;
          submitBtn.textContent = 'Create Department';
        }
      });
    }
  });
})();

