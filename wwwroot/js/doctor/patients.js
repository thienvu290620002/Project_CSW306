(function () {
    const { showAlert } = window.DoctorShared;

    async function loadPatients(appointments) {
        try {
            if (!appointments || !appointments.length) {
                showAlert('No appointments found to extract patients', 'info');
                return;
            }

            const tbody = document.querySelector('#pane-doc-patients tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            // Lọc unique patients theo patient Id
            const patientMap = {};
            appointments.forEach(a => {
                if (!a.patient) return;
                const patientId = a.patient.patientId;

                const appTime = new Date(a.appointmentTime);
                const existing = patientMap[patientId];

                // Cập nhật lastVisit nếu appointment mới hơn
                if (!existing || appTime > existing.lastVisit) {
                    patientMap[patientId] = {
                        ...a.patient,
                        lastVisit: appTime
                    };
                }
            });


            const patients = Object.values(patientMap);

            tbody.innerHTML = ''; // xóa hết nội dung cũ
            patients.forEach((p, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${p.fullName || ''}</td>
        <td>${p.email || ''}</td>
        <td>${p.phone || ''}</td>
        <td>${p.lastVisit ? p.lastVisit.toISOString().substring(0, 10) : '-'}</td>
        <td>${p.address || '-'}</td>
    `;
                tbody.appendChild(tr);
            });



        } catch (err) {
            console.error(err);
            showAlert('Failed to load patients', 'danger');
        }
    }

    window.DoctorPatients = {
        loadPatients
    };
})();
