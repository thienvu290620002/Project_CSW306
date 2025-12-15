// Schedules module
(function () {
    const { apiGet, apiPost, showAlert, getAuthHeaders } = window.DoctorShared;

    async function loadDoctorSchedules() {

        try {
            const schedules = await apiGet("/api/schedules/my-schedules");
            //console.log("schedules:", schedules);
        
            const tbody = document.querySelector("#pane-doc-schedules tbody");
            if (!tbody) return;

            tbody.innerHTML = "";
            const list = schedules.data || schedules;

            list.forEach((s, index) => {
                const date = (s.date || s.Date || "")
                    .toString()
                    .substring(0, 10);
                const start = s.startTime || s.StartTime || "";
                const end = s.endTime || s.EndTime || "";
                const max = s.maxPatients || s.MaxPatients || "";
                const scheduleId = s.scheduleId || s.ScheduleId || s.id || s.Id;

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${date}</td>
                    <td>${start} - ${end}</td>
                    <td>${max}</td>
                    <td>Active</td>
                    <td>
                        <button class="btn btn-sm btn-outline-secondary btn-edit-schedule" data-id="${scheduleId}">Edit</button>
                        <button class="btn btn-sm btn-outline-danger btn-delete-schedule" data-id="${scheduleId}">Delete</button>
                    </td>`;
                tbody.appendChild(tr);
            });
            document.querySelectorAll(".btn-edit-schedule").forEach((btn) => {
                btn.addEventListener("click", (e) =>
                    openEditScheduleModal(e.target.dataset.id)
                );
            });
            document.querySelectorAll(".btn-delete-schedule").forEach((btn) => {
                btn.addEventListener("click", (e) =>
                    deleteSchedule(e.target.dataset.id)
                );
            });
        } catch (err) {
            console.error(err);
            showAlert("Failed to load schedules", "danger");
        }
    }
    async function openAddScheduleModal() {
        try {
            document.getElementById("scheduleId").value = "";
            document.getElementById("scheduleDate").value = "";
            document.getElementById("scheduleStartTime").value = "";
            document.getElementById("scheduleEndTime").value = "";
            document.getElementById("scheduleMaxPatients").value = "20";
            document.getElementById("modalScheduleTitle").textContent = "Add Schedule";

            const select = document.getElementById("scheduleDoctorId");

            const doctor = await apiGet("/api/Doctors/profile");
            const doctorId = doctor.doctorId;  // <-- sửa ở đây
            const fullName = doctor.fullName;  // <-- sửa ở đây

            if (!doctorId || !fullName) {
                throw new Error("Doctor information missing from API");
            }

            select.innerHTML = `<option value="${doctorId}" selected>${fullName}</option>`;

            const modal = new bootstrap.Modal(document.getElementById("modalScheduleForm"));
            modal.show();
        } catch (err) {
            console.error(err);
            showAlert("Failed to load doctor information", "danger");
        }
    }



    async function openEditScheduleModal(id) {
        try {
            const schedule = await apiGet(`/api/schedules/${id}`);

            const doctorId = schedule.doctorId || schedule.DoctorId;
            const doctorName = schedule.doctorName || schedule.DoctorName || localStorage.getItem("fullName");

            const select = document.getElementById("scheduleDoctorId");
            select.innerHTML = `
            <option value="${doctorId}" selected>${doctorName}</option>
        `;

            document.getElementById("scheduleId").value = id;
            document.getElementById("scheduleDate").value = (schedule.date || schedule.Date || "").substring(0, 10);
            document.getElementById("scheduleStartTime").value = schedule.startTime || schedule.StartTime;
            document.getElementById("scheduleEndTime").value = schedule.endTime || schedule.EndTime;
            document.getElementById("scheduleMaxPatients").value = schedule.maxPatients || schedule.MaxPatients;

            document.getElementById("modalScheduleTitle").textContent = "Edit Schedule";

            const modal = new bootstrap.Modal(document.getElementById("modalScheduleForm"));
            modal.show();
        } catch (err) {
            console.error(err);
            showAlert("Failed to load schedule details", "danger");
        }
    }


    async function saveSchedule() {
        try {
            const id = document.getElementById("scheduleId").value;
       
            // Lấy doctorId từ select, fallback localStorage
            let doctorIdStr =
                document.getElementById("scheduleDoctorId")?.value;
            if (
                !doctorIdStr ||
                doctorIdStr === "null" ||
                doctorIdStr === "undefined"
            ) {
                doctorIdStr = localStorage.getItem("doctorId");
            }

            if (!doctorIdStr) {
                showAlert("Doctor ID is missing", "danger");
                return;
            }

            doctorIdStr = doctorIdStr.trim();
            const doctorIdInt = parseInt(doctorIdStr, 10);
            if (isNaN(doctorIdInt)) {
                console.log("doctorIdStr raw:", doctorIdStr);
                showAlert("Invalid doctor ID", "danger");
                return;
            }

            const date = document.getElementById("scheduleDate").value;
            const startTime =
                document.getElementById("scheduleStartTime").value;
            const endTime = document.getElementById("scheduleEndTime").value;
            const maxPatients = document.getElementById(
                "scheduleMaxPatients"
            ).value;

            if (!date || !startTime || !endTime || !maxPatients) {
                showAlert("Please fill in all required fields", "warning");
                return;
            }

            // Chuyển thời gian sang "hh:mm:ss"
            const parseTimeToTimeSpan = (t) => {
                const [h, m] = t.split(":").map(Number);
                return `${String(h).padStart(2, "0")}:${String(m).padStart(
                    2,
                    "0"
                )}:00`;
            };

            const data = {
                doctorId: doctorIdInt,
                date: date,
                startTime: parseTimeToTimeSpan(startTime),
                endTime: parseTimeToTimeSpan(endTime),
                maxPatients: parseInt(maxPatients, 10),
            };

            // Gọi API
            if (id) {
              
                console.log(id, "id");
                const response = await fetch(`/api/schedules/${id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization:
                            "Bearer " + localStorage.getItem("token"),
                    },
                    body: JSON.stringify(data),
                });

                if (!response.ok) throw new Error("Failed to update schedule");
                showAlert("Schedule updated successfully", "success");
            } else {
                const response = await fetch("/api/schedules", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization:
                            "Bearer " + localStorage.getItem("token"),
                    },
                    body: JSON.stringify(data),
                });
                if (!response.ok) throw new Error("Failed to create schedule");
                showAlert("Schedule created successfully", "success");
            }

            const modal = bootstrap.Modal.getInstance(
                document.getElementById("modalScheduleForm")
            );
            modal.hide();
            loadDoctorSchedules();
        } catch (err) {
            console.error(err);
            showAlert(err.message, "danger");
        }
    }

    async function deleteSchedule(id) {
        if (!confirm("Are you sure you want to delete this schedule?")) return;

        try {
            const response = await fetch(`/api/schedules/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: "Bearer " + localStorage.getItem("token"),
                },
            });
            if (!response.ok) throw new Error("Failed to delete schedule");

            showAlert("Schedule deleted successfully", "success");
            loadDoctorSchedules();
        } catch (err) {
            console.error(err);
            showAlert("Failed to delete schedule", "danger");
        }
    }

    // Event listeners
    document
        .getElementById("btnAddSchedule")
        ?.addEventListener("click", openAddScheduleModal);
    document
        .getElementById("btnSaveSchedule")
        ?.addEventListener("click", saveSchedule);

    // Export
    window.DoctorSchedules = { loadDoctorSchedules };
})();
