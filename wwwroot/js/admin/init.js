// Initialize admin dashboard - load all modules on page load
(function () {
    // Wait for DOM to be ready
    document.addEventListener('DOMContentLoaded', function () {
        // Check authentication
        if (!window.AdminShared.ensureAuthForAdmin()) {
            return;
        }

        // Load all initial data
        loadAllModules();
    });

    async function loadAllModules() {
        try {
            // Load dashboard stats
            if (window.DashboardModule) {
                await window.DashboardModule.loadDashboardStats();
            }

            // Load doctors
            if (window.DoctorsModule) {
                await window.DoctorsModule.loadDoctors();
            }

            // Load patients
            if (window.PatientsModule) {
                await window.PatientsModule.loadPatients();
            }

            // Load schedules
            if (window.SchedulesModule) {
                await window.SchedulesModule.loadSchedules();
            }

            // Load appointments
            if (window.AppointmentsModule) {
                await window.AppointmentsModule.loadAppointments();
            }

            // Load medical records
            if (window.MedicalRecordsModule) {
                await window.MedicalRecordsModule.loadMedicalRecords();
            }

            // Load prescriptions
            if (window.PrescriptionsModule) {
                await window.PrescriptionsModule.loadPrescriptions();
            }

            // Load medicines
            if (window.MedicinesModule) {
                await window.MedicinesModule.loadMedicines();
            }
        } catch (err) {
            console.error('Error loading modules:', err);
        }
    }

    // Export for manual refresh
    window.AdminInit = {
        loadAllModules
    };
})();
