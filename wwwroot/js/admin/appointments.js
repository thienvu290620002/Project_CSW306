// /js/admin/appointments.js
(function () {
    const { apiGet, apiPost, apiPut, showAlert } = window.AdminShared;

    // --- Render nút theo trạng thái ---
    function renderButtons(status) {
        if (status === 'Pending') {
            return `
                <button class="btn btn-sm btn-outline-success btn-confirm">Confirm</button>
                <button class="btn btn-sm btn-outline-danger btn-cancel">Cancel</button>
            `;
        } else if (status === 'Confirm') {
            return `
                <button class="btn btn-sm btn-outline-primary btn-complete">Complete</button>
                <button class="btn btn-sm btn-outline-danger btn-cancel">Cancel</button>
            `;
        } else {
            return `<span class="text-muted">No actions</span>`;
        }
    }

    // --- Load bảng appointments ---
    async function loadAppointments() {
        try {
            const apps = await apiGet('/api/appointments');
            const tbody = document.querySelector('#pane-appointments tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            apps.forEach((a, index) => {
                const dateTime = a.appointmentTime || a.AppointmentTime;
                const dt = dateTime ? new Date(dateTime) : null;
                const date = dt ? dt.toISOString().substring(0, 10) : '';
                const time = dt ? dt.toISOString().substring(11, 16) : '';
                const status = a.status || a.Status || '';

                const patName = a.patientName || a.PatientName || a.patientId || a.PatientId || 'Unknown';
                const docName = a.doctorName || a.DoctorName || a.doctorId || a.DoctorId || 'Unknown';

                const tr = document.createElement('tr');
                tr.dataset.appointmentId = a.appointmentId || a.Id || a.id;

                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${patName}</td>
                    <td>${docName}</td>
                    <td>${date}</td>
                    <td>${time}</td>
                    <td><span class="badge bg-secondary">${status}</span></td>
                    <td>${renderButtons(status)}</td>
                `;

                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load appointments', 'danger');
        }
    }

    // --- Load patients & doctors cho form ---
    async function loadPatientsAndDoctors() {
        try {
            const patients = await apiGet('/api/patients');
            const doctors = await apiGet('/api/doctors');

            const patientSelect = document.getElementById('appointmentPatientId');
            const doctorSelect = document.getElementById('appointmentDoctorId');

            patientSelect.innerHTML = '<option value="">Select patient...</option>';
            doctorSelect.innerHTML = '<option value="">Select doctor...</option>';

            patients.forEach(p => {
                const id = p.id ?? p.patientId ?? p.PatientId;
                const name = p.fullName ?? p.name ?? p.PatientName ?? p.FullName;
                if (id && name) {
                    const opt = document.createElement('option');
                    opt.value = id;
                    opt.textContent = name;
                    patientSelect.appendChild(opt);
                }
            });

            doctors.forEach(d => {
                const id = d.id ?? d.doctorId ?? d.DoctorId;
                const name = d.fullName ?? d.name ?? d.DoctorName ?? d.FullName;
                if (id && name) {
                    const opt = document.createElement('option');
                    opt.value = id;
                    opt.textContent = name;
                    doctorSelect.appendChild(opt);
                }
            });
        } catch (err) {
            console.error('Failed to load patients/doctors', err);
            showAlert('Failed to load patients/doctors', 'danger');
        }
    }

    // --- Event delegation cho table ---
    function bindEvents() {
        const tbody = document.querySelector('#pane-appointments tbody');
        if (!tbody) return;

        tbody.addEventListener('click', async (e) => {
            const tr = e.target.closest('tr');
            if (!tr) return;
            const appointmentId = tr.dataset.appointmentId;
            if (!appointmentId) return;

            try {
                if (e.target.classList.contains('btn-confirm')) {
                    await apiPut(`/api/appointments/${appointmentId}/status`, { status: 'Confirm' });
                    showAlert('Appointment confirmed', 'success');
                }
                if (e.target.classList.contains('btn-complete')) {
                    await apiPut(`/api/appointments/${appointmentId}/status`, { status: 'Complete' });
                    showAlert('Appointment completed', 'success');
                }
                if (e.target.classList.contains('btn-cancel')) {
                    await apiPut(`/api/appointments/${appointmentId}/status`, { status: 'Cancel' });
                    showAlert('Appointment canceled', 'warning');
                }
                loadAppointments();
            } catch (err) {
                console.error(err);
                showAlert('Failed to update appointment', 'danger');
            }
        });
    }

    // --- DOMContentLoaded ---
    document.addEventListener('DOMContentLoaded', () => {
        bindEvents();
        loadAppointments();

        const btnAdd = document.getElementById('btnAddAppointment');
        if (btnAdd) {
            btnAdd.addEventListener('click', async () => {
                await loadPatientsAndDoctors();
                const modal = new bootstrap.Modal(document.getElementById('modalAppointmentForm'));
                modal.show();
            });
        }

        const form = document.getElementById('appointmentForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();

                const patientId = form.querySelector('#appointmentPatientId').value;
                const doctorId = form.querySelector('#appointmentDoctorId').value;
                const date = form.querySelector('#appointmentDate').value;
                const time = form.querySelector('#appointmentTime').value;

                if (!patientId || !doctorId || !date || !time) {
                    showAlert('Please fill all fields', 'warning');
                    return;
                }

                const appointmentTime = `${date}T${time}:00`;

                try {
                    await apiPost('/api/appointments', {
                        patientId,
                        doctorId,
                        appointmentTime,
                        status: 'Pending'
                    });
                    showAlert('Appointment created', 'success');

                    form.reset();

                    const modalEl = document.getElementById('modalAppointmentForm');
                    const modal = bootstrap.Modal.getInstance(modalEl);
                    modal.hide();

                    loadAppointments();
                } catch (err) {
                    console.error(err);
                    showAlert('Failed to create appointment', 'danger');
                }
            });
        }
    });

    window.AppointmentsModule = { loadAppointments };
})();
