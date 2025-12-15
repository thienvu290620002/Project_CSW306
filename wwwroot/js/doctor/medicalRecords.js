
//(function () {
//    const { apiGet, apiPost, showAlert } = window.DoctorShared;

//    // Elements
//    const modalPrescriptionElement = document.getElementById('modalAddPrescription');
//    const modalPrescription = new bootstrap.Modal(modalPrescriptionElement);

//    // Form Inputs
//    const selectMedicine = document.getElementById('prescriptionMedicineId');
//    const inputQuantity = document.getElementById('prescriptionQuantity');
//    const spanStock = document.getElementById('medicineStock');

//    // Buttons & Containers
//    const btnAddPrescriptionItem = document.getElementById('btnAddPrescriptionItem');
//    const listPrescriptionItems = document.getElementById('prescriptionItemsList');
//    const btnMarkDispensed = document.getElementById('btnMarkDispensed'); // Nút update status trong modal
//    const addMedicineFormCard = modalPrescriptionElement.querySelector('.card.bg-light'); // Form thêm thuốc

//    // State
//    let currentMedicalRecordId = null;
//    let isCurrentRecordDispensed = false; // Biến cờ để kiểm tra trạng thái
//    let medicinesList = [];

//    // --- 1. Load Medicines (Giữ nguyên) ---
//    async function loadMedicines() {
//        try {
//            medicinesList = await apiGet('/api/medicines');
//            selectMedicine.innerHTML = '<option value="">Select medicine...</option>';
//            medicinesList.forEach(m => {
//                const opt = document.createElement('option');
//                opt.value = m.medicineId || m.MedicineId;
//                opt.textContent = m.medicineName || m.MedicineName;
//                opt.setAttribute('data-stock', m.quantity || m.Quantity);
//                opt.setAttribute('data-unit', 'units');
//                selectMedicine.appendChild(opt);
//            });
//        } catch (err) {
//            console.error('Failed to load medicines', err);
//        }
//    }

//    selectMedicine?.addEventListener('change', () => {
//        const opt = selectMedicine.options[selectMedicine.selectedIndex];
//        if (opt.value) {
//            const stock = opt.getAttribute('data-stock') || '-';
//            const unit = opt.getAttribute('data-unit') || '';
//            spanStock.textContent = `${stock} ${unit}`;
//        } else {
//            spanStock.textContent = '-';
//        }
//    });

//    // --- 2. Load Prescription Items (CẬP NHẬT: Ẩn nút xóa nếu Dispensed) ---
//    async function loadPrescriptionItems(recordId) {
//        try {
//            const items = await apiGet(`/api/medicalrecords/${recordId}/prescriptions`);
//            listPrescriptionItems.innerHTML = '';

//            items.forEach(item => {
//                const tr = document.createElement('tr');

//                // CHANGED: Chỉ hiện nút xóa nếu chưa phát thuốc (Pending)
//                const deleteButtonHtml = !isCurrentRecordDispensed
//                    ? `<button class="btn btn-sm btn-outline-danger btn-remove-item" data-id="${item.prescriptionDetailId}">
//                           <i class="bi bi-trash"></i>
//                       </button>`
//                    : '';

//                tr.innerHTML = `
//                    <td>${item.medicineName || item.MedicineName}</td>
//                    <td>${item.quantity || item.Quantity}</td>
//                    <td>${item.unit || item.Unit || 'units'}</td>
//                    <td>${deleteButtonHtml}</td>
//                `;
//                listPrescriptionItems.appendChild(tr);
//            });
//        } catch (err) {
//            console.error(err);
//            showAlert('Failed to load prescription items', 'danger');
//        }
//    }

//    // --- 3. Add Item (Giữ nguyên) ---
//    async function addPrescriptionItem() {
//        const medicineId = selectMedicine.value;
//        const quantity = inputQuantity.value;

//        if (!medicineId || !quantity) {
//            showAlert('Please select medicine and quantity', 'warning');
//            return;
//        }

