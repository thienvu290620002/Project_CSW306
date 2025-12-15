// Shared utilities for patient dashboard
(function () {
    // API helper functions
    function getAuthHeaders() {
        const token = localStorage.getItem("token");
        return { Authorization: "Bearer " + token };
    }

    async function apiGet(path) {
        const res = await fetch(path, {
            method: "GET",
            headers: getAuthHeaders(),
        });
        if (!res.ok) throw new Error("API " + path + " failed: " + res.status);
        return await res.json();
    }

    async function apiPost(path, data) {
        const res = await fetch(path, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaders(),
            },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const text = await res.text();
            throw new Error(text || `POST ${path} failed`);
        }
        return await res.json();
    }

    async function apiPut(url, body) {
        const res = await fetch(url, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaders(),
            },
            body: JSON.stringify(body),
        });

        if (!res.ok) {
            let errorText = await res.text();
            throw new Error(errorText || "PUT request failed");
        }

        // ⛔ Tránh lỗi Unexpected end of JSON input
        const text = await res.text();
        return text ? JSON.parse(text) : {}; // nếu rỗng -> trả object trống
    }

    // Alert helper
    const alertPlaceholder = document.getElementById("alertPlaceholder");

    function showAlert(message, type = "info") {
        if (!alertPlaceholder) return;
        alertPlaceholder.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>`;
    }

    // Auth check for patient
    function ensureAuthForPatient() {
        const token = localStorage.getItem("token");
        const role = (localStorage.getItem("role") || "").toLowerCase();
        const fullName = localStorage.getItem("fullName") || "";

        if (!token) {
            window.location.href = "/";
            return false;
        }

        if (role !== "patient") {
            showAlert(
                "You do not have permission to view this page.",
                "danger"
            );
            setTimeout(() => (window.location.href = "/"), 1500);
            return false;
        }

        const navUser = document.getElementById("navUser");
        if (navUser) {
            navUser.innerHTML = `<i class="bi bi-person-circle me-1"></i>${fullName}`;
        }

        return true;
    }

    // Logout handler
    document.getElementById("btnLogout")?.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("fullName");
        window.location.href = "/";
    });

    // Export
    window.PatientShared = {
        apiGet,
        apiPost,
        apiPut,
        showAlert,
        ensureAuthForPatient,
        getAuthHeaders,
    };
})();
