// Patient doctors module
(function () {
    const { apiGet, apiPost, showAlert } = window.PatientShared;

    let newAppointmentModal; // single instance

    // --- Get or create modal instance ---
    function getNewAppointmentModal() {
        if (!newAppointmentModal) {
            const modalEl = document.getElementById("modalNewAppointment");
            newAppointmentModal = new bootstrap.Modal(modalEl);
        }
        return newAppointmentModal;
    }

    // --- Load doctors ---
    async function loadDoctors() {
        try {
            const doctors = await apiGet("/api/doctors");
            const tbody = document.querySelector("#pane-user-doctors tbody");
            if (!tbody) return;

            tbody.innerHTML = "";

            doctors.forEach((d, index) => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${d.fullName || d.FullName || ""}</td>
                    <td>${d.specialization || d.Specialization || ""}</td>
                    <td>${d.roomNumber || d.RoomNumber || ""}</td>
                    <td>${d.experience || d.Experience || ""} years</td>
                    <td>
                        <button class="btn btn-sm btn-primary btn-book-doctor"
                                data-doctor-id="${d.doctorId || d.DoctorId}">
                            <i class="bi bi-calendar-plus"></i> Book
                        </button>
                    </td>`;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            showAlert("Failed to load doctors", "danger");
        }
    }

    // --- Open new appointment modal ---
    async function openNewAppointmentModal(defaultDoctorId = null) {
        try {
            const doctors = await apiGet("/api/doctors");
            const select = document.getElementById("newAppDoctor");
            select.innerHTML = '<option value="">Choose a doctor...</option>';

            doctors.forEach((d) => {
                const id = d.doctorId || d.DoctorId;
                const name = d.fullName || d.FullName || "";
                const option = document.createElement("option");
                option.value = id;
                option.textContent = name;
                select.appendChild(option);
            });

            if (defaultDoctorId) select.value = defaultDoctorId;

            // Reset form
            document.getElementById("newAppDate").value = "";
            document.getElementById("newAppSlot").innerHTML =
                '<option value="">Select a time slot...</option>';
            document.getElementById("newAppReason").value = "";
            document.getElementById("divSlots").style.display = "none";

            // Show modal
            getNewAppointmentModal().show();
        } catch (err) {
            console.error(err);
            showAlert("Failed to load doctors", "danger");
        }
    }

    // --- Check available slots ---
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

            schedules.forEach((schedule) => {
                const scheduleId =
                    schedule.id ||
                    schedule.scheduleId ||
                    schedule.Id ||
                    schedule.ScheduleId;
                const startTime = schedule.startTime || schedule.StartTime;
                const endTime = schedule.endTime || schedule.EndTime;

                let [curHour, curMin] = startTime.split(":").map(Number);
                const [endHour, endMin] = endTime.split(":").map(Number);

                while (
                    curHour < endHour ||
                    (curHour === endHour && curMin < endMin)
                ) {
                    const slotStart = `${String(curHour).padStart(
                        2,
                        "0"
                    )}:${String(curMin).padStart(2, "0")}`;

                    let nextHour = curHour + 1;
                    let nextMin = curMin;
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
                    option.value = JSON.stringify({
                        scheduleId,
                        time: slotStart,
                    });
                    option.textContent = `${slotStart} - ${slotEnd}`;
                    slotSelect.appendChild(option);

                    curHour = nextHour;
                    curMin = nextMin;
                }
            });

            document.getElementById("divSlots").style.display = "block";
        } catch (err) {
            console.error(err);
            showAlert("Failed to check availability", "danger");
        }
    }

    // --- Save appointment ---
    async function saveAppointment() {
        const slotValue = document.getElementById("newAppSlot").value;
        const reason = document.getElementById("newAppReason").value;
        const dateInput = document.getElementById("newAppDate").value;

        if (!slotValue) {
            showAlert("Please select a time slot", "warning");
            return;
        }

        try {
            const slotData = JSON.parse(slotValue);
            const scheduleId = slotData.scheduleId;
            const time = slotData.time;

            const schedule = await apiGet(`/api/schedules/${scheduleId}`);
            const [hours, minutes] = time.split(":").map(Number);
            const [year, month, day] = dateInput.split("-").map(Number);

            const appointmentDate = new Date(
                year,
                month - 1,
                day,
                hours,
                minutes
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
            getNewAppointmentModal().hide();
        } catch (err) {
            console.error(err);
            showAlert(err.message || "Failed to book appointment", "danger");
        }
    }

    // --- Event delegation for book buttons ---
    function attachDoctorDelegation() {
        const tbody = document.querySelector("#pane-user-doctors tbody");
        if (!tbody) return setTimeout(attachDoctorDelegation, 50); // retry if not exist
        tbody.addEventListener("click", (e) => {
            const btn = e.target.closest(".btn-book-doctor");
            if (!btn) return;
            const doctorId = btn.dataset.doctorId;
            openNewAppointmentModal(doctorId);
        });
    }
    attachDoctorDelegation();

    // --- Attach modal buttons ---
    document
        .getElementById("btnCheckSlots")
        ?.addEventListener("click", checkAvailableSlots);
    document
        .getElementById("btnSaveAppointment")
        ?.addEventListener("click", saveAppointment);

    // --- Export ---
    window.PatientDoctors = {
        loadDoctors,
        openNewAppointmentModal,
        checkAvailableSlots,
        saveAppointment,
    };
})();