//        try {
//            await apiPost(`/api/medicalrecords/${currentMedicalRecordId}/prescriptions`, {
//                medicineId: parseInt(medicineId),
//                quantity: parseInt(quantity)
//            });

//            showAlert('Medicine added', 'success');
//            await loadPrescriptionItems(currentMedicalRecordId);

//            // Update UI stock locally
//            const opt = selectMedicine.options[selectMedicine.selectedIndex];
//            let currentStock = parseInt(opt.getAttribute('data-stock'));
//            currentStock -= parseInt(quantity);
//            opt.setAttribute('data-stock', currentStock);
//            spanStock.textContent = `${currentStock} ${opt.getAttribute('data-unit')}`;

//            // Reset inputs
//            selectMedicine.value = '';
//            inputQuantity.value = 1;
//            spanStock.textContent = '-';
//        } catch (err) {
//            console.error(err);
//            showAlert(err.message || 'Failed to add medicine', 'danger');
//        }
//    }

//    // --- 4. Remove Item (Giữ nguyên) ---
//    async function removePrescriptionItem(detailId) {
//        if (!confirm('Are you sure you want to remove this item?')) return;
//        try {
//            await fetch(`/api/medicalrecords/prescriptions/${detailId}`, {
//                method: 'DELETE',
//                headers: window.DoctorShared.getAuthHeaders()
//            });
//            showAlert('Item removed', 'success');
//            await loadPrescriptionItems(currentMedicalRecordId);
//            await loadMedicines(); // Refresh stock
//        } catch (err) {
//            console.error(err);
//            showAlert('Failed to remove item', 'danger');
//        }
//    }

//    // --- 5. Update Status (NEW: Hàm dùng chung) ---
//    async function updateRecordStatus(id, newStatus) {
//        try {
//            await fetch(`/api/medicalrecords/${id}/status`, {
//                method: 'PUT',
//                headers: {
//                    'Content-Type': 'application/json',
//                    ...window.DoctorShared.getAuthHeaders()
//                },
//                body: JSON.stringify(newStatus) // Server thường nhận string "Dispensed" hoặc object {status: "Dispensed"} tùy API của bạn
//            });

//            showAlert(`Status updated to ${newStatus}`, 'success');

//            // Nếu đang mở modal mà bấm Mark Dispensed, thì đóng modal và reload bảng
//            modalPrescription.hide();
//            await loadDoctorMedicalRecords();
//        } catch (err) {
//            console.error(err);
//            showAlert('Failed to update status', 'danger');
//        }
//    }

//    // --- 6. Set Modal UI Mode (NEW: Hàm điều khiển giao diện Modal) ---
//    function setModalMode(status) {
//        isCurrentRecordDispensed = (status === 'Dispensed');

//        if (isCurrentRecordDispensed) {
//            // Chế độ xem (Read-only)
//            addMedicineFormCard.style.display = 'none'; // Ẩn form nhập
//            if (btnMarkDispensed) btnMarkDispensed.style.display = 'none'; // Ẩn nút Mark Dispensed
//        } else {
//            // Chế độ chỉnh sửa (Edit)
//            addMedicineFormCard.style.display = 'block'; // Hiện form nhập
//            if (btnMarkDispensed) btnMarkDispensed.style.display = 'block'; // Hiện nút Mark Dispensed
//        }
//    }

//    // --- 7. Load Main Table (CẬP NHẬT: Gắn data-status vào nút) ---
//    async function loadDoctorMedicalRecords() {
//        try {
//            const records = await apiGet('/api/medicalrecords');
//            const tbody = document.querySelector('#pane-doc-medicalrecords tbody');
//            if (!tbody) return;

//            tbody.innerHTML = '';

//            records.forEach((r, index) => {
//                const date = (r.createdAt || r.CreatedAt || '').toString().substring(0, 10);
//                const patientName = r.patientName || (r.patient ? r.patient.fullName : 'Unknown');
//                const id = r.medicalRecordId || r.MedicalRecordId;
//                const status = r.status || r.Status || 'Pending';

