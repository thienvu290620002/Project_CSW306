// Patient appointments module
(function () {
    const { apiGet, apiPost, apiPut, showAlert, getAuthHeaders } =
        window.PatientShared;

    async function loadPatientAppointments() {
        try {
            const apps = await apiGet("/api/appointments/my-appointments");
            const tbody = document.querySelector(
                "#pane-user-appointments tbody"
            );
            if (!tbody) return;

            tbody.innerHTML = "";

            apps.forEach((a, index) => {
                const dtRaw = a.appointmentTime || a.AppointmentTime;
                const dt = dtRaw ? new Date(dtRaw) : null;
                const date = dt ? dt.toISOString().substring(0, 10) : "";
                const time = dt ? dt.toISOString().substring(11, 16) : "";
                const status = a.status || a.Status || "";
                const appointmentId = a.id;
                const doctorName =
                    a.doctorName ||
                    a.DoctorName ||
                    a.doctorId ||
                    a.DoctorId ||
                    "";

                const tr = document.createElement("tr");
                tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${doctorName}</td>
                <td>${date}</td>
                <td>${time}</td>
                <td><span class="badge bg-secondary">${status}</span></td>
                <td>
                    <button class="btn btn-danger btn-sm btn-cancel-app" data-id="${appointmentId}">
                        Cancel
                    </button>
                </td>`;

                tbody.appendChild(tr);
            });

            // 🔥 GẮN EVENT CLICK SAU KHI RENDER
            document.querySelectorAll(".btn-cancel-app").forEach((btn) => {
                btn.addEventListener("click", () => {
                    cancelAppointment(btn.dataset.id);
                });
            });
        } catch (err) {
            console.error(err);
            showAlert("Failed to load appointments", "danger");
        }
    }

    async function openNewAppointmentModal() {
        try {
            const doctors = await apiGet("/api/doctors");

            const select = document.getElementById("newAppDoctor");
            select.innerHTML = '<option value="">Choose a doctor...</option>';

            doctors.forEach((d) => {
                const name = d.fullName || d.FullName || "";
                const id = d.doctorId || d.DoctorId;
                const option = document.createElement("option");
                option.value = id;
                option.textContent = name;
                select.appendChild(option);
            });

            // Reset form
            document.getElementById("newAppDate").value = "";
            document.getElementById("newAppSlot").innerHTML =
                '<option value="">Select a time slot...</option>';
            document.getElementById("newAppReason").value = "";
            document.getElementById("divSlots").style.display = "none";

            // Show modal
            const modal = new bootstrap.Modal(
                document.getElementById("modalNewAppointment")
            );
            modal.show();
        } catch (err) {
            console.error(err);
            showAlert("Failed to load doctors", "danger");
        }
    }

    async function checkAvailableSlots() {
        const doctorId = document.getElementById("newAppDoctor").value;
        const date = document.getElementById("newAppDate").value;

        if (!doctorId || !date) {
            showAlert("Please select doctor and date first", "warning");
            return;
        }

        try {
            const schedules = await apiGet(
                `/api/schedules?doctorId=${doctorId}&date=${date}`
            );
            const slotSelect = document.getElementById("newAppSlot");
            slotSelect.innerHTML =
                '<option value="">Select a time slot...</option>';

            if (!schedules || schedules.length === 0) {
                showAlert(
                    "No available slots for this doctor on this date",
                    "info"
                );
                document.getElementById("divSlots").style.display = "none";
                return;
            }

            // Generate hourly time slots for each schedule
            schedules.forEach((schedule) => {
                const scheduleId =
                    schedule.id ||
                    schedule.Id ||
                    schedule.scheduleId ||
                    schedule.ScheduleId;
                const startTime = schedule.startTime || schedule.StartTime;
                const endTime = schedule.endTime || schedule.EndTime;

                // Parse start and end times (format: HH:mm:ss)
                const [startHour, startMin] = startTime.split(":").map(Number);
                const [endHour, endMin] = endTime.split(":").map(Number);

                // Generate hourly slots
                let currentHour = startHour;
                let currentMin = startMin;

                while (
                    currentHour < endHour ||
                    (currentHour === endHour && currentMin < endMin)
                ) {
                    const slotStart = `${String(currentHour).padStart(
                        2,
                        "0"
                    )}:${String(currentMin).padStart(2, "0")}`;

                    // Next slot (1 hour later)
                    let nextHour = currentHour + 1;
                    let nextMin = currentMin;

                    // Don't exceed schedule end time
                    if (
                        nextHour > endHour ||
                        (nextHour === endHour && nextMin > endMin)
                    ) {
                        nextHour = endHour;
                        nextMin = endMin;
                    }

                    const slotEnd = `${String(nextHour).padStart(
                        2,
                        "0"
                    )}:${String(nextMin).padStart(2, "0")}`;

                    const option = document.createElement("option");
                    // Store both scheduleId and slot time in value
                    option.value = JSON.stringify({
                        scheduleId: scheduleId,
                        time: slotStart,
                    });
                    option.textContent = `${slotStart} - ${slotEnd}`;
                    slotSelect.appendChild(option);

                    // Move to next hour
                    currentHour = nextHour;
                    currentMin = nextMin;
                }
            });

            document.getElementById("divSlots").style.display = "block";
        } catch (err) {
            console.error(err);
            showAlert("Failed to check availability", "danger");
        }
    }

    async function saveAppointment() {
        const slotValue = document.getElementById("newAppSlot").value;
        const reason = document.getElementById("newAppReason").value;
        const dateInput = document.getElementById("newAppDate").value;

        if (!slotValue) {
            showAlert("Please select a time slot", "warning");
            return;
        }

        try {
            // Parse slot data
            const slotData = JSON.parse(slotValue);
            const scheduleId = slotData.scheduleId;
            const time = slotData.time; // HH:mm format

            // Get schedule to get doctor info
            const schedule = await apiGet(`/api/schedules/${scheduleId}`);

            // Parse time
            const [hours, minutes] = time.split(":").map(Number);

            // Create appointment date in local timezone
            const [year, month, day] = dateInput.split("-").map(Number);
            const appointmentDate = new Date(
                year,
                month - 1,
                day,
                hours,
                minutes,
                0,
                0
            );

            const payload = {
                doctorId: schedule.doctorId || schedule.DoctorId,
                scheduleId: parseInt(scheduleId),
                appointmentTime: appointmentDate.toISOString(),
                reason: reason || "",
            };

            await apiPost("/api/appointments/book", payload);
            showAlert("Appointment booked successfully!", "success");

            // Close modal
            const modalEl = document.getElementById("modalNewAppointment");
            const modalInstance = bootstrap.Modal.getInstance(modalEl);
            modalInstance && modalInstance.hide();

            // Reload appointments
            await loadPatientAppointments();
        } catch (err) {
            console.error(err);
            showAlert(err.message || "Failed to book appointment", "danger");
        }
    }

    async function cancelAppointment(appointmentId) {
        // if (!confirm("Are you sure you want to cancel this appointment?"))
        //     return;

        try {
            await apiPut(`/api/appointments/${appointmentId}/status`, {
                status: "Cancel",
            });

            showAlert("Appointment cancelled successfully", "success");
            await loadPatientAppointments(); // reload bảng
        } catch (err) {
            console.error(err);
            showAlert(err.message || "Cancel failed", "danger");
        }
    }

    // Event listeners - wait for DOM to be ready
    document.addEventListener("DOMContentLoaded", function () {
        document
            .getElementById("btnNewAppointment")
            ?.addEventListener("click", openNewAppointmentModal);
        document
            .getElementById("btnCheckSlots")
            ?.addEventListener("click", checkAvailableSlots);
        document
            .getElementById("btnSaveAppointment")
            ?.addEventListener("click", saveAppointment);
        document.querySelectorAll(".btn-cancel-app").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                cancelAppointment(id);
            });
        });
    });

    // Export
    window.PatientAppointments = {
        loadPatientAppointments,
    };
})();
