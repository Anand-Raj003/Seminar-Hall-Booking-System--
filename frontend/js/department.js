// Department Management JavaScript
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

let editingDeptId = null;

// Load all departments
async function loadDepartments() {
  // Check authentication
  if (typeof checkAuthentication === 'function') {
    const isAuthenticated = await checkAuthentication();
    if (!isAuthenticated) return;
  } else {
    const token = getAuthToken();
    if (!token) {
      window.location.href = '/html/login.html';
      return;
    }
  }

  const loadingState = document.getElementById('loadingState');
  const errorState = document.getElementById('errorState');
  const emptyState = document.getElementById('emptyState');
  const deptsTableContainer = document.getElementById('departmentsTableContainer');
  const deptsTableBody = document.getElementById('departmentsTableBody');

  try {
    if (loadingState) loadingState.style.display = 'block';
    if (errorState) errorState.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
    if (deptsTableContainer) deptsTableContainer.style.display = 'none';
    if (deptsTableBody) deptsTableBody.innerHTML = '';

    const response = await fetch(`${API_BASE_URL}/departments`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      credentials: 'include',
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error('Failed to fetch departments');
    }

    const data = await response.json();
    const departments = data.departments || [];

    if (loadingState) loadingState.style.display = 'none';

    if (departments.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (deptsTableContainer) deptsTableContainer.style.display = 'block';
    
    // Render departments in table
    if (deptsTableBody) {
      deptsTableBody.innerHTML = departments.map((dept) => {
        const deptCode = dept.code || 'N/A';
        const deptName = dept.name || 'N/A';
        
        return `
        <tr>
          <td><strong>${deptCode}</strong></td>
          <td>${deptName}</td>
          <td>
            <div class="action-buttons">
              <button class="btn-edit" onclick="editDepartment('${dept._id}')">Edit</button>
              <button class="btn-delete" onclick="deleteDepartment('${dept._id}', '${deptName}')">Delete</button>
            </div>
          </td>
        </tr>
      `;
      }).join('');
    }
  } catch (error) {
    console.error('Error loading departments:', error);
    if (loadingState) loadingState.style.display = 'none';
    if (errorState) errorState.style.display = 'block';
  }
}

// Open edit department modal
async function editDepartment(deptId) {
  try {
    const response = await fetch(`${API_BASE_URL}/departments/${deptId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error('Failed to fetch department');
    }

    const data = await response.json();
    const dept = data.department;
    const hod = data.hod;

    editingDeptId = deptId;
    document.getElementById('modalTitle').textContent = 'Edit Department';
    document.getElementById('submitBtn').textContent = 'Update Department';
    document.getElementById('editDeptName').value = dept.name || '';
    document.getElementById('editHodName').value = hod ? (hod.name || '') : '';
    document.getElementById('editHodEmail').value = hod ? (hod.email || '') : '';
    document.getElementById('editHodPassword').value = '';
    document.getElementById('deptModal').style.display = 'flex';
  } catch (error) {
    console.error('Error fetching department:', error);
    showToast('Failed to load department details. Please try again.', 'error');
  }
}

// Delete department
async function deleteDepartment(deptId, deptName) {
  if (!confirm(`Are you sure you want to delete "${deptName}"? This action cannot be undone.`)) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/departments/${deptId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Failed to delete department');
    }

    showToast('Department deleted successfully!', 'success');
    loadDepartments();
  } catch (error) {
    console.error('Error deleting department:', error);
    showToast(error.message || 'Failed to delete department. Please try again.', 'error');
  }
}

// Close modal
function closeModal() {
  document.getElementById('deptModal').style.display = 'none';
  editingDeptId = null;
  document.getElementById('deptForm').reset();
}

// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
  const closeBtn = document.getElementById('closeModalBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const deptForm = document.getElementById('deptForm');

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', closeModal);
  }

  if (deptForm) {
    deptForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Only handle edit (update) - create is now on separate page
      if (!editingDeptId) {
        return;
      }

      const formData = {
        deptName: document.getElementById('editDeptName').value.trim(),
        hodName: document.getElementById('editHodName').value.trim(),
        hodEmail: document.getElementById('editHodEmail').value.trim().toLowerCase(),
        hodPassword: document.getElementById('editHodPassword').value
      };

      // Validation
      if (!formData.deptName) {
        showToast('Department name is required', 'error');
        return;
      }

      if (!formData.hodName) {
        showToast('HOD name is required', 'error');
        return;
      }

      if (!formData.hodEmail) {
        showToast('Email is required', 'error');
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.hodEmail)) {
        showToast('Please enter a valid email address', 'error');
        return;
      }

      // Password validation (only if provided)
      if (formData.hodPassword && formData.hodPassword.length < 6) {
        showToast('Password must be at least 6 characters long', 'error');
        return;
      }

      // Remove password from formData if empty (to keep current password)
      if (!formData.hodPassword || formData.hodPassword.length === 0) {
        delete formData.hodPassword;
      }

      try {
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Updating...';

        const response = await fetch(`${API_BASE_URL}/departments/${editingDeptId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${getAuthToken()}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to update department');
        }

        showToast(data.message || 'Department updated successfully!', 'success');
        closeModal();
        loadDepartments();

      } catch (error) {
        console.error('Error updating department:', error);
        showToast(error.message || 'Failed to update department. Please try again.', 'error');
      } finally {
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Update Department';
      }
    });
  }

  // Close modal when clicking outside
  const modal = document.getElementById('deptModal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        closeModal();
      }
    });
  }
});

// Make functions globally available
window.loadDepartments = loadDepartments;
window.editDepartment = editDepartment;
window.deleteDepartment = deleteDepartment;
window.showToast = showToast;
})();

