// Shared utilities for admin dashboard modules

// API helper functions
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Authorization': 'Bearer ' + token
    };
}

async function apiGet(path) {
    const res = await fetch(path, {
        method: 'GET',
        headers: getAuthHeaders()
    });

    if (!res.ok) {
        throw new Error('API ' + path + ' failed with status ' + res.status);
    }

    return await res.json();
}

async function apiPost(path, data) {
    const res = await fetch(path, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeaders()
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `POST ${path} failed`);
    }

    return await res.json();
}

async function apiPut(path, data) {
    const res = await fetch(path, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeaders()
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `PUT ${path} failed`);
    }

    return res.status === 204 ? null : await res.json();
}

async function apiDelete(path) {
    const res = await fetch(path, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });

    if (!res.ok) {
        throw new Error(`DELETE ${path} failed with status ${res.status}`);
    }

    return res.status === 204 ? null : await res.json();
}

// Alert helper
const alertPlaceholder = document.getElementById('alertPlaceholder');

function showAlert(message, type = 'info') {
    if (!alertPlaceholder) return;
    alertPlaceholder.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
}

// Auth check
function ensureAuthForAdmin() {
    const token = localStorage.getItem('token');
    const role = (localStorage.getItem('role') || '').toLowerCase();
    const fullName = localStorage.getItem('fullName') || '';

    if (!token) {
        window.location.href = '/';
        return false;
    }

    if (role !== 'admin' && role !== 'doctor') {
        showAlert('You do not have permission to view this page.', 'danger');
        setTimeout(() => window.location.href = '/', 1500);
        return false;
    }

    const navUser = document.getElementById('navUser');
    if (navUser) {
        navUser.textContent = `${fullName} (${role})`;
    }

    return true;
}

// Logout handler
document.getElementById('btnLogout')?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('fullName');
    window.location.href = '/';
});

// Export for use in other modules
window.AdminShared = {
    apiGet,
    apiPost,
    apiPut,
    apiDelete,
    showAlert,
    ensureAuthForAdmin,
    getAuthHeaders
};
