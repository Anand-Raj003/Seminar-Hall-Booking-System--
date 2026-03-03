// Book Hall JavaScript
(function() {
  'use strict';

  const API_BASE_URL = (typeof API_CONFIG !== 'undefined' && API_CONFIG?.BASE_URL) || 'http://localhost:3000/api';

  // Get authentication token
  function getAuthToken() {
    return localStorage.getItem('authToken') || '';
  }

  // Set minimum date to today
  function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    const bookingDateInput = document.getElementById('bookingDate');
    const modalBookingDateInput = document.getElementById('modalBookingDate');
    
    if (bookingDateInput) {
      bookingDateInput.setAttribute('min', today);
    }
    if (modalBookingDateInput) {
      modalBookingDateInput.setAttribute('min', today);
    }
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

  // Get current user ID
  async function getCurrentUserId() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        return data.user?.id || null;
      }
    } catch (error) {
      console.error('Error getting current user:', error);
    }
    return null;
  }

  // Load all halls with booking status
  async function loadAllHalls() {
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const hallsGrid = document.getElementById('hallsGrid');
    const emptyState = document.getElementById('emptyState');

    try {
      // Show loading state
      if (loadingState) loadingState.style.display = 'block';
      if (errorState) errorState.style.display = 'none';
      if (hallsGrid) hallsGrid.style.display = 'none';
      if (emptyState) emptyState.style.display = 'none';

      // Fetch halls with booking status
      const hallsResponse = await fetch(`${API_BASE_URL}/bookings/halls-with-status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (!hallsResponse.ok) {
        throw new Error('Failed to fetch halls');
      }

      const hallsData = await hallsResponse.json();
      const hallsWithBookingStatus = hallsData.halls || [];

      // Hide loading state
      if (loadingState) loadingState.style.display = 'none';

      if (hallsWithBookingStatus.length === 0) {
        if (emptyState) emptyState.style.display = 'block';
        return;
      }

      // Display halls with booking status
      displayHalls(hallsWithBookingStatus, hallsGrid);
    } catch (error) {
      console.error('Error loading halls:', error);
      if (loadingState) loadingState.style.display = 'none';
      if (errorState) {
        errorState.style.display = 'block';
        const errorMessage = document.getElementById('errorMessage');
        if (errorMessage) {
          errorMessage.textContent = error.message || 'Failed to load halls. Please try again later.';
        }
      }
    }
  }

  // Load available halls for selected date
  async function loadAvailableHalls(date) {
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const hallsGrid = document.getElementById('hallsGrid');
    const emptyState = document.getElementById('emptyState');

    try {
      // Show loading state
      if (loadingState) loadingState.style.display = 'block';
      if (errorState) errorState.style.display = 'none';
      if (hallsGrid) hallsGrid.style.display = 'none';
      if (emptyState) emptyState.style.display = 'none';

      // Fetch halls with booking status for the selected date
      const availableHallsResponse = await fetch(`${API_BASE_URL}/bookings/available-halls?date=${date}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (!availableHallsResponse.ok) {
        throw new Error('Failed to fetch available halls');
      }

      const availableData = await availableHallsResponse.json();
      const hallsWithBookingStatus = availableData.halls || [];

      // Hide loading state
      if (loadingState) loadingState.style.display = 'none';

      if (hallsWithBookingStatus.length === 0) {
        if (emptyState) {
          emptyState.style.display = 'block';
          emptyState.innerHTML = '<p>No halls available for the selected date. Please try another date.</p>';
        }
        return;
      }

      // Display halls with booking status
      displayHalls(hallsWithBookingStatus, hallsGrid);
    } catch (error) {
      console.error('Error loading available halls:', error);
      if (loadingState) loadingState.style.display = 'none';
      if (errorState) {
        errorState.style.display = 'block';
        const errorMessage = document.getElementById('errorMessage');
        if (errorMessage) {
          errorMessage.textContent = error.message || 'Failed to load available halls. Please try again later.';
        }
      }
    }
  }

  // Sort halls by hall number
  function sortHallsByNumber(halls) {
    return [...halls].sort((a, b) => {
      const hallNoA = (a.hallNo || '').toUpperCase();
      const hallNoB = (b.hallNo || '').toUpperCase();
      
      // Extract numeric part if exists
      const numA = parseInt(hallNoA.match(/\d+/)?.[0] || '999999');
      const numB = parseInt(hallNoB.match(/\d+/)?.[0] || '999999');
      
      // First compare by numeric part
      if (numA !== numB) {
        return numA - numB;
      }
      
      // If numeric parts are equal, compare alphabetically
      return hallNoA.localeCompare(hallNoB);
    });
  }

  // Display halls in grid
  function displayHalls(halls, hallsGrid) {
    if (!hallsGrid) return;

    // Sort halls by hall number before displaying
    const sortedHalls = sortHallsByNumber(halls);

    hallsGrid.style.display = 'grid';
    hallsGrid.innerHTML = sortedHalls.map((hall, index) => {
      const imageUrl = hall.imageUrl || `https://picsum.photos/400/200?random=${hall._id || index + 1}`;
      const hallName = hall.name || 'Hall';
      const capacity = hall.capacity || 'N/A';
      const hallNo = hall.hallNo || '';
      
      // Determine status based on booking status
      let statusClass, statusText, buttonText, isDisabled;
      
      if (hall.bookingStatus === 'booked-by-you') {
        statusClass = 'status-booked-by-you';
        statusText = 'Booked by You';
        buttonText = 'Booked by You';
        isDisabled = true;
      } else if (hall.bookingStatus === 'booked-by-other') {
        statusClass = 'status-booked-by-other';
        statusText = 'Booked by Other HOD';
        buttonText = 'Booked by Other HOD';
        isDisabled = true;
      } else if (hall.bookingStatus === 'maintenance' || hall.status === 'maintenance') {
        statusClass = 'status-maintenance';
        statusText = 'Under Maintenance';
        buttonText = 'Under Maintenance';
        isDisabled = true;
      } else {
        statusClass = 'status-available';
        statusText = 'Available';
        buttonText = 'Book This Hall';
        isDisabled = false;
      }

      return `
        <div class="card">
          <div class="card-image-container">
            <img src="${imageUrl}" alt="${hallName}" onerror="this.src='https://picsum.photos/400/200?random=${hall._id || index + 1}'">
            <span class="status-badge ${statusClass}">${statusText}</span>
          </div>
          <div class="card-content">
            <h3>${hallName}</h3>
            ${hallNo ? `<p class="hall-number">📋 Hall No: ${hallNo}</p>` : ''}
            <p class="hall-capacity">👥 Capacity: ${capacity} people</p>
            ${hall.bookingStatus === 'booked-by-you' && hall.booking ? `
              <p class="booking-info">📅 ${new Date(hall.booking.bookingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
              <p class="booking-info">🕐 ${hall.booking.startTime} - ${hall.booking.endTime}</p>
            ` : ''}
            <button class="btn-primary book-hall-btn" data-hall-id="${hall._id}" data-hall-name="${hallName}" ${isDisabled ? 'disabled' : ''}>
              ${buttonText}
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Add event listeners to book buttons
    const bookButtons = hallsGrid.querySelectorAll('.book-hall-btn:not([disabled])');
    bookButtons.forEach(button => {
      button.addEventListener('click', function() {
        const hallId = this.getAttribute('data-hall-id');
        const hallName = this.getAttribute('data-hall-name');
        openBookingModal(hallId, hallName);
      });
    });
  }

  // Open booking modal
  function openBookingModal(hallId, hallName) {
    const modal = document.getElementById('bookingModal');
    const selectedHallId = document.getElementById('selectedHallId');
    const hallNameInput = document.getElementById('hallName');
    const bookingDate = document.getElementById('bookingDate').value;
    const modalBookingDate = document.getElementById('modalBookingDate');

    if (modal && selectedHallId && hallNameInput && modalBookingDate) {
      selectedHallId.value = hallId;
      hallNameInput.value = hallName;
      modalBookingDate.value = bookingDate;
      modal.style.display = 'flex';
    }
  }

  // Close booking modal
  function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    if (modal) {
      modal.style.display = 'none';
      // Reset form
      const form = document.getElementById('bookingForm');
      if (form) {
        form.reset();
      }
    }
  }

  // Submit booking
  async function submitBooking(event) {
    event.preventDefault();

    const form = event.target;
    const hallId = document.getElementById('selectedHallId').value;
    const bookingDate = document.getElementById('modalBookingDate').value;
    const startTime = document.getElementById('startTime').value;
    const endTime = document.getElementById('endTime').value;
    const purpose = document.getElementById('purpose').value;

    // Validate time
    if (startTime >= endTime) {
      showToast('End time must be after start time', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          hallId: hallId,
          bookingDate: bookingDate,
          startTime: startTime,
          endTime: endTime,
          purpose: purpose
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit booking');
      }

      showToast('Booking request submitted successfully!', 'success');
      closeBookingModal();

      // Reload halls
      const selectedDate = document.getElementById('bookingDate').value;
      if (selectedDate) {
        setTimeout(() => {
          loadAvailableHalls(selectedDate);
        }, 1000);
      } else {
        setTimeout(() => {
          loadAllHalls();
        }, 1000);
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      showToast(error.message || 'Failed to submit booking. Please try again.', 'error');
    }
  }

  // Initialize book hall page
  function initBookHall() {
    setMinDate();

    // Load all halls on page load
    loadAllHalls();

    // Check availability button
    const checkAvailabilityBtn = document.getElementById('checkAvailabilityBtn');
    if (checkAvailabilityBtn) {
      checkAvailabilityBtn.addEventListener('click', function() {
        const bookingDate = document.getElementById('bookingDate').value;
        if (!bookingDate) {
          showToast('Please select a date', 'error');
          return;
        }
        loadAvailableHalls(bookingDate);
      });
    }

    // Show all halls button
    const showAllHallsBtn = document.getElementById('showAllHallsBtn');
    if (showAllHallsBtn) {
      showAllHallsBtn.addEventListener('click', function() {
        // Clear date input
        const bookingDateInput = document.getElementById('bookingDate');
        if (bookingDateInput) {
          bookingDateInput.value = '';
        }
        loadAllHalls();
      });
    }

    // Close modal buttons
    const closeModalBtn = document.getElementById('closeModal');
    const cancelBookingBtn = document.getElementById('cancelBooking');
    
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', closeBookingModal);
    }
    
    if (cancelBookingBtn) {
      cancelBookingBtn.addEventListener('click', closeBookingModal);
    }

    // Close modal when clicking outside
    const modal = document.getElementById('bookingModal');
    if (modal) {
      modal.addEventListener('click', function(e) {
        if (e.target === modal) {
          closeBookingModal();
        }
      });
    }

    // Booking form submission
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
      bookingForm.addEventListener('submit', submitBooking);
    }
  }

  // Expose init function globally
  window.initBookHall = initBookHall;
})();

