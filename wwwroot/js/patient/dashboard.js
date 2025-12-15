// Patient dashboard module
(function () {
    const { apiGet, showAlert } = window.PatientShared;

    async function loadPatientDashboard() {
        try {
            const userId = localStorage.getItem('userId');
            const fullName = localStorage.getItem('fullName') || '';
            const email = localStorage.getItem('email') || '';
            const phone = localStorage.getItem('phone') || '';

            document.getElementById('userDashName').textContent = fullName;
            document.getElementById('userDashEmail').textContent = email;
            document.getElementById('userDashPhone').textContent = phone;
        } catch (err) {
            console.error(err);
            showAlert('Failed to load dashboard', 'danger');
        }
    }

    // Export
    window.PatientDashboard = {
        loadPatientDashboard
    };
})();
