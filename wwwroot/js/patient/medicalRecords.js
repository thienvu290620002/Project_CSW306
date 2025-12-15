// Patient medical records module
(function () {
    const { apiGet, showAlert } = window.PatientShared;

    async function loadPatientMedicalRecords() {
        try {
            const records = await apiGet('/api/medicalrecords/my-records');
            const tbody = document.querySelector('#pane-user-medicalrecords tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            records.forEach((r, index) => {
                const date = (r.createdAt || r.CreatedAt || '').toString().substring(0, 10);
                const diagnosis = r.diagnosis || r.Diagnosis || '';
                const doctorName = r.doctorName || r.DoctorName || (r.doctorId || r.DoctorId || '');

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${doctorName}</td>
                    <td>${date}</td>
                    <td>${diagnosis}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-secondary">
                            <i class="bi bi-eye"></i> View
                        </button>
                    </td>`;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load medical records', 'danger');
        }
    }

    // Export
    window.PatientMedicalRecords = {
        loadPatientMedicalRecords
    };
})();
