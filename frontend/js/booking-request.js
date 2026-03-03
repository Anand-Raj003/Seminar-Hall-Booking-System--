// Booking Request Page JavaScript
(function() {
  'use strict';

  const API_BASE_URL = (typeof API_CONFIG !== 'undefined' && API_CONFIG?.BASE_URL) || 'http://localhost:3000/api';
  let currentFilter = 'all';
  let allBookings = [];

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

  // Load all booking requests
  async function loadBookingRequests() {
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const requestsList = document.getElementById('bookingRequestsList');
    const emptyState = document.getElementById('emptyState');

    try {
      if (loadingState) loadingState.style.display = 'block';
      if (errorState) errorState.style.display = 'none';
      if (requestsList) requestsList.style.display = 'none';
      if (emptyState) emptyState.style.display = 'none';

      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch booking requests');
      }

      const data = await response.json();
      allBookings = data.bookings || [];

      if (loadingState) loadingState.style.display = 'none';

      // Filter and display bookings
      filterAndDisplayBookings();
    } catch (error) {
      console.error('Error loading booking requests:', error);
      if (loadingState) loadingState.style.display = 'none';
      if (errorState) errorState.style.display = 'block';
    }
  }

  // Filter and display bookings based on current filter
  function filterAndDisplayBookings() {
    const requestsList = document.getElementById('bookingRequestsList');
    const emptyState = document.getElementById('emptyState');

    let filteredBookings = allBookings;
    
    if (currentFilter !== 'all') {
      filteredBookings = allBookings.filter(b => b.status === currentFilter);
    }

    // Sort by date (newest first)
    filteredBookings.sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    if (filteredBookings.length === 0) {
      if (requestsList) requestsList.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (requestsList) {
      requestsList.style.display = 'flex';
      requestsList.innerHTML = filteredBookings.map(booking => {
        const bookingDate = new Date(booking.bookingDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        const createdDate = new Date(booking.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const hallName = booking.hall?.name || 'N/A';
        const hallNo = booking.hall?.hallNo || '';
        const departmentName = booking.department?.name || 'N/A';
        const userName = booking.user?.name || 'N/A';
        const userEmail = booking.user?.email || 'N/A';
        const purpose = booking.purpose || 'No purpose specified';
        const status = booking.status || 'pending';
        const statusClass = `status-${status}`;
        const statusText = status.charAt(0).toUpperCase() + status.slice(1);

        const canApprove = status === 'pending';
        const canReject = status === 'pending';

        return `
          <div class="request-card" data-booking-id="${booking._id}">
            <div class="request-header">
              <div class="request-info">
                <h3>${hallName}${hallNo ? ` (${hallNo})` : ''}</h3>
                <div class="request-meta">
                  <span>👤 ${userName}</span>
                  <span>📧 ${userEmail}</span>
                  <span>🏢 ${departmentName}</span>
                  <span>📅 ${bookingDate}</span>
                  <span>🕐 ${booking.startTime} - ${booking.endTime}</span>
                  <span>📝 Requested: ${createdDate}</span>
                </div>
              </div>
              <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="request-details">
              <p><strong>Purpose:</strong> ${purpose}</p>
              ${booking.remarks ? `<p><strong>Remarks:</strong> ${booking.remarks}</p>` : ''}
            </div>
            <div class="request-actions">
              <button class="btn-edit" onclick="editBooking('${booking._id}')" title="Edit booking details and status">
                ✏️ Edit
              </button>
              <button class="btn-approve" onclick="approveBooking('${booking._id}')" ${!canApprove ? 'disabled title="Only pending bookings can be approved"' : 'title="Approve this booking"'}">
                ✓ Approve
              </button>
              <button class="btn-reject" onclick="rejectBooking('${booking._id}')" ${!canReject ? 'disabled title="Only pending bookings can be rejected"' : 'title="Reject this booking"'}">
                ✗ Reject
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Approve booking
  async function approveBooking(bookingId) {
    if (!confirm('Are you sure you want to approve this booking request?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ status: 'approved' })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to approve booking');
      }

      showToast('Booking approved successfully!', 'success');
      loadBookingRequests();
    } catch (error) {
      console.error('Error approving booking:', error);
      showToast('Failed to approve booking: ' + error.message, 'error');
    }
  }

  // Reject booking
  async function rejectBooking(bookingId) {
    if (!confirm('Are you sure you want to reject this booking request?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ status: 'rejected' })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to reject booking');
      }

      showToast('Booking rejected successfully!', 'success');
      loadBookingRequests();
    } catch (error) {
      console.error('Error rejecting booking:', error);
      showToast('Failed to reject booking: ' + error.message, 'error');
    }
  }

  // Edit booking
  let editingBookingId = null;

  async function editBooking(bookingId) {
    try {
      // Find the booking in allBookings array
      const booking = allBookings.find(b => b._id === bookingId);
      if (!booking) {
        showToast('Booking not found', 'error');
        return;
      }

      editingBookingId = bookingId;

      console.log('✏️ Editing booking:', booking);

      // Format date for input (YYYY-MM-DD)
      const bookingDate = new Date(booking.bookingDate);
      const formattedDate = bookingDate.toISOString().split('T')[0];

      // Populate form fields
      const statusSelect = document.getElementById('editStatus');
      const statusValue = booking.status || 'pending';
      
      if (!statusSelect) {
        console.error('❌ Status select element not found!');
        showToast('Status dropdown not found. Please refresh the page.', 'error');
        return;
      }
      
      document.getElementById('editBookingDate').value = formattedDate;
      document.getElementById('editStartTime').value = booking.startTime || '';
      document.getElementById('editEndTime').value = booking.endTime || '';
      document.getElementById('editPurpose').value = booking.purpose || '';
      
      // Set status value - ensure it's set correctly
      statusSelect.value = statusValue;
      
      // Verify the value was set
      if (statusSelect.value !== statusValue) {
        console.warn('⚠️ Status value mismatch. Expected:', statusValue, 'Got:', statusSelect.value);
        // Try setting it again
        statusSelect.selectedIndex = Array.from(statusSelect.options).findIndex(opt => opt.value === statusValue);
      }
      
      document.getElementById('editRemarks').value = booking.remarks || '';

      console.log('📝 Form populated with status:', statusValue);
      console.log('📝 Status select element value after setting:', statusSelect.value);
      console.log('📝 Status select options:', Array.from(statusSelect.options).map(opt => opt.value));

      // Set minimum date to today
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('editBookingDate').setAttribute('min', today);

      // Show modal
      const modal = document.getElementById('editBookingModal');
      if (modal) {
        modal.style.display = 'flex';
        console.log('✅ Modal displayed');
      } else {
        console.error('❌ Modal not found!');
        showToast('Edit modal not found. Please refresh the page.', 'error');
      }
    } catch (error) {
      console.error('Error loading booking for edit:', error);
      showToast('Failed to load booking details', 'error');
    }
  }

  // Close edit modal
  function closeEditModal() {
    document.getElementById('editBookingModal').style.display = 'none';
    editingBookingId = null;
    document.getElementById('editBookingForm').reset();
  }

  // Save edited booking
  async function saveEditedBooking(event) {
    event.preventDefault();

    if (!editingBookingId) {
      console.error('No booking ID set for editing');
      return;
    }

    const bookingDateInput = document.getElementById('editBookingDate');
    const startTimeInput = document.getElementById('editStartTime');
    const endTimeInput = document.getElementById('editEndTime');
    const purposeInput = document.getElementById('editPurpose');
    const statusSelect = document.getElementById('editStatus');
    const remarksInput = document.getElementById('editRemarks');

    if (!bookingDateInput || !startTimeInput || !endTimeInput || !statusSelect) {
      console.error('❌ Form elements not found!', {
        bookingDateInput: !!bookingDateInput,
        startTimeInput: !!startTimeInput,
        endTimeInput: !!endTimeInput,
        statusSelect: !!statusSelect
      });
      showToast('Form elements not found. Please refresh the page.', 'error');
      return;
    }

    const bookingDate = bookingDateInput.value;
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;
    const purpose = purposeInput ? purposeInput.value : '';
    const status = statusSelect.value;
    const remarks = remarksInput ? remarksInput.value : '';

    console.log('📋 Form values read:', {
      bookingDate,
      startTime,
      endTime,
      purpose,
      status,
      remarks
    });

    console.log('💾 Saving booking edit:', {
      bookingId: editingBookingId,
      bookingDate,
      startTime,
      endTime,
      purpose,
      status,
      remarks
    });

    if (!bookingDate || !startTime || !endTime) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    if (startTime >= endTime) {
      showToast('End time must be after start time', 'error');
      return;
    }

    if (!status) {
      showToast('Status is required', 'error');
      return;
    }

    try {
      const saveBtn = document.getElementById('saveEditBtn');
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';

      const requestBody = {
        bookingDate,
        startTime,
        endTime,
        purpose,
        status,
        remarks
      };

      console.log('📤 Sending update request:', requestBody);

      const response = await fetch(`${API_BASE_URL}/bookings/${editingBookingId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(requestBody)
      });

      console.log('📥 Response status:', response.status);
      console.log('📥 Response headers:', response.headers.get('content-type'));

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        // Response is not JSON, likely an HTML error page
        const text = await response.text();
        console.error('❌ Server returned non-JSON response:', text.substring(0, 200));
        throw new Error('Server returned an error page. Please check the server logs.');
      }

      const data = await response.json();
      console.log('📥 Response data:', data);

      if (!response.ok) {
        console.error('❌ Update failed:', data);
        throw new Error(data.message || 'Failed to update booking');
      }

      console.log('✅ Booking updated successfully');
      showToast('Booking updated successfully!', 'success');
      closeEditModal();
      loadBookingRequests();
    } catch (error) {
      console.error('❌ Error updating booking:', error);
      showToast('Failed to update booking: ' + error.message, 'error');
    } finally {
      const saveBtn = document.getElementById('saveEditBtn');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Changes';
    }
  }

  // Initialize booking request page
  function initBookingRequestPage() {
    // Check if there's a specific booking ID in URL
    const urlParams = new URLSearchParams(window.location.search);
    const bookingId = urlParams.get('id');

    // Load all booking requests
    loadBookingRequests();

    // Set up filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', function() {
        // Remove active class from all buttons
        filterButtons.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        this.classList.add('active');
        // Update current filter
        currentFilter = this.getAttribute('data-status');
        // Filter and display bookings
        filterAndDisplayBookings();
      });
    });

    // Set up edit modal - use event delegation to ensure it works
    const editForm = document.getElementById('editBookingForm');
    if (editForm) {
      console.log('✅ Edit form found, attaching submit handler');
      editForm.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('📝 Form submit event triggered');
        saveEditedBooking(e);
      });
    } else {
      console.error('❌ Edit form not found!');
    }

    const closeEditModalBtn = document.getElementById('closeEditModalBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const editModal = document.getElementById('editBookingModal');

    if (closeEditModalBtn) {
      closeEditModalBtn.addEventListener('click', closeEditModal);
    }

    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', closeEditModal);
    }

    if (editModal) {
      editModal.addEventListener('click', function(e) {
        if (e.target === editModal) {
          closeEditModal();
        }
      });
    }

    // If there's a booking ID, scroll to it after loading
    if (bookingId) {
      setTimeout(() => {
        const bookingCard = document.querySelector(`[data-booking-id="${bookingId}"]`);
        if (bookingCard) {
          bookingCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          bookingCard.style.border = '2px solid var(--color-accent)';
          setTimeout(() => {
            bookingCard.style.border = '';
          }, 3000);
        }
      }, 1000);
    }
  }

  // Expose functions globally
  window.initBookingRequestPage = initBookingRequestPage;
  window.approveBooking = approveBooking;
  window.rejectBooking = rejectBooking;
  window.editBooking = editBooking;
})();