//                const statusBadge = status === 'Dispensed'
//                    ? '<span class="badge bg-success">Dispensed</span>'
//                    : '<span class="badge bg-warning text-dark">Pending</span>';

//                // Nút Dispense nhanh ở ngoài bảng (chỉ hiện khi pending)
//                const dispenseBtn = status === 'Pending'
//                    ? `<button class="btn btn-sm btn-outline-success btn-dispense" data-id="${id}" title="Mark as Dispensed"><i class="bi bi-check2-circle"></i></button>`
//                    : '';

//                // Icon nút Manage: Nếu đã dispensed thì dùng icon con mắt (view), chưa thì dùng thuốc (edit)
//                const manageIcon = status === 'Dispensed' ? 'bi-eye' : 'bi-capsule';
//                const manageTitle = status === 'Dispensed' ? 'View Prescription' : 'Manage Prescription';

//                const tr = document.createElement('tr');
//                tr.innerHTML = `
//                    <td>${index + 1}</td>
//                    <td>${patientName}</td>
//                    <td>${date}</td>
//                    <td>${r.diagnosis || r.Diagnosis || ''}</td>
//                    <td>${statusBadge}</td>
//                    <td>
//                        <button class="btn btn-sm btn-outline-primary btn-prescription"
//                                data-id="${id}"
//                                data-status="${status}"
//                                title="${manageTitle}">
//                            <i class="bi ${manageIcon}"></i>
//                        </button>
//                        ${dispenseBtn}
//                    </td>`;
//                tbody.appendChild(tr);
//            });
//        } catch (err) {
//            console.error(err);
//            showAlert('Failed to load medical records', 'danger');
//        }
//    }

//    // --- Event Listeners ---

//    btnAddPrescriptionItem?.addEventListener('click', addPrescriptionItem);

//    // Xử lý nút xóa trong danh sách thuốc (Event Delegation)
//    listPrescriptionItems?.addEventListener('click', (e) => {
//        const btn = e.target.closest('.btn-remove-item');
//        if (btn) {
//            removePrescriptionItem(btn.getAttribute('data-id'));
//        }
//    });

//    // NEW: Xử lý nút Mark Dispensed trong Modal footer
//    btnMarkDispensed?.addEventListener('click', () => {
//        if (currentMedicalRecordId && confirm('Confirm marking this prescription as Dispensed? This action cannot be undone.')) {
//            updateRecordStatus(currentMedicalRecordId, 'Dispensed');
//        }
//    });

//    // Xử lý click trong bảng chính
//    document.querySelector('#pane-doc-medicalrecords tbody')?.addEventListener('click', (e) => {
//        const btnPrescription = e.target.closest('.btn-prescription');
//        const btnDispense = e.target.closest('.btn-dispense');

//        if (btnPrescription) {
//            currentMedicalRecordId = btnPrescription.getAttribute('data-id');
//            const status = btnPrescription.getAttribute('data-status'); // Lấy status từ nút

//            document.getElementById('prescriptionMedicalRecordId').value = currentMedicalRecordId;

//            // 1. Setup giao diện (Ẩn/Hiện form dựa trên status)
//            setModalMode(status);

//            // 2. Load dữ liệu
//            loadMedicines(); // Vẫn load để hiển thị tên thuốc nếu cần mapping, hoặc có thể bỏ qua nếu chỉ view
//            loadPrescriptionItems(currentMedicalRecordId);

//            modalPrescription.show();
//        }
//        else if (btnDispense) {
//            const id = btnDispense.getAttribute('data-id');
//            if (confirm('Mark this record as Dispensed?')) {
//                updateRecordStatus(id, 'Dispensed');
//            }
//        }
//    });

