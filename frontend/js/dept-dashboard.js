// HOD Dashboard JavaScript
(function() {
// API Configuration
const API_BASE_URL = (typeof API_CONFIG !== 'undefined' && API_CONFIG?.BASE_URL) || 'http://localhost:3000/api';

// Get authentication token
function getAuthToken() {
  return localStorage.getItem('authToken') || '';
}

// Check if user is authenticated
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
      // Check if user is HOD
      if (data.user.role !== 'hod') {
        // Not a HOD, redirect to login
        localStorage.clear();
        window.location.href = '/html/login.html';
        return false;
      }
      return true;
    }
    
    // Invalid response
    localStorage.clear();
    window.location.href = '/html/login.html';
    return false;
  } catch (error) {
    console.error('Authentication check error:', error);
    localStorage.clear();
    window.location.href = '/html/login.html';
    return false;
  }
}

// Load booking requests for HOD
async function loadBookingRequests() {
  const loadingState = document.getElementById('loadingState');
  const errorState = document.getElementById('errorState');
  const bookingsList = document.getElementById('bookingsList');
  const emptyState = document.getElementById('emptyState');
  
  const isAuthenticated = await checkAuthentication();
  if (!isAuthenticated) return;
  
  try {
    if (loadingState) loadingState.style.display = 'block';
    if (errorState) errorState.style.display = 'none';
    if (bookingsList) bookingsList.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
    
    const response = await fetch(`${API_BASE_URL}/bookings/my-bookings`, {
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
    
    if (loadingState) loadingState.style.display = 'none';
    
    // Update stats
    const pendingCount = bookings.filter(b => b.status === 'pending').length;
    const approvedCount = bookings.filter(b => b.status === 'approved').length;
    const rejectedCount = bookings.filter(b => b.status === 'rejected').length;
    
    document.getElementById('pendingCount').textContent = pendingCount;
    document.getElementById('approvedCount').textContent = approvedCount;
    document.getElementById('rejectedCount').textContent = rejectedCount;
    
    if (bookings.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      return;
    }
    
    // Sort bookings by date (newest first)
    bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Render booking requests
    if (bookingsList) {
      bookingsList.style.display = 'flex';
      bookingsList.innerHTML = bookings.map(booking => {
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
        const purpose = booking.purpose || 'No purpose specified';
        const status = booking.status || 'pending';
        const statusClass = `status-${status}`;
        const statusText = status.charAt(0).toUpperCase() + status.slice(1);
        
        return `
          <div class="booking-card">
            <div class="booking-header">
              <div class="booking-info">
                <h3>${hallName}${hallNo ? ` (${hallNo})` : ''}</h3>
                <div class="booking-meta">
                  <span>📅 ${bookingDate}</span>
                  <span>🕐 ${booking.startTime} - ${booking.endTime}</span>
                  <span>📝 Requested: ${createdDate}</span>
                </div>
              </div>
              <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="booking-details">
              <p><strong>Purpose:</strong> ${purpose}</p>
              ${booking.remarks ? `<p><strong>Remarks:</strong> ${booking.remarks}</p>` : ''}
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

// Logout function
function handleLogout() {
  // Clear local storage
  localStorage.removeItem('authToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userId');
  
  // Call logout API if available
  fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  }).catch(err => console.error('Logout API error:', err));
  
  // Redirect to login
  window.location.href = '/html/login.html';
}

// Expose functions globally for use in inline scripts
window.checkAuthentication = checkAuthentication;
window.loadBookingRequests = loadBookingRequests;
window.handleLogout = handleLogout;
})();
