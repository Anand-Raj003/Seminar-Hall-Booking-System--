// Admin Dashboard JavaScript
(function() {
// API Configuration
const API_BASE_URL = (typeof API_CONFIG !== 'undefined' && API_CONFIG?.BASE_URL) || 'http://localhost:3000/api';

// Get authentication token
function getAuthToken() {
  return localStorage.getItem('authToken') || '';
}

// Check if user is authenticated as admin
async function checkAuthentication() {
  const token = getAuthToken();
  
  if (!token) {
    window.location.href = '/html/login.html';
    return false;
  }
  
  // Verify token with backend
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });
    
    if (!response.ok) {
      // Token invalid, redirect to login
      localStorage.clear();
      window.location.href = '/html/login.html';
      return false;
    }
    
    const data = await response.json();
    if (data.success && data.user) {
      // Check if user is admin
      if (data.user.role !== 'admin') {
        // Not an admin, redirect to login
        localStorage.clear();
        window.location.href = '/html/login.html';
        return false;
      }
      return true;
    }
    
    // Invalid response
    localStorage.clear();
    window.location.href = '../../html/login.html';
    return false;
  } catch (error) {
    console.error('Authentication check error:', error);
    localStorage.clear();
    window.location.href = '../../html/login.html';
    return false;
  }
}

// Logout function
async function handleLogout() {
  try {
    // Call logout API
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });
  } catch (error) {
    console.error('Logout API error:', error);
  }
  
  // Clear local storage
  localStorage.removeItem('authToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');
  localStorage.removeItem('userId');
  
  // Redirect to login
  window.location.href = '/html/login.html';
}

// Load booking requests for dashboard
async function loadBookingRequests() {
  const loadingState = document.getElementById('requestsLoadingState');
  const errorState = document.getElementById('requestsErrorState');
  const requestsList = document.getElementById('bookingRequestsList');
  const emptyState = document.getElementById('requestsEmptyState');

  try {
    if (loadingState) loadingState.style.display = 'block';
    if (errorState) errorState.style.display = 'none';
    if (requestsList) requestsList.innerHTML = '';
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
    const bookings = data.bookings || [];
    
    // Filter to show only pending requests (limit to 5 for dashboard)
    const pendingBookings = bookings.filter(b => b.status === 'pending').slice(0, 5);

    if (loadingState) loadingState.style.display = 'none';

    if (pendingBookings.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    // Display booking requests
    if (requestsList) {
      requestsList.innerHTML = pendingBookings.map(booking => {
        const bookingDate = new Date(booking.bookingDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        const hallName = booking.hall?.name || 'N/A';
        const hallNo = booking.hall?.hallNo || '';
        const departmentName = booking.department?.name || 'N/A';
        const userName = booking.user?.name || 'N/A';
        const purpose = booking.purpose || 'No purpose specified';

        return `
          <div class="request-card">
            <div class="request-header">
              <div class="request-info">
                <h3>${hallName}${hallNo ? ` (${hallNo})` : ''}</h3>
                <div class="request-meta">
                  <span>👤 ${userName}</span>
                  <span>🏢 ${departmentName}</span>
                  <span>📅 ${bookingDate}</span>
                  <span>🕐 ${booking.startTime} - ${booking.endTime}</span>
                </div>
              </div>
              <span class="status-badge status-pending">Pending</span>
            </div>
            <div class="request-details">
              <p><strong>Purpose:</strong> ${purpose}</p>
            </div>
            <div class="request-actions">
              <button class="btn-approve" onclick="approveBooking('${booking._id}')">Approve</button>
              <button class="btn-reject" onclick="rejectBooking('${booking._id}')">Reject</button>
              <a href="/html/admin/booking-request.html?id=${booking._id}" class="btn-manage">Manage</a>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (error) {
    console.error('Error loading booking requests:', error);
    if (loadingState) loadingState.style.display = 'none';
    if (errorState) errorState.style.display = 'block';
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

    alert('Booking approved successfully!');
    loadBookingRequests();
    
    // Reload stats
    const bookingsResponse = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (bookingsResponse.ok) {
      const bookingsData = await bookingsResponse.json();
      const bookings = bookingsData.bookings || [];
      const pendingCount = bookings.filter(b => b.status === 'pending').length;
      document.getElementById('pendingRequests').textContent = pendingCount;
      document.getElementById('totalBookings').textContent = bookings.length;
    }
  } catch (error) {
    console.error('Error approving booking:', error);
    alert('Failed to approve booking: ' + error.message);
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

    alert('Booking rejected successfully!');
    loadBookingRequests();
    
    // Reload stats
    const bookingsResponse = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (bookingsResponse.ok) {
      const bookingsData = await bookingsResponse.json();
      const bookings = bookingsData.bookings || [];
      const pendingCount = bookings.filter(b => b.status === 'pending').length;
      document.getElementById('pendingRequests').textContent = pendingCount;
      document.getElementById('totalBookings').textContent = bookings.length;
    }
  } catch (error) {
    console.error('Error rejecting booking:', error);
    alert('Failed to reject booking: ' + error.message);
  }
}

// Make functions available globally
window.checkAuthentication = checkAuthentication;
window.handleLogout = handleLogout;
window.loadBookingRequests = loadBookingRequests;
window.approveBooking = approveBooking;
window.rejectBooking = rejectBooking;
})();

