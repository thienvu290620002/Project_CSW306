// Medical Records module
(function () {
    const { apiGet, showAlert } = window.AdminShared;
    let currentRecordId = null;

    // -----------------------------
    // Helper: format date
    // -----------------------------
    function formatDate(dateStr) {
        if (!dateStr || dateStr.startsWith('0001-01-01')) return ''; // bỏ ngày mặc định
        const date = new Date(dateStr);
        if (isNaN(date)) return '';
        return date.toLocaleDateString('vi-VN'); // dd/mm/yyyy
    }

    // -----------------------------
    // Load Medical Records Table
    // -----------------------------
    async function loadMedicalRecords() {
        try {
            const records = await apiGet('/api/medicalrecords');
            const tbody = document.querySelector('#pane-medicalrecords tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            records.forEach((r, index) => {
                const patientName = r.patientName || r.PatientName || 'N/A';
                const doctorName = r.doctorName || r.DoctorName || 'N/A';
                const date = formatDate(r.createdAt || r.CreatedAt || r.createAt || r.CreateAt || '');
                const diagnosis = r.diagnosis || r.Diagnosis || '';
                const recordId = r.id || r.Id || r.medicalRecordId || r.MedicalRecordId;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${patientName}</td>
                    <td>${doctorName}</td>
                    <td>${date}</td>
                    <td>${diagnosis}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary btn-view-record" data-record-id="${recordId}">
                            <i class="bi bi-eye me-1"></i>View
                        </button>
                    </td>`;
                tbody.appendChild(tr);
            });

            // Add event listeners
            document.querySelectorAll('.btn-view-record').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const recordId = e.currentTarget.getAttribute('data-record-id');
                    await viewMedicalRecordDetail(recordId);
                });
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load medical records', 'danger');
        }
    }

    // -----------------------------
    // View Medical Record Detail
    // -----------------------------
    async function viewMedicalRecordDetail(recordId) {
        try {
            const record = await apiGet(`/api/medicalrecords/${recordId}`);

            document.getElementById('detailPatientName').textContent = record.patientName || record.PatientName || 'N/A';
            document.getElementById('detailDoctorName').textContent = record.doctorName || record.DoctorName || 'N/A';
            document.getElementById('detailDate').textContent = formatDate(record.createdAt || record.CreatedAt || record.createAt || record.CreateAt);
            document.getElementById('detailDiagnosis').textContent = record.diagnosis || record.Diagnosis || 'N/A';
            document.getElementById('detailTreatment').textContent = record.prescription || record.Prescription || 'N/A';
            document.getElementById('detailNotes').textContent = record.notes || record.Notes || record.note || record.Note || 'N/A';

            // Load prescriptions
            const prescriptionTable = document.getElementById('detailPrescriptionTable');
            if (prescriptionTable) {
                try {
                    const prescriptions = await apiGet(`/api/medicalrecords/${recordId}/prescriptions`);
                    prescriptionTable.innerHTML = '';
                    if (prescriptions && prescriptions.length > 0) {
                        prescriptions.forEach((p, idx) => {
                            const tr = document.createElement('tr');
                            tr.innerHTML = `
                                <td>${idx + 1}</td>
                                <td>${p.medicineName || p.MedicineName || 'N/A'}</td>
                                <td>${p.quantity || p.Quantity || 0} ${p.unit || p.Unit || 'units'}</td>
                                <td class="text-muted fst-italic">-</td>
                            `;
                            prescriptionTable.appendChild(tr);
                        });
                    } else {
                        prescriptionTable.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No prescription data</td></tr>';
                    }
                } catch (err) {
                    console.error('Failed to load prescriptions:', err);
                    prescriptionTable.innerHTML = '<tr><td colspan="4" class="text-center text-danger">Failed to load prescription data</td></tr>';
                }
            }

            const modal = new bootstrap.Modal(document.getElementById('modalMedicalRecordDetail'));
            modal.show();
        } catch (err) {
            console.error(err);
            showAlert('Failed to load medical record details', 'danger');
        }
    }

    // -----------------------------
    // Load Prescriptions for Edit
    // -----------------------------
    async function loadPrescriptionsForEdit(recordId) {
        const prescriptionTable = document.getElementById('editPrescriptionTable');
        if (!prescriptionTable) return;

        try {
            const prescriptions = await apiGet(`/api/medicalrecords/${recordId}/prescriptions`);
            prescriptionTable.innerHTML = '';

            if (prescriptions && prescriptions.length > 0) {
                prescriptions.forEach((p, idx) => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${idx + 1}</td>
                        <td>${p.medicineName || p.MedicineName || 'N/A'}</td>
                        <td>${p.quantity || p.Quantity || 0} ${p.unit || p.Unit || 'units'}</td>
                        <td class="text-muted fst-italic">-</td>
                        <td>
                            <button class="btn btn-sm btn-danger btn-delete-prescription" data-detail-id="${p.prescriptionDetailId || p.PrescriptionDetailId}">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    `;
                    prescriptionTable.appendChild(tr);
                });

                document.querySelectorAll('.btn-delete-prescription').forEach(btn => {
                    btn.addEventListener('click', async (e) => {
                        const detailId = e.currentTarget.getAttribute('data-detail-id');
                        await deletePrescription(detailId);
                    });
                });
            } else {
                prescriptionTable.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No prescriptions added</td></tr>';
            }
        } catch (err) {
            console.error('Failed to load prescriptions:', err);
            prescriptionTable.innerHTML = '<tr><td colspan="5" class="text-center text-danger">Failed to load prescription data</td></tr>';
        }
    }

    // -----------------------------
    // Prescription Handlers
    // -----------------------------
    async function openAddPrescriptionModal() {
        try {
            const medicines = await apiGet('/api/medicines');
            const select = document.getElementById('prescriptionMedicineId');
            select.innerHTML = '<option value="">Select medicine...</option>';

            medicines.forEach(m => {
                const name = m.medicineName || m.MedicineName || 'Unknown';
                const id = m.id || m.Id || m.medicineId || m.MedicineId;
                const quantity = m.quantity || m.Quantity || 0;
                select.innerHTML += `<option value="${id}">${name} (Stock: ${quantity})</option>`;
            });

            document.getElementById('prescriptionRecordId').value = currentRecordId;
            document.getElementById('prescriptionQuantity').value = '1';

            const modal = new bootstrap.Modal(document.getElementById('modalAddPrescription'));
            modal.show();
        } catch (err) {
            console.error(err);
            showAlert('Failed to load medicines', 'danger');
        }
    }

    async function savePrescription() {
        try {
            const recordId = document.getElementById('prescriptionRecordId').value;
            const medicineId = document.getElementById('prescriptionMedicineId').value;
            const quantity = parseInt(document.getElementById('prescriptionQuantity').value);

            if (!medicineId || !quantity || quantity < 1) {
                showAlert('Please select a medicine and enter a valid quantity', 'warning');
                return;
            }

            const token = localStorage.getItem('token');
            const response = await fetch(`/api/medicalrecords/${recordId}/prescriptions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({ medicineId: parseInt(medicineId), quantity })
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error || 'Failed to add prescription');
            }

            showAlert('Prescription added successfully', 'success');

            const modal = bootstrap.Modal.getInstance(document.getElementById('modalAddPrescription'));
            modal.hide();

            await loadPrescriptionsForEdit(recordId);
        } catch (err) {
            console.error(err);
            showAlert(err.message || 'Failed to add prescription', 'danger');
        }
    }

    async function deletePrescription(detailId) {
        if (!confirm('Are you sure you want to delete this prescription?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/medicalrecords/prescriptions/${detailId}`, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + token }
            });

            if (!response.ok) throw new Error('Failed to delete prescription');

            showAlert('Prescription deleted successfully', 'success');
            await loadPrescriptionsForEdit(currentRecordId);
        } catch (err) {
            console.error(err);
            showAlert('Failed to delete prescription', 'danger');
        }
    }

    // -----------------------------
    // Event Listeners
    // -----------------------------
    document.getElementById('btnAddPrescription')?.addEventListener('click', openAddPrescriptionModal);
    document.getElementById('btnSavePrescription')?.addEventListener('click', savePrescription);

    // Export
    window.MedicalRecordsModule = {
        loadMedicalRecords
    };
})();
