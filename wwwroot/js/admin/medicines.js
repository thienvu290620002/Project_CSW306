// Medicines module - NEW FEATURE
(function () {
    const { apiGet, apiPost, apiPut, apiDelete, showAlert } = window.AdminShared;

    async function loadMedicines() {
        try {
            const medicines = await apiGet('/api/medicines');
            const tbody = document.getElementById('tblMedicinesBody');
            if (!tbody) return;

            tbody.innerHTML = '';

            medicines.forEach((m, index) => {
                const name = m.medicineName || m.MedicineName || '';
                const desc = m.description || m.Description || '';
                const qty = m.quantity ?? m.Quantity ?? 0;
                const id = m.medicineId || m.MedicineId;

                // Low stock warning
                const qtyClass = qty < 10 ? 'text-danger fw-bold' : '';
                const qtyBadge = qty < 10 ? '<span class="badge bg-warning text-dark ms-1">Low Stock</span>' : '';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${name}</td>
                    <td>${desc}</td>
                    <td class="${qtyClass}">${qty}${qtyBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-secondary btn-edit-medicine" data-id="${id}">
                            <i class="bi bi-pencil"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger btn-delete-medicine" data-id="${id}">
                            <i class="bi bi-trash"></i> Delete
                        </button>
                    </td>`;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert('Failed to load medicines', 'danger');
        }
    }

    async function createMedicine(data) {
        try {
            await apiPost('/api/medicines', data);
            showAlert('Medicine created successfully', 'success');
            await loadMedicines();
        } catch (err) {
            console.error(err);
            showAlert('Failed to create medicine', 'danger');
        }
    }

    async function updateMedicine(id, data) {
        try {
            await apiPut(`/api/medicines/${id}`, data);
            showAlert('Medicine updated successfully', 'success');
            await loadMedicines();
        } catch (err) {
            console.error(err);
            showAlert('Failed to update medicine', 'danger');
        }
    }

    async function deleteMedicine(id) {
        if (!confirm('Are you sure you want to delete this medicine?')) return;

        try {
            await apiDelete(`/api/medicines/${id}`);
            showAlert('Medicine deleted successfully', 'success');
            await loadMedicines();
        } catch (err) {
            console.error(err);
            showAlert('Failed to delete medicine', 'danger');
        }
    }

    function showMedicineModal(medicine = null) {
        const modal = document.getElementById('modalMedicineForm');
        const modalTitle = modal.querySelector('.modal-title');
        const form = modal.querySelector('form');

        if (medicine) {
            modalTitle.textContent = 'Edit Medicine';
            document.getElementById('medicineId').value = medicine.medicineId || medicine.MedicineId;
            document.getElementById('medicineName').value = medicine.medicineName || medicine.MedicineName || '';
            document.getElementById('medicineDescription').value = medicine.description || medicine.Description || '';
            document.getElementById('medicineQuantity').value = medicine.quantity ?? medicine.Quantity ?? 0;
            document.getElementById('medicineImage').value = medicine.image || medicine.Image || '';
        } else {
            modalTitle.textContent = 'Add Medicine';
            form.reset();
            document.getElementById('medicineId').value = '';
        }

        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }

    // Event listeners
    document.getElementById('tblMedicinesBody')?.addEventListener('click', async (e) => {
        const editBtn = e.target.closest('.btn-edit-medicine');
        const deleteBtn = e.target.closest('.btn-delete-medicine');

        if (editBtn) {
            const id = editBtn.getAttribute('data-id');
            try {
                const medicine = await apiGet(`/api/medicines/${id}`);
                showMedicineModal(medicine);
            } catch (err) {
                console.error(err);
                showAlert('Failed to load medicine details', 'danger');
            }
        } else if (deleteBtn) {
            const id = deleteBtn.getAttribute('data-id');
            await deleteMedicine(id);
        }
    });

    document.getElementById('btnAddMedicine')?.addEventListener('click', () => {
        showMedicineModal();
    });

    document.getElementById('btnSaveMedicine')?.addEventListener('click', async () => {
        const id = document.getElementById('medicineId').value;
        const data = {
            medicineName: document.getElementById('medicineName').value,
            description: document.getElementById('medicineDescription').value,
            quantity: parseInt(document.getElementById('medicineQuantity').value) || 0,
            image: document.getElementById('medicineImage').value
        };

        if (id) {
            data.medicineId = parseInt(id);
            await updateMedicine(id, data);
        } else {
            await createMedicine(data);
        }

        const modal = bootstrap.Modal.getInstance(document.getElementById('modalMedicineForm'));
        modal?.hide();
    });

    // Export
    window.MedicinesModule = {
        loadMedicines,
        createMedicine,
        updateMedicine,
        deleteMedicine
    };
})();
