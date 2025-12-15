// Dashboard module
(function () {
    const { apiGet, showAlert } = window.AdminShared;

    async function loadDashboardStats() {
        try {
            const [doctors, patients, appointments, records] = await Promise.all([
                apiGet('/api/doctors'),
                apiGet('/api/patients'),
                apiGet('/api/appointments'),
                apiGet('/api/medicalrecords')
            ]);

            document.getElementById('statDoctors').textContent = doctors.length ?? '-';
            document.getElementById('statPatients').textContent = patients.length ?? '-';
            document.getElementById('statNewMedicalRecords').textContent = records.length ?? '-';

            // appointments today
            const today = new Date().toISOString().substring(0, 10);
            const todayCount = (appointments || []).filter(a => {
                const time = a.appointmentTime || a.appointmenttime || a.AppointmentTime;
                if (!time) return false;
                const d = new Date(time).toISOString().substring(0, 10);
                return d === today;
            }).length;
            document.getElementById('statAppointmentsToday').textContent = todayCount;
        } catch (err) {
            console.error(err);
            showAlert('Failed to load dashboard stats', 'danger');
        }
    }

    // Export
    window.DashboardModule = {
        loadDashboardStats
    };
})();
