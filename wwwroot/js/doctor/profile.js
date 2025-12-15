(function () {
    const { apiGet, showAlert } = window.DoctorShared;

    async function loadDoctorProfile() {
        try {
            const profile = await apiGet('/api/doctors/profile'); 
            //console.log('Doctor profile:', profile);

            // Update HTML
            document.getElementById('doctorFullName').textContent = profile.fullName || 'N/A';
            document.getElementById('doctorEmail').textContent = `Email: ${profile.email || '-'}`;
            document.getElementById('doctorPhone').textContent = `Phone: ${profile.phone || '-'}`;
            document.getElementById('doctorSpecialization').textContent = `Specialization: ${profile.specialization || '-'}`;
            document.getElementById('doctorExperience').textContent = `Experience: ${profile.experience || '-'}`;
        } catch (err) {
            console.error(err);
            showAlert('Failed to load doctor profile', 'danger');
        }
    }

    window.DoctorProfile = {
        loadDoctorProfile
    };
})();