//    // Export
//    window.DoctorMedicalRecords = {
//        loadDoctorMedicalRecords
//    };
//})();
(function () {
    const { apiGet, apiPost, showAlert } = window.DoctorShared;

    // Elements
    const modalPrescriptionElement = document.getElementById('modalAddPrescription');
    const modalPrescription = new bootstrap.Modal(modalPrescriptionElement);

    // Form Inputs
    const selectMedicine = document.getElementById('prescriptionMedicineId');
    const inputQuantity = document.getElementById('prescriptionQuantity');
    const spanStock = document.getElementById('medicineStock');

    // Buttons & Containers
    const btnAddPrescriptionItem = document.getElementById('btnAddPrescriptionItem');
    const listPrescriptionItems = document.getElementById('prescriptionItemsList');
    const btnMarkDispensed = document.getElementById('btnMarkDispensed');
    const addMedicineFormCard = modalPrescriptionElement.querySelector('.card.bg-light');

    // State
    let currentMedicalRecordId = null;
    let isCurrentRecordDispensed = false;
    let medicinesList = [];

    // --- 1. Load Medicines ---
    async function loadMedicines() {
        try {
            medicinesList = await apiGet('/api/medicines');
            selectMedicine.innerHTML = '<option value="">Select medicine...</option>';
            medicinesList.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.medicineId || m.MedicineId;
                opt.textContent = m.medicineName || m.MedicineName;
                opt.setAttribute('data-stock', m.quantity || m.Quantity);
                opt.setAttribute('data-unit', 'units');
                selectMedicine.appendChild(opt);
            });
        } catch (err) {
            console.error('Failed to load medicines', err);
        }
    }

    selectMedicine?.addEventListener('change', () => {
        const opt = selectMedicine.options[selectMedicine.selectedIndex];
        if (opt.value) {
            const stock = opt.getAttribute('data-stock') || '-';
            const unit = opt.getAttribute('data-unit') || '';
            spanStock.textContent = `${stock} ${unit}`;
        } else {
            spanStock.textContent = '-';
        }
    });

    // --- 2. Load Prescription Items ---
    async function loadPrescriptionItems(recordId) {
        try {
            const items = await apiGet(`/api/medicalrecords/${recordId}/prescriptions`);
            listPrescriptionItems.innerHTML = '';

            items.forEach(item => {
                const tr = document.createElement('tr');

                // Chỉ hiện nút xóa nếu chưa phát thuốc
                const deleteButtonHtml = !isCurrentRecordDispensed
                    ? `<button class="btn btn-sm btn-outline-danger btn-remove-item" data-id="${item.prescriptionDetailId}">
                           <i class="bi bi-trash"></i>
                       </button>`
                    : '';

                tr.innerHTML = `
                    <td>${item.medicineName || item.MedicineName}</td>
                    <td>${item.quantity || item.Quantity}</td>
                    <td>${item.unit || item.Unit || 'units'}</td>
                    <td>${deleteButtonHtml}</td>
                `;
                listPrescriptionItems.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load prescription items', 'danger');
        }
    }

    // --- 3. Add Item ---
    async function addPrescriptionItem() {
        const medicineId = selectMedicine.value;
        const quantity = inputQuantity.value;

        if (!medicineId || !quantity) {
            showAlert('Please select medicine and quantity', 'warning');
            return;
        }

        try {
            await apiPost(`/api/medicalrecords/${currentMedicalRecordId}/prescriptions`, {
                medicineId: parseInt(medicineId),
                quantity: parseInt(quantity)
            });

            showAlert('Medicine added', 'success');
            await loadPrescriptionItems(currentMedicalRecordId);

            const opt = selectMedicine.options[selectMedicine.selectedIndex];
            let currentStock = parseInt(opt.getAttribute('data-stock'));
            currentStock -= parseInt(quantity);
            opt.setAttribute('data-stock', currentStock);
            spanStock.textContent = `${currentStock} ${opt.getAttribute('data-unit')}`;

            selectMedicine.value = '';
            inputQuantity.value = 1;
            spanStock.textContent = '-';
        } catch (err) {
            console.error(err);
            showAlert(err.message || 'Failed to add medicine', 'danger');
        }
    }

    // --- 4. Remove Item ---
    async function removePrescriptionItem(detailId) {
        if (!confirm('Are you sure you want to remove this item?')) return;
        try {
            await fetch(`/api/medicalrecords/prescriptions/${detailId}`, {
                method: 'DELETE',
                headers: window.DoctorShared.getAuthHeaders()
            });
            showAlert('Item removed', 'success');
            await loadPrescriptionItems(currentMedicalRecordId);
            await loadMedicines();
        } catch (err) {
            console.error(err);
            showAlert('Failed to remove item', 'danger');
        }
    }

    // --- 5. Update Status ---
    async function updateRecordStatus(id, newStatus) {
        try {
            await fetch(`/api/medicalrecords/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...window.DoctorShared.getAuthHeaders()
                },
                body: JSON.stringify(newStatus)
            });

            showAlert(`Status updated to ${newStatus}`, 'success');
            modalPrescription.hide();
            await loadDoctorMedicalRecords();
        } catch (err) {
            console.error(err);
            showAlert('Failed to update status', 'danger');
        }
    }

    // --- 6. Set Modal UI Mode ---
    function setModalMode(status) {
        isCurrentRecordDispensed = (status === 'Dispensed');

        if (isCurrentRecordDispensed) {
            addMedicineFormCard.style.display = 'none';
            if (btnMarkDispensed) btnMarkDispensed.style.display = 'none';
        } else {
            addMedicineFormCard.style.display = 'block';
            if (btnMarkDispensed) btnMarkDispensed.style.display = 'block';
        }
    }

    // --- 7. Load Main Table (ĐÃ BỎ NÚT DISPENSE NGOÀI BẢNG) ---
    async function loadDoctorMedicalRecords() {
        try {
            const records = await apiGet('/api/medicalrecords');
            const tbody = document.querySelector('#pane-doc-medicalrecords tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            records.forEach((r, index) => {
                const date = (r.createdAt || r.CreatedAt || '').toString().substring(0, 10);
                const patientName = r.patientName || (r.patient ? r.patient.fullName : 'Unknown');
                const id = r.medicalRecordId || r.MedicalRecordId;
                const status = r.status || r.Status || 'Pending';

                const statusBadge = status === 'Dispensed'
                    ? '<span class="badge bg-success">Dispensed</span>'
                    : '<span class="badge bg-warning text-dark">Pending</span>';

                // Icon thay đổi tùy trạng thái
                const manageIcon = status === 'Dispensed' ? 'bi-eye' : 'bi-capsule';
                const manageTitle = status === 'Dispensed' ? 'View Prescription' : 'Manage Prescription';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${patientName}</td>
                    <td>${date}</td>
                    <td>${r.diagnosis || r.Diagnosis || ''}</td>
                    <td>${statusBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary btn-prescription" 
                                data-id="${id}" 
                                data-status="${status}" 
                                title="${manageTitle}">
                            <i class="bi ${manageIcon}"></i>
                        </button>
                    </td>`;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load medical records', 'danger');
        }
    }

    // --- Event Listeners ---

    btnAddPrescriptionItem?.addEventListener('click', addPrescriptionItem);

    listPrescriptionItems?.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-remove-item');
        if (btn) {
            removePrescriptionItem(btn.getAttribute('data-id'));
        }
    });

    btnMarkDispensed?.addEventListener('click', () => {
        if (currentMedicalRecordId && confirm('Confirm marking this prescription as Dispensed? This action cannot be undone.')) {
            updateRecordStatus(currentMedicalRecordId, 'Dispensed');
        }
    });

    // Event listener cho bảng (ĐÃ BỎ LOGIC BTN DISPENSE)
    document.querySelector('#pane-doc-medicalrecords tbody')?.addEventListener('click', (e) => {
        const btnPrescription = e.target.closest('.btn-prescription');

        if (btnPrescription) {
            currentMedicalRecordId = btnPrescription.getAttribute('data-id');
            const status = btnPrescription.getAttribute('data-status');

            document.getElementById('prescriptionMedicalRecordId').value = currentMedicalRecordId;

            setModalMode(status);
            loadMedicines();
            loadPrescriptionItems(currentMedicalRecordId);

            modalPrescription.show();
        }
    });

    // Export
    window.DoctorMedicalRecords = {
        loadDoctorMedicalRecords
    };
})();