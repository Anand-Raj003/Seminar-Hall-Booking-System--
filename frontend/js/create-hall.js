// Create Hall JavaScript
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

  // Image preview functionality
  function setupImagePreview() {
    const imageInput = document.getElementById('hallImage');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const removeImageBtn = document.getElementById('removeImage');

    if (imageInput && imagePreview && previewImg) {
      imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
          // Validate file type
          if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            imageInput.value = '';
            return;
          }

          // Validate file size (max 5MB)
          if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            imageInput.value = '';
            return;
          }

          // Show preview
          const reader = new FileReader();
          reader.onload = function(evt) {
            previewImg.src = evt.target.result;
            imagePreview.style.display = 'block';
          };
          reader.readAsDataURL(file);
        }
      });

      // Remove image
      if (removeImageBtn) {
        removeImageBtn.addEventListener('click', function() {
          imageInput.value = '';
          imagePreview.style.display = 'none';
          previewImg.src = '';
        });
      }
    }
  }

  // Handle form submission
  document.addEventListener('DOMContentLoaded', function() {
    const createHallForm = document.getElementById('createHallForm');

    // Setup image preview
    setupImagePreview();

    if (createHallForm) {
      createHallForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = createHallForm.querySelector('.btn-submit');
        const token = getAuthToken();

        // Check if user is authenticated
        if (!token) {
          showToast('Please login to create a hall', 'error');
          setTimeout(() => {
            window.location.href = '/html/login.html';
          }, 2000);
          return;
        }

        try {
          // Disable submit button
          submitBtn.disabled = true;
          submitBtn.textContent = 'Creating...';

          // Get form data as FormData (for file upload)
          const formData = new FormData(createHallForm);

          // Validate required fields
          const hallNo = formData.get('hallNo');
          const name = formData.get('name');
          const capacity = formData.get('capacity');
          const image = formData.get('image');

          console.log('📝 Form validation:', {
            hallNo: hallNo ? '✓' : '✗',
            name: name ? '✓' : '✗',
            capacity: capacity ? '✓' : '✗',
            image: image ? '✓' : '✗'
          });

          if (!hallNo || !name || !capacity || !image) {
            throw new Error('Please fill all required fields (Hall No, Name, Capacity, and Image)');
          }

          console.log('🚀 Sending request to:', `${API_BASE_URL}/halls`);
          console.log('🔑 Token present:', token ? 'Yes' : 'No');
          console.log('📦 FormData entries:');
          for (let [key, value] of formData.entries()) {
            if (key === 'image') {
              console.log(`  ${key}:`, value.name, `(${value.size} bytes)`);
            } else {
              console.log(`  ${key}:`, value);
            }
          }

          // Call API to create hall with file upload
          const response = await fetch(`${API_BASE_URL}/halls`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`
              // Don't set Content-Type header - browser will set it with boundary for FormData
            },
            credentials: 'include',
            body: formData
          });

          console.log('📡 Response status:', response.status, response.statusText);

          // Check if response is ok
          let data;
          try {
            data = await response.json();
          } catch (parseError) {
            console.error('Failed to parse response:', parseError);
            throw new Error('Invalid response from server');
          }

          if (!response.ok) {
            console.error('❌ API Error:', data);
            throw new Error(data.message || `Failed to create hall: ${response.statusText}`);
          }

          console.log('✅ Hall created successfully:', data);

          // Persist success message for halls page
          sessionStorage.setItem('hallSuccessMessage', 'Hall created successfully!');

          // Show success toast
          showToast('Hall created successfully!', 'success');

          // Redirect to halls page after 2 seconds
          setTimeout(() => {
            console.log('🔄 Redirecting to halls page...');
            window.location.href = '/html/admin/halls.html';
          }, 2000);

        } catch (error) {
          console.error('❌ Error creating hall:', error);
          
          // Show error toast with detailed message
          let errorMessage = 'Failed to create hall. Please try again.';
          
          if (error.message) {
            errorMessage = error.message;
          } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
            errorMessage = 'Cannot connect to server. Please make sure the backend is running.';
          } else if (error.name === 'NetworkError' || error.message.includes('network')) {
            errorMessage = 'Network error. Please check your connection.';
          }
          
          showToast(errorMessage, 'error');

          // Re-enable submit button
          submitBtn.disabled = false;
          submitBtn.textContent = 'Create Hall';
        }
      });
    }
  });
})();

