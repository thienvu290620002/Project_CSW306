// Doctor dashboard module
(function () {
    const { apiGet, showAlert } = window.DoctorShared;

    async function loadDoctorDashboardStats() {
        try {
            const [appointments, records] = await Promise.all([
                apiGet('/api/appointments'),
                apiGet('/api/medicalrecords')
            ]);

            const today = new Date().toISOString().substring(0, 10);
            const todayCount = (appointments || []).filter(a => {
                const t = a.appointmentTime || a.AppointmentTime;
                if (!t) return false;
                const d = new Date(t).toISOString().substring(0, 10);
                return d === today;
            }).length;

            document.getElementById('docStatAppointmentsToday').textContent = todayCount;
            document.getElementById('docStatNewMedicalRecords').textContent = (records || []).length;

            // Current patients from distinct appointment patient IDs
            const distinctPatients = new Set((appointments || []).map(a => a.patientId || a.PatientId));
            document.getElementById('docStatCurrentPatients').textContent = distinctPatients.size;
        } catch (err) {
            console.error(err);
            showAlert('Failed to load dashboard stats', 'danger');
        }
    }

    // Export
    window.DoctorDashboard = {
        loadDoctorDashboardStats
    };
})();
