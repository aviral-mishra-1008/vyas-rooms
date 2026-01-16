// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

// Helper function for making authenticated requests
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

// Auth API
export const authAPI = {
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Login failed');
      } catch (e) {
        throw new Error(`Login failed (${response.status}): ${errorText || response.statusText}`);
      }
    }

    return response.json();
  },

  validateToken: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/validate`, {
      headers: getAuthHeaders()
    });

    return response.ok;
  }
};

// Admin API
export const adminAPI = {
  createUser: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Failed to create user');
      } catch (e) {
        throw new Error(`Failed to create user (${response.status}): ${errorText || response.statusText}`);
      }
    }

    return response.json();
  },

  getAllUsers: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch users (${response.status}): ${errorText || response.statusText}`);
    }

    return response.json();
  },

  deleteUser: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Failed to delete user');
      } catch (e) {
        throw new Error(`Failed to delete user (${response.status}): ${errorText || response.statusText}`);
      }
    }

    return response.json();
  },

  uploadHolidays: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/holidays`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Failed to upload holidays');
      } catch (e) {
        throw new Error(`Failed to upload holidays (${response.status}): ${errorText || response.statusText}`);
      }
    }

    return response.json();
  },

  setRoomMaintenance: async (maintenanceData) => {
    const response = await fetch(`${API_BASE_URL}/admin/maintenance`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(maintenanceData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to set maintenance: ${errorText || response.statusText}`);
    }

    return response.json();
  },

  getActiveMaintenance: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/maintenance/active`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch maintenance records');
    return response.json();
  },

  deleteMaintenance: async (id) => {
    const password = localStorage.getItem('adminPassword');
    const headers = getAuthHeaders();
    headers['X-Admin-Password'] = password;
    const response = await fetch(`${API_BASE_URL}/admin/maintenance/${id}`, {
      method: 'DELETE',
      headers: headers
    });
    if (!response.ok) throw new Error('Failed to remove maintenance record');
    return response.json();
  },

  // Booking management
  getPendingBookings: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/bookings/pending`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch pending bookings: ${errorText || response.statusText}`);
    }

    return response.json();
  },

  approveBooking: async (bookingId, adminNotes = '') => {
    const response = await fetch(`${API_BASE_URL}/admin/bookings/${bookingId}/approve`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ adminNotes })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to approve booking: ${errorText || response.statusText}`);
    }

    return response.json();
  },

  rejectBooking: async (bookingId, adminNotes = '') => {
    const response = await fetch(`${API_BASE_URL}/admin/bookings/${bookingId}/reject`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ adminNotes })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to reject booking: ${errorText || response.statusText}`);
    }

    return response.json();
  },

  updateBookingSlot: async (slotId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/admin/bookings/slots/${slotId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update slot: ${errorText || response.statusText}`);
    }

    return response.json();
  },

  createRoom: async (roomData, password) => {
    const headers = getAuthHeaders();
    headers['X-Admin-Password'] = password;
    const response = await fetch(`${API_BASE_URL}/rooms`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(roomData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create room: ${errorText || response.statusText}`);
    }
    return response.json();
  },

  deleteRoom: async (roomId, password) => {
    const headers = getAuthHeaders();
    headers['X-Admin-Password'] = password;
    const response = await fetch(`${API_BASE_URL}/rooms/${roomId}`, {
      method: 'DELETE',
      headers: headers
    });

    if (!response.ok) {
      let errorMsg = 'Failed to delete room';
      if (response.status === 401) errorMsg = 'Invalid Admin Password';
      const errorText = await response.text();
      throw new Error(errorMsg || errorText);
    }
    return true;
  }
};

// Room API
export const roomAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/rooms`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch rooms: ${errorText || response.statusText}`);
    }
    return response.json();
  }
};

// Dashboard API
export const dashboardAPI = {
  getStats: async () => {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch stats: ${errorText || response.statusText}`);
    }
    return response.json();
  }
};

// Availability API
export const availabilityAPI = {
  getSchedule: async (startDate, roomId) => {
    // Format date as YYYY-MM-DD
    const dateStr = startDate.toISOString().split('T')[0];
    const url = roomId
      ? `${API_BASE_URL}/availability?startDate=${dateStr}&roomId=${roomId}`
      : `${API_BASE_URL}/availability?startDate=${dateStr}`;

    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch availability (${response.status}): ${errorText || response.statusText}`);
    }

    return response.json();
  }
};

// Booking API
export const bookingAPI = {
  createBooking: async (bookingData) => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(bookingData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Failed to create booking');
      } catch (e) {
        throw new Error(`Failed to create booking (${response.status}): ${errorText || response.statusText}`);
      }
    }

    return response.json();
  },

  getMyRequests: async () => {
    const response = await fetch(`${API_BASE_URL}/bookings/my-requests`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch requests (${response.status}): ${errorText || response.statusText}`);
    }

    return response.json();
  },

  withdrawBooking: async (bookingId) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/withdraw`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to withdraw booking: ${errorText || response.statusText}`);
    }

    return response.json();
  },

  updateBooking: async (bookingId, bookingData) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(bookingData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Failed to update booking');
      } catch (e) {
        throw new Error(`Failed to update booking (${response.status}): ${errorText || response.statusText}`);
      }
    }

    return response.json();
  }
};

// User/Token management
export const userService = {
  saveToken: (token) => {
    localStorage.setItem('token', token);
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  removeToken: () => {
    localStorage.removeItem('token');
  },

  saveUserData: (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
  },

  getUserData: () => {
    const data = localStorage.getItem('user');
    return data ? JSON.parse(data) : null;
  },

  removeUserData: () => {
    localStorage.removeItem('user');
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  isAdmin: () => {
    const user = userService.getUserData();
    return user?.role === 'ADMIN';
  }
};
