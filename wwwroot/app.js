/* ========================================
   CLINIC APPOINTMENT - SHARED UTILITIES
   ======================================== */

// Toast Notification System
const Toast = {
  container: null,
  
  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        display: flex;
        flex-direction: column;
        gap: 10px;
      `;
      document.body.appendChild(this.container);
    }
  },
  
  show(message, type = 'info', duration = 4000) {
    this.init();
    
    const toast = document.createElement('div');
    toast.className = `toast-item animate-slide-down`;
    
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    
    const colors = {
      success: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      error: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      warning: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      info: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    };
    
    toast.style.cssText = `
      background: ${colors[type] || colors.info};
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 0.75rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 300px;
      max-width: 400px;
      font-weight: 500;
      cursor: pointer;
    `;
    
    toast.innerHTML = `
      <span style="font-size: 1.25rem;">${icons[type] || icons.info}</span>
      <span style="flex: 1;">${message}</span>
      <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; font-size: 1.25rem; cursor: pointer; padding: 0; line-height: 1;">&times;</button>
    `;
    
    toast.onclick = () => toast.remove();
    
    this.container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideUp 300ms ease-out reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
  
  success(message, duration) {
    this.show(message, 'success', duration);
  },
  
  error(message, duration) {
    this.show(message, 'error', duration);
  },
  
  warning(message, duration) {
    this.show(message, 'warning', duration);
  },
  
  info(message, duration) {
    this.show(message, 'info', duration);
  }
};

// Loading Spinner Overlay
const Loading = {
  overlay: null,
  
  show(message = 'Loading...') {
    if (!this.overlay) {
      this.overlay = document.createElement('div');
      this.overlay.className = 'spinner-overlay';
      this.overlay.innerHTML = `
        <div style="text-align: center;">
          <div class="spinner-border spinner-border-custom" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p style="color: white; margin-top: 1rem; font-weight: 500;">${message}</p>
        </div>
      `;
      document.body.appendChild(this.overlay);
    }
    this.overlay.style.display = 'flex';
  },
  
  hide() {
    if (this.overlay) {
      this.overlay.style.display = 'none';
    }
  }
};

// Form Validation Helpers
const Validation = {
  email(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },
  
  phone(phone) {
    const re = /^[0-9]{10,11}$/;
    return re.test(phone.replace(/[\s-]/g, ''));
  },
  
  password(password) {
    return password.length >= 6;
  },
  
  required(value) {
    return value && value.trim().length > 0;
  },
  
  showError(input, message) {
    const formGroup = input.closest('.mb-3') || input.parentElement;
    let errorDiv = formGroup.querySelector('.invalid-feedback');
    
    if (!errorDiv) {
      errorDiv = document.createElement('div');
      errorDiv.className = 'invalid-feedback';
      formGroup.appendChild(errorDiv);
    }
    
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    input.classList.add('is-invalid');
  },
  
  clearError(input) {
    const formGroup = input.closest('.mb-3') || input.parentElement;
    const errorDiv = formGroup.querySelector('.invalid-feedback');
    
    if (errorDiv) {
      errorDiv.style.display = 'none';
    }
    input.classList.remove('is-invalid');
  },
  
  clearAllErrors(form) {
    const inputs = form.querySelectorAll('.is-invalid');
    inputs.forEach(input => this.clearError(input));
  }
};

// Date/Time Formatters
const Format = {
  date(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  },
  
  time(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  },
  
  datetime(dateString) {
    if (!dateString) return '';
    return `${this.date(dateString)} ${this.time(dateString)}`;
  },
  
  currency(amount) {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }
};

// API Helper
const API = {
  baseURL: '/api',
  
  getHeaders() {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  },
  
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers
      }
    };
    
    try {
      const response = await fetch(url, config);
      const text = await response.text();
      let data;
      
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      
      if (!response.ok) {
        throw new Error(data?.message || data || `Request failed with status ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },
  
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },
  
  post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};

// Password Strength Indicator
function initPasswordStrength(passwordInput, strengthIndicator) {
  if (!passwordInput || !strengthIndicator) return;
  
  passwordInput.addEventListener('input', () => {
    const password = passwordInput.value;
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    const levels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const colors = ['#ef4444', '#f59e0b', '#eab308', '#10b981', '#059669'];
    
    strengthIndicator.textContent = password ? levels[Math.min(strength, 4)] : '';
    strengthIndicator.style.color = password ? colors[Math.min(strength, 4)] : '';
  });
}

// Debounce function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Toast, Loading, Validation, Format, API, initPasswordStrength, debounce };
}
