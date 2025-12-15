// Initialize patient dashboard
(function () {
    document.addEventListener('DOMContentLoaded', function () {
        // Check authentication
        if (!window.PatientShared.ensureAuthForPatient()) {
            return;
        }

        // Load all modules
        loadAllModules();
    });

    async function loadAllModules() {
        try {
            // Load dashboard
            if (window.PatientDashboard) {
                await window.PatientDashboard.loadPatientDashboard();
            }

            // Load appointments
            if (window.PatientAppointments) {
                await window.PatientAppointments.loadPatientAppointments();
            }

            // Load doctors
            if (window.PatientDoctors) {
                await window.PatientDoctors.loadDoctors();
            }

            // Load medical records
            if (window.PatientMedicalRecords) {
                await window.PatientMedicalRecords.loadPatientMedicalRecords();
            }

            // Load profile
            if (window.PatientProfile) {
                await window.PatientProfile.loadPatientProfile();
            }
        } catch (err) {
            console.error('Error loading modules:', err);
        }
    }

    // Export for manual refresh
    window.PatientInit = {
        loadAllModules
    };
})();
