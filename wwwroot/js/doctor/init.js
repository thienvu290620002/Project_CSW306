// Initialize doctor dashboard
(function () {
    document.addEventListener('DOMContentLoaded', async function () {
        // Check authentication
        if (!window.DoctorShared.ensureAuthForDoctor()) return;

        await loadAllModules();
    });

    async function loadAllModules() {
        try {
            //  Load dashboard stats
            if (window.DoctorDashboard) {
                await window.DoctorDashboard.loadDoctorDashboardStats();
            }

            //  Load appointments
            let appointments = [];
            if (window.DoctorAppointments) {
                // loadDoctorAppointments đã trả về danh sách appointments
                appointments = await window.DoctorAppointments.loadDoctorAppointments();
            }

            //  Load patients từ appointments vừa lấy
            if (window.DoctorPatients) {
                await window.DoctorPatients.loadPatients(appointments);
            }

            //  Load medical records
            if (window.DoctorMedicalRecords) {
                await window.DoctorMedicalRecords.loadDoctorMedicalRecords();
            }

            //  Load schedules
            if (window.DoctorSchedules) {
                await window.DoctorSchedules.loadDoctorSchedules();
            }

            //  Load profile
            if (window.DoctorProfile) {
                await window.DoctorProfile.loadDoctorProfile();
            }


        } catch (err) {
            console.error('Error loading modules:', err);
        }
    }

    // Export cho refresh thủ công nếu cần
    window.DoctorInit = {
        loadAllModules
    };
})();
