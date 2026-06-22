const API_URL = '/api';

// Auth Token Helpers
function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function removeToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function getUser() {
  const userJson = localStorage.getItem('user');
  try {
    return userJson ? JSON.parse(userJson) : null;
  } catch (e) {
    return null;
  }
}

function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

// Wrapper for API requests
async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  
  // Set default headers
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      // If unauthorized, clear auth and redirect
      if (response.status === 401) {
        removeToken();
        showToast('Session expired. Redirecting to login...', 'danger');
        setTimeout(() => {
          window.location.href = '/login.html';
        }, 1500);
      }
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error.message);
    throw error;
  }
}

// Show Alert Toast
function showToast(message, type = 'success') {
  let toastContainer = document.getElementById('toast-container');
  
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.style.position = 'fixed';
    toastContainer.style.bottom = '20px';
    toastContainer.style.right = '20px';
    toastContainer.style.zIndex = '9999';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `glass-panel p-3 mb-2 text-white d-flex align-items-center gap-3`;
  toast.style.minWidth = '280px';
  toast.style.borderLeft = `4px solid ${type === 'success' ? '#10b981' : type === 'danger' ? '#ef4444' : '#f59e0b'}`;
  toast.style.animation = 'slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
  
  const icon = type === 'success' ? 'bi-check-circle-fill' : type === 'danger' ? 'bi-x-circle-fill' : 'bi-exclamation-triangle-fill';
  const iconColor = type === 'success' ? 'text-success' : type === 'danger' ? 'text-danger' : 'text-warning';

  toast.innerHTML = `
    <i class="bi ${icon} ${iconColor} fs-4"></i>
    <div style="flex: 1; font-weight: 500; font-size: 0.95rem;">${message}</div>
    <button type="button" class="btn-close btn-close-white" style="font-size: 0.75rem;" onclick="this.parentElement.remove()"></button>
  `;

  toastContainer.appendChild(toast);

  // Auto-remove toast after 4 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Check page permissions
function checkAccess(requiredRole) {
  const user = getUser();
  const token = getToken();

  if (!token || !user) {
    removeToken();
    window.location.href = '/login.html';
    return;
  }

  if (requiredRole && user.role !== requiredRole) {
    if (user.role === 'admin') {
      window.location.href = '/admin.html';
    } else {
      window.location.href = '/student.html';
    }
  }
}

// Log out handler
function logout() {
  removeToken();
  showToast('Logged out successfully!', 'success');
  setTimeout(() => {
    window.location.href = '/index.html';
  }, 1000);
}
