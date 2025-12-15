(function () {
    const { apiGet, apiPost, showAlert, getAuthHeaders } = window.DoctorShared;

    // Render buttons dựa vào status
    function renderButtons(status, appId) {
        if (status === 'Pending') {
            return `
                <button class="btn btn-sm btn-outline-success btn-confirm-app" data-app-id="${appId}">
                    <i class="bi bi-check-circle"></i> Confirm
                </button>
                <button class="btn btn-sm btn-outline-danger btn-cancel-app" data-app-id="${appId}">
                    <i class="bi bi-x-circle"></i> Cancel
                </button>
            `;
        } else if (status === 'Confirm') {
            return `
                <button class="btn btn-sm btn-outline-secondary btn-complete-app" data-app-id="${appId}">
                    <i class="bi bi-check2-square"></i> Complete
                </button>
                <button class="btn btn-sm btn-outline-danger btn-cancel-app" data-app-id="${appId}">
                    <i class="bi bi-x-circle"></i> Cancel
                </button>
            `;
        } else {
            return `<span class="text-muted">No actions</span>`;
        }
    }

    async function loadDoctorAppointments() {
        try {
            const apps = await apiGet('/api/appointments/my-doctor-appointments');
            const tbody = document.querySelector('#pane-doc-appointments tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            apps.forEach((a, index) => {
                const dtRaw = a.appointmentTime || a.AppointmentTime;
                const dt = dtRaw ? new Date(dtRaw) : null;
                const date = dt ? dt.toISOString().substring(0, 10) : '';
                const time = dt ? dt.toISOString().substring(11, 16) : '';
                const status = a.status || a.Status || '';
                const patientName = a.patientName || a.PatientName || (a.patientId || a.PatientId || '');
                const appId = a.id || a.Id || a.appointmentId || a.AppointmentId;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${patientName}</td>
                    <td>${date}</td>
                    <td>${time}</td>
                    <td><span class="badge bg-secondary">${status}</span></td>
                    <td>${renderButtons(status, appId)}</td>
                `;
                tbody.appendChild(tr);
            });
            return apps;
        } catch (err) {
            console.error(err);
            showAlert('Failed to load appointments', 'danger');
        }
    }

    async function updateAppointmentStatus(appointmentId, newStatus) {
        try {
            const res = await fetch(`/api/appointments/${appointmentId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Update status failed');
            }

            showAlert(`Appointment ${newStatus.toLowerCase()}`, 'success');
            await loadDoctorAppointments();

            // Refresh dashboard stats
            if (window.DoctorDashboard) {
                await window.DoctorDashboard.loadDoctorDashboardStats();
            }
        } catch (err) {
            console.error(err);
            showAlert('Failed to update appointment status', 'danger');
        }
    }

    // Complete Appointment Logic
    const modalComplete = new bootstrap.Modal(document.getElementById('modalCompleteAppointment'));
    const btnSaveComplete = document.getElementById('btnSaveComplete');

    async function completeAppointment() {
        const id = document.getElementById('completeAppointmentId').value;
        const diagnosis = document.getElementById('completeDiagnosis').value;
        const prescription = document.getElementById('completePrescription').value;
        const note = document.getElementById('completeNote').value;

        if (!diagnosis) {
            showAlert('Please enter a diagnosis', 'warning');
            return;
        }

        try {
            const data = { diagnosis, prescription, note };
            await apiPost(`/api/appointments/${id}/complete`, data);

            showAlert('Appointment completed and medical record created', 'success');
            modalComplete.hide();
            await loadDoctorAppointments();

            if (window.DoctorDashboard) {
                await window.DoctorDashboard.loadDoctorDashboardStats();
            }
        } catch (err) {
            console.error(err);
            showAlert('Failed to complete appointment', 'danger');
        }
    }

    btnSaveComplete?.addEventListener('click', completeAppointment);

    // Event delegation cho các nút
    document.querySelector('#pane-doc-appointments tbody')?.addEventListener('click', (e) => {
        const confirmBtn = e.target.closest('.btn-confirm-app');
        const cancelBtn = e.target.closest('.btn-cancel-app');
        const completeBtn = e.target.closest('.btn-complete-app');

        let id, status;
        if (confirmBtn) {
            id = confirmBtn.getAttribute('data-app-id');
            status = 'Confirm';
        } else if (cancelBtn) {
            id = cancelBtn.getAttribute('data-app-id');
            status = 'Cancel';
        } else if (completeBtn) {
            id = completeBtn.getAttribute('data-app-id');
            document.getElementById('completeAppointmentId').value = id;
            document.getElementById('completeDiagnosis').value = '';
            document.getElementById('completePrescription').value = '';
            document.getElementById('completeNote').value = '';
            modalComplete.show();
            return;
        }

        if (id && status) {
            updateAppointmentStatus(parseInt(id), status);
        }
    });

    window.DoctorAppointments = {
        loadDoctorAppointments,
        updateAppointmentStatus
    };
})();
