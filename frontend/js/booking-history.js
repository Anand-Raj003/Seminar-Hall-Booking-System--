// Booking History Page JavaScript
(function() {
  'use strict';

  const API_BASE_URL = (typeof API_CONFIG !== 'undefined' && API_CONFIG?.BASE_URL) || 'http://localhost:3000/api';
  let currentFilter = 'all';
  let allBookings = [];
  let startDateFilter = null;
  let endDateFilter = null;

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

  // Format date for display
  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Format date and time
  function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Load all booking history
  async function loadBookingHistory() {
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const historyList = document.getElementById('bookingHistoryList');
    const emptyState = document.getElementById('emptyState');

    try {
      if (loadingState) loadingState.style.display = 'block';
      if (errorState) errorState.style.display = 'none';
      if (historyList) historyList.style.display = 'none';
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
        throw new Error('Failed to fetch booking history');
      }

      const data = await response.json();
      allBookings = data.bookings || [];

      if (loadingState) loadingState.style.display = 'none';

      // Update stats and filter/display bookings
      updateStats();
      filterAndDisplayBookings();
    } catch (error) {
      console.error('Error loading booking history:', error);
      if (loadingState) loadingState.style.display = 'none';
      if (errorState) {
        errorState.style.display = 'block';
        const errorMessage = document.getElementById('errorMessage');
        if (errorMessage) {
          errorMessage.textContent = error.message || 'Failed to load booking history. Please try again later.';
        }
      }
    }
  }

  // Update statistics
  function updateStats() {
    const totalBookings = allBookings.length;
    const approvedCount = allBookings.filter(b => b.status === 'approved').length;
    const rejectedCount = allBookings.filter(b => b.status === 'rejected').length;
    const pendingCount = allBookings.filter(b => b.status === 'pending').length;

    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('approvedCount').textContent = approvedCount;
    document.getElementById('rejectedCount').textContent = rejectedCount;
    document.getElementById('pendingCount').textContent = pendingCount;
  }

  // Filter and display bookings based on current filter and date range
  function filterAndDisplayBookings() {
    const historyList = document.getElementById('bookingHistoryList');
    const emptyState = document.getElementById('emptyState');

    let filteredBookings = [...allBookings];
    
    // Filter by status
    if (currentFilter !== 'all') {
      filteredBookings = filteredBookings.filter(b => b.status === currentFilter);
    }

    // Filter by date range
    if (startDateFilter) {
      const startDate = new Date(startDateFilter);
      startDate.setHours(0, 0, 0, 0);
      filteredBookings = filteredBookings.filter(b => {
        const bookingDate = new Date(b.bookingDate);
        bookingDate.setHours(0, 0, 0, 0);
        return bookingDate >= startDate;
      });
    }

    if (endDateFilter) {
      const endDate = new Date(endDateFilter);
      endDate.setHours(23, 59, 59, 999);
      filteredBookings = filteredBookings.filter(b => {
        const bookingDate = new Date(b.bookingDate);
        bookingDate.setHours(0, 0, 0, 0);
        return bookingDate <= endDate;
      });
    }

    // Sort by date (newest first)
    filteredBookings.sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    if (filteredBookings.length === 0) {
      if (historyList) historyList.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (historyList) {
      historyList.style.display = 'flex';
      historyList.innerHTML = filteredBookings.map(booking => {
        const bookingDate = formatDate(booking.bookingDate);
        const createdAt = formatDateTime(booking.createdAt);
        const updatedAt = booking.updatedAt ? formatDateTime(booking.updatedAt) : null;
        
        const hallName = booking.hall?.name || 'Unknown Hall';
        const hallNo = booking.hall?.hallNo || '';
        const userName = booking.user?.name || 'Unknown User';
        const userEmail = booking.user?.email || '';
        const departmentName = booking.department?.name || 'Unknown Department';
        const departmentCode = booking.department?.code || '';

        const statusClass = booking.status || 'pending';
        const statusText = (booking.status || 'pending').charAt(0).toUpperCase() + (booking.status || 'pending').slice(1);

        return `
          <div class="booking-history-card">
            <div class="booking-history-header">
              <div class="booking-history-title">
                <h3>${hallName}${hallNo ? ` (${hallNo})` : ''}</h3>
                <div class="hall-info">${departmentName}${departmentCode ? ` - ${departmentCode}` : ''}</div>
              </div>
              <span class="booking-status-badge ${statusClass}">${statusText}</span>
            </div>
            
            <div class="booking-history-details">
              <div class="booking-detail-item">
                <span class="booking-detail-label">Requested By</span>
                <span class="booking-detail-value">${userName}</span>
                <span style="font-size: 0.85rem; color: rgba(255, 255, 255, 0.6);">${userEmail}</span>
              </div>
              <div class="booking-detail-item">
                <span class="booking-detail-label">Booking Date</span>
                <span class="booking-detail-value">${bookingDate}</span>
              </div>
              <div class="booking-detail-item">
                <span class="booking-detail-label">Time Slot</span>
                <span class="booking-detail-value">${booking.startTime} - ${booking.endTime}</span>
              </div>
              ${booking.purpose ? `
              <div class="booking-detail-item">
                <span class="booking-detail-label">Purpose</span>
                <span class="booking-detail-value">${booking.purpose}</span>
              </div>
              ` : ''}
            </div>

            ${booking.remarks ? `
            <div class="booking-remarks">
              <div class="booking-remarks-label">Admin Remarks:</div>
              <div class="booking-remarks-text">${booking.remarks}</div>
            </div>
            ` : ''}

            <div class="booking-history-footer">
              <div class="booking-date-info">
                <strong>Created:</strong> ${createdAt}
                ${updatedAt && updatedAt !== createdAt ? `<br><strong>Last Updated:</strong> ${updatedAt}` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Initialize filter buttons
  function initializeFilters() {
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
  }

  // Initialize date filters
  function initializeDateFilters() {
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const clearDateFilterBtn = document.getElementById('clearDateFilter');

    if (startDateInput) {
      startDateInput.addEventListener('change', function() {
        startDateFilter = this.value || null;
        filterAndDisplayBookings();
      });
    }

    if (endDateInput) {
      endDateInput.addEventListener('change', function() {
        endDateFilter = this.value || null;
        filterAndDisplayBookings();
      });
    }

    if (clearDateFilterBtn) {
      clearDateFilterBtn.addEventListener('click', function() {
        startDateFilter = null;
        endDateFilter = null;
        if (startDateInput) startDateInput.value = '';
        if (endDateInput) endDateInput.value = '';
        filterAndDisplayBookings();
      });
    }
  }

  // Initialize booking history page
  function initBookingHistoryPage() {
    console.log('Initializing booking history page...');
    
    // Initialize filters
    initializeFilters();
    initializeDateFilters();
    
    // Load booking history
    loadBookingHistory();
  }

  // Expose function globally
  window.initBookingHistoryPage = initBookingHistoryPage;

})();

