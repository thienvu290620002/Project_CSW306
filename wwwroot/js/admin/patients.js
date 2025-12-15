(async function () {
    const { apiGet, apiPost, apiPut, apiDelete, showAlert } = window.AdminShared;

    let patientsCache = [];
    let genders = [];
    let editingPatientId = null;

    const tbody = document.getElementById('tblPatientsBody');
    const modalEl = document.getElementById('modalPatientForm');
    const modalInstance = new bootstrap.Modal(modalEl);

    async function loadGenders() {
        try {
            genders = await apiGet('/api/genders');
            const sel = document.getElementById('patGender');
            sel.innerHTML = `<option value="">-- Select Gender --</option>` +
                genders.map(g => `<option value="${g.genderId}">${g.name}</option>`).join('');
        } catch (err) {
            console.error(err);
            showAlert('Failed to load genders', 'danger');
        }
    }

    async function loadPatients() {
        try {
            patientsCache = await apiGet('/api/patients');
            tbody.innerHTML = '';
            patientsCache.forEach((p, index) => {
                const genderName = genders.find(g => g.genderId === p.genderId)?.name || '';
                const tr = document.createElement('tr');
                tr.dataset.patientId = p.id;
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${p.fullName}</td>
                    <td>${p.email}</td>
                    <td>${p.phone || ''}</td>
                    <td>${genderName}</td>
                    <td>${p.dob ? p.dob.substring(0, 10) : ''}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-secondary btn-edit">Edit</button>
                        <button class="btn btn-sm btn-outline-danger btn-delete">Delete</button>
                    </td>`;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load patients', 'danger');
        }
    }

    function openPatientModal(patient = null) {
        editingPatientId = patient?.id || null;

        document.getElementById('patFullName').value = patient?.fullName || '';
        document.getElementById('patEmail').value = patient?.email || '';
        document.getElementById('patPhone').value = patient?.phone || '';
        document.getElementById('patAddress').value = patient?.address || '';
        document.getElementById('patGender').value = patient?.genderId?.toString() || '';
        document.getElementById('patDob').value = patient?.dob?.substring(0, 10) || '';
        document.getElementById('patPassword').value = '';

        modalInstance.show();
        setTimeout(() => document.getElementById('patFullName').focus(), 100);
    }

    async function savePatientFromModal() {
        const fullName = document.getElementById('patFullName').value.trim();
        const email = document.getElementById('patEmail').value.trim();
        const phone = document.getElementById('patPhone').value.trim();
        const address = document.getElementById('patAddress').value.trim();
        const dobVal = document.getElementById('patDob').value;
        const passwordVal = document.getElementById('patPassword').value;
        const genderVal = document.getElementById('patGender').value;

        if (!fullName || !email) {
            showAlert('Full Name and Email are required', 'warning');
            return;
        }

        const payload = {
            fullName,
            email,
            phone: phone || undefined,
            address: address || undefined,
            dob: dobVal ? new Date(dobVal).toISOString() : null,
            genderId: genderVal ? parseInt(genderVal) : null
        };

        if (passwordVal) payload.password = passwordVal;

        console.log('Payload to save:', payload);

        try {
            if (editingPatientId) {
                await apiPut(`/api/patients/${editingPatientId}`, payload);
                showAlert('Patient updated successfully', 'success');
            } else {
                payload.role = 'Patient';
                await apiPost('/api/patients', payload);
                showAlert('Patient created successfully', 'success');
            }
            modalInstance.hide();
            editingPatientId = null;
            await loadPatients();
        } catch (err) {
            console.error(err);
            // show server error message if exists
            let msg = editingPatientId ? 'Failed to update patient' : 'Failed to create patient';
            if (err?.detail) msg += `: ${err.detail}`;
            showAlert(msg, 'danger');
        }
    }

    tbody.addEventListener('click', (e) => {
        const tr = e.target.closest('tr');
        if (!tr) return;
        const patientId = tr.dataset.patientId;
        if (!patientId) return;
        const patient = patientsCache.find(p => p.id?.toString() === patientId);
        if (!patient) return;

        if (e.target.classList.contains('btn-edit')) {
            openPatientModal(patient);
        } else if (e.target.classList.contains('btn-delete')) {
            if (!confirm(`Are you sure you want to delete ${patient.fullName}?`)) return;
            apiDelete(`/api/patients/${patient.id}`)
                .then(() => { showAlert('Patient deleted successfully', 'success'); loadPatients(); })
                .catch(() => showAlert('Failed to delete patient', 'danger'));
        }
    });

    document.getElementById('btnPatientSave')?.addEventListener('click', savePatientFromModal);
    document.querySelector('[data-bs-target="#modalPatientForm"]')?.addEventListener('click', () => openPatientModal(null));

    document.addEventListener('DOMContentLoaded', async () => {
        await loadGenders();
        await loadPatients();
    });
})();
