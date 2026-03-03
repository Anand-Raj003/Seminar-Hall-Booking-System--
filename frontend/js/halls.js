// Halls Management JavaScript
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

// Check authentication (use from admin-dashboard.js if available)
async function checkAuthForHalls() {
  if (typeof checkAuthentication === 'function') {
    return await checkAuthentication();
  }
  
  // Fallback authentication check
  const token = getAuthToken();
  if (!token) {
    window.location.href = '/html/login.html';
    return false;
  }
  return true;
}

let editingHallId = null;

// Load all halls
async function loadHalls() {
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
  const hallsTableContainer = document.getElementById('hallsTableContainer');
  const hallsTableBody = document.getElementById('hallsTableBody');

  try {
    if (loadingState) loadingState.style.display = 'block';
    if (errorState) errorState.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
    if (hallsTableContainer) hallsTableContainer.style.display = 'none';
    if (hallsTableBody) hallsTableBody.innerHTML = '';

    const response = await fetch(`${API_BASE_URL}/halls`, {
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
      throw new Error('Failed to fetch halls');
    }

    const data = await response.json();
    const halls = data.halls || [];

    if (loadingState) loadingState.style.display = 'none';

    if (halls.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (hallsTableContainer) hallsTableContainer.style.display = 'block';
    
    // Render halls in table
    if (hallsTableBody) {
      hallsTableBody.innerHTML = halls.map((hall, index) => {
        const hallNo = hall.hallNo || `H${String(index + 1).padStart(3, '0')}`;
        const imageUrl = hall.imageUrl || `https://picsum.photos/100/80?random=${hall._id || index + 1}`;
        const hallName = hall.name || 'N/A';
        const capacity = hall.capacity || 'N/A';
        const hallStatus = hall.status || 'available';
        
        return `
        <tr>
          <td>${hallNo}</td>
          <td><strong>${hallName}</strong></td>
          <td>
            <img src="${imageUrl}" alt="${hallName}" class="hall-image" onerror="this.src='https://via.placeholder.com/100x80?text=No+Image'">
          </td>
          <td>${capacity}</td>
          <td><span class="status-badge status-${hallStatus}">${hallStatus.toUpperCase()}</span></td>
          <td>
            <div class="action-buttons">
              <button class="btn-edit" onclick="editHall('${hall._id}')">Edit</button>
              <button class="btn-delete" onclick="deleteHall('${hall._id}', '${hallName}')">Delete</button>
            </div>
          </td>
        </tr>
      `;
      }).join('');
    }
  } catch (error) {
    console.error('Error loading halls:', error);
    if (loadingState) loadingState.style.display = 'none';
    if (errorState) errorState.style.display = 'block';
  }
}

// Open create hall modal - removed, now redirects to create-hall.html
// Create functionality moved to separate page

// Open edit hall modal
async function editHall(hallId) {
  try {
    const response = await fetch(`${API_BASE_URL}/halls/${hallId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error('Failed to fetch hall');
    }

    const data = await response.json();
    const hall = data.hall;

    editingHallId = hallId;

    const hallNoInput = document.getElementById('editHallNo');
    const hallNameInput = document.getElementById('hallName');
    const hallCapacityInput = document.getElementById('hallCapacity');
    const hallStatusSelect = document.getElementById('hallStatus');
    const hallImageInput = document.getElementById('hallImage');
    const currentImageContainer = document.getElementById('currentImageContainer');
    const currentImage = document.getElementById('currentImage');

    document.getElementById('modalTitle').textContent = 'Edit Hall';
    document.getElementById('submitBtn').textContent = 'Update Hall';

    if (hallNoInput) hallNoInput.value = hall.hallNo || '';
    if (hallNameInput) hallNameInput.value = hall.name || '';
    if (hallCapacityInput) hallCapacityInput.value = hall.capacity || '';
    if (hallStatusSelect) {
      hallStatusSelect.value = hall.status || 'available';
    }
    if (hallImageInput) {
      hallImageInput.value = '';
    }
    if (currentImage && currentImageContainer) {
      if (hall.imageUrl) {
        currentImage.src = hall.imageUrl;
        currentImage.alt = hall.name || 'Hall image';
        currentImageContainer.style.display = 'flex';
      } else {
        currentImage.src = '';
        currentImageContainer.style.display = 'none';
      }
    }

    document.getElementById('hallModal').style.display = 'flex';
  } catch (error) {
    console.error('Error fetching hall:', error);
    alert('Failed to load hall details. Please try again.');
  }
}

// Delete hall
async function deleteHall(hallId, hallName) {
  if (!confirm(`Are you sure you want to delete "${hallName}"? This action cannot be undone.`)) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/halls/${hallId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error('Failed to delete hall');
    }

    showToast('Hall deleted successfully!', 'success');
    loadHalls();
  } catch (error) {
    console.error('Error deleting hall:', error);
    showToast('Failed to delete hall. Please try again.', 'error');
  }
}

// Close modal
function closeModal() {
  const modal = document.getElementById('hallModal');
  if (modal) {
    modal.style.display = 'none';
  }
  editingHallId = null;

  const form = document.getElementById('hallForm');
  if (form) {
    form.reset();
  }

  const currentImageContainer = document.getElementById('currentImageContainer');
  const currentImage = document.getElementById('currentImage');
  if (currentImageContainer) {
    currentImageContainer.style.display = 'none';
  }
  if (currentImage) {
    currentImage.src = '';
  }
}

// Handle edit form submission (modal still used for editing)
document.addEventListener('DOMContentLoaded', function() {
  const closeBtn = document.getElementById('closeModalBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const hallForm = document.getElementById('hallForm');

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', closeModal);
  }

  if (hallForm) {
    hallForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Only handle edit (update) - create is now on separate page
      if (!editingHallId) {
        return;
      }

      const hallNoValue = document.getElementById('editHallNo').value.trim();
      const hallNameValue = document.getElementById('hallName').value.trim();
      const hallCapacityValue = document.getElementById('hallCapacity').value;
      const hallStatusValue = document.getElementById('hallStatus').value;
      const hallImageInput = document.getElementById('hallImage');
      const imageFile = hallImageInput ? hallImageInput.files[0] : null;

      if (!hallNoValue || !hallNameValue || !hallCapacityValue) {
        showToast('Please fill all required fields.', 'error');
        return;
      }

      try {
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Updating...';

        const formData = new FormData();
        formData.append('hallNo', hallNoValue);
        formData.append('name', hallNameValue);
        formData.append('capacity', hallCapacityValue);
        formData.append('status', hallStatusValue);
        if (imageFile) {
          formData.append('image', imageFile);
        }

        const response = await fetch(`${API_BASE_URL}/halls/${editingHallId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${getAuthToken()}`
          },
          credentials: 'include',
          body: formData
        });

        let data;
        try {
          data = await response.json();
        } catch (parseError) {
          console.error('Failed to parse response:', parseError);
          throw new Error('Invalid response from server');
        }

        if (!response.ok) {
          throw new Error(data.message || 'Failed to update hall');
        }

        showToast('Hall updated successfully!', 'success');
        closeModal();
        loadHalls();

      } catch (error) {
        console.error('Error updating hall:', error);
        showToast(error.message || 'Failed to update hall. Please try again.', 'error');
      } finally {
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Update Hall';
      }
    });
  }

  // Close modal when clicking outside
  const modal = document.getElementById('hallModal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  // Reload halls when page becomes visible (returning from create page)
  document.addEventListener('visibilitychange', function() {
    if (!document.hidden && typeof loadHalls === 'function') {
      loadHalls();
    }
  });

  // Also reload on focus (when user returns to tab)
  window.addEventListener('focus', function() {
    if (typeof loadHalls === 'function') {
      loadHalls();
    }
  });
});

// Make functions globally available
window.loadHalls = loadHalls;
window.editHall = editHall;
window.deleteHall = deleteHall;
window.showToast = showToast;
})();

