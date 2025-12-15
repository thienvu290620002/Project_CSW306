// Doctors module
(function () {
    const { apiGet, apiPost, apiPut, apiDelete, showAlert } = window.AdminShared;

    let allDoctors = [];
    let allRooms = [];
    const tbody = document.getElementById('tblDoctorsBody');
    const modalEl = document.getElementById('modalDoctorForm');
    const modalInstance = new bootstrap.Modal(modalEl);
    let editingDoctorId = null;

    // Load danh sách phòng
    async function loadRooms() {
        try {
            allRooms = await apiGet('/api/rooms'); // [{roomId:1, roomNumber:"101"}, ...]
            const roomSelect = document.getElementById('docRoom');
            if (!roomSelect) return;
            roomSelect.innerHTML = '<option value="">-- Select Room --</option>';
            allRooms.forEach(r => {
                const option = document.createElement('option');
                option.value = r.roomId;
                option.textContent = r.roomNumber;
                roomSelect.appendChild(option);
            });
        } catch (err) {
            console.error('Failed to load rooms', err);
            showAlert('Failed to load rooms', 'danger');
        }
    }

    // Load và render danh sách bác sĩ
    async function loadDoctors() {
        try {
            allDoctors = await apiGet('/api/doctors'); // Lấy tất cả bác sĩ
            // Nếu backend trả thêm isActive, mới filter được:
            // const activeDoctors = allDoctors.filter(d => d.isActive === true);
            const doctorsToShow = allDoctors; // hiện tại hiển thị tất cả

            tbody.innerHTML = '';
            doctorsToShow.forEach((d, index) => {
                const name = d.fullName || d.FullName || '';
                const email = d.email || d.Email || '';
                const phone = d.phone || d.Phone || '';
                const specialty = d.specialization || d.Specialization || '';
                // Tìm room theo roomId
                const roomObj = allRooms.find(r => r.roomId == (d.roomId || d.RoomId));
                const room = roomObj ? roomObj.roomNumber : '';
                // Status hiển thị luôn Active, có thể update khi backend có isActive
                const statusBadge = '<span class="badge bg-success">Active</span>';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${name}</td>
                <td>${email}</td>
                <td>${phone}</td>
                <td>${specialty}</td>
                <td>${room}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-sm btn-outline-secondary btn-edit">Edit</button>
                    <button class="btn btn-sm btn-outline-danger btn-delete">Delete</button>
                </td>`;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load doctors', 'danger');
        }
    }

    // Thêm / cập nhật bác sĩ
    async function saveDoctorFromModal() {
        const isEdit = !!editingDoctorId;
        const roomValue = document.getElementById('docRoom')?.value;
        const genderEl = document.getElementById('docGender');

        const payload = isEdit
            ? { // update
                specialization: document.getElementById('docSpecialization').value.trim() || undefined,
                experience: document.getElementById('docExperience').value
                    ? parseInt(document.getElementById('docExperience').value)
                    : undefined,
                roomId: roomValue ? parseInt(roomValue) : undefined,
                biography: document.getElementById('docBiography').value.trim() || null,
                // include gender for update similar to patient behavior
                ...(genderEl ? { genderId: genderEl.value ? parseInt(genderEl.value) : undefined } : {})
            }
            : { // create
                fullName: document.getElementById('docFullName').value.trim(),
                email: document.getElementById('docEmail').value.trim(),
                phone: document.getElementById('docPhone').value.trim(),
                password: document.getElementById('docPassword').value || undefined,
                specialization: document.getElementById('docSpecialization').value.trim(),
                biography: document.getElementById('docBiography').value.trim() || null,
                experience: document.getElementById('docExperience').value
                    ? parseInt(document.getElementById('docExperience').value)
                    : null,
                roomId: roomValue ? parseInt(roomValue) : null,
                // include gender on create if the field exists
                ...(genderEl ? { genderId: genderEl.value ? parseInt(genderEl.value) : undefined } : {})
            };
        console.log('Update payload:', payload);


        try {
            if (isEdit) {
                await apiPut(`/api/doctors/${editingDoctorId}`, payload);
                showAlert('Doctor updated successfully', 'success');
            } else {
                await apiPost('/api/doctors', payload);
                showAlert('Doctor created successfully', 'success');
            }

            modalInstance.hide();
            editingDoctorId = null;
            await loadDoctors();
            if (window.DashboardModule) {
                await window.DashboardModule.loadDashboardStats();
            }
        } catch (err) {
            console.error(err);
            showAlert(isEdit ? 'Failed to update doctor' : 'Failed to create doctor', 'danger');
        }
    }

    // Event delegation: Edit / Delete
    tbody.addEventListener('click', async (e) => {
        const tr = e.target.closest('tr');
        if (!tr) return;
        const index = tr.rowIndex - 1;
        const doctor = allDoctors[index];

        if (e.target.classList.contains('btn-edit')) {
            editingDoctorId = doctor.id || doctor.Id || doctor.doctorId;

            // Load rooms trước khi set giá trị
            await loadRooms();

            document.getElementById('docFullName').value = doctor.fullName || doctor.FullName || '';
            document.getElementById('docEmail').value = doctor.email || doctor.Email || '';
            document.getElementById('docPhone').value = doctor.phone || doctor.Phone || '';
            document.getElementById('docSpecialization').value = doctor.specialization || doctor.Specialization || '';
            document.getElementById('docBiography').value = doctor.biography || doctor.Biography || '';
            document.getElementById('docExperience').value = doctor.experience || doctor.Experience || '';
            document.getElementById('docRoom').value = doctor.roomId || '';

            // Set gender value if the input exists. Support multiple source property names.
            const genderEl = document.getElementById('docGender');
            if (genderEl) {
                genderEl.value = doctor.gender || doctor.Gender || doctor.sex || '';
            }

            document.getElementById('docPassword').value = '';
            modalInstance.show();
        }

        if (e.target.classList.contains('btn-delete')) {
            if (!confirm(`Are you sure you want to delete doctor "${doctor.fullName}"?`)) return;
            try {
                await apiDelete(`/api/doctors/${doctor.id || doctor.Id || doctor.doctorId}`);
                showAlert('Doctor deleted successfully', 'success');
                await loadDoctors();
                if (window.DashboardModule) {
                    await window.DashboardModule.loadDashboardStats();
                }
            } catch (err) {
                console.error(err);
                showAlert('Failed to delete doctor', 'danger');
            }
        }
    });

    // Button lưu modal
    document.getElementById('btnDoctorSave')?.addEventListener('click', saveDoctorFromModal);

    // Handle Add Doctor button: reset form
    document.querySelector('[data-bs-target="#modalDoctorForm"]').addEventListener('click', () => {
        editingDoctorId = null;
        document.getElementById('doctorForm').reset();
        document.getElementById('docRoom').value = '';
        // clear gender on new add if exists
        const genderEl = document.getElementById('docGender');
        if (genderEl) genderEl.value = '';
    });

    // Load rooms ngay khi page load
    loadRooms();

    window.DoctorsModule = { loadDoctors };
})();
