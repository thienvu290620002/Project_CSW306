// Prescriptions module
(function () {
    const { apiGet, showAlert } = window.AdminShared;

    async function loadPrescriptions() {
        try {
            const pres = await apiGet('/api/prescriptiondetails');
            const tbody = document.querySelector('#pane-prescriptions tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            pres.forEach((p, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${p.medicalRecordId || p.MedicalRecordId || ''}</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>
                        <button class="btn btn-sm btn-outline-secondary">View</button>
                        <button class="btn btn-sm btn-outline-secondary">Edit</button>
                    </td>`;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load prescriptions', 'danger');
        }
    }

    // Export
    window.PrescriptionsModule = {
        loadPrescriptions
    };
})();
