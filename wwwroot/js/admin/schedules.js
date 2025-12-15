// -----------------------------
// Biến toàn cục
// -----------------------------
const selectDoctor = document.getElementById('scheduleDoctorId');
const modalSchedule = new bootstrap.Modal(document.getElementById('modalScheduleForm'));
let allDoctors = []; // lưu danh sách bác sĩ toàn cục

// Tạo modal View Schedule nếu chưa có
if (!document.getElementById('modalViewSchedule')) {
    const modalHTML = `
    <div class="modal fade" id="modalViewSchedule" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Doctor's Weekly Schedule</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body" id="viewScheduleBody">
            <p class="text-muted">Loading...</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          </div>
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}
const modalViewSchedule = new bootstrap.Modal(document.getElementById('modalViewSchedule'));
const viewScheduleBody = document.getElementById('viewScheduleBody');

// -----------------------------
// Load bác sĩ từ API (chỉ 1 lần)
// -----------------------------
async function loadDoctorsForSchedule() {
    try {
        if (allDoctors.length) return;

        const token = localStorage.getItem('token');
        const res = await fetch('/api/doctors', {
            headers: { 'Authorization': 'Bearer ' + token }
        });

        if (!res.ok) return console.error('Failed to fetch doctors');

        allDoctors = await res.json();
        renderDoctorSelect();
    } catch (err) {
        console.error('Error loading doctors for schedule:', err);
    }
}

// -----------------------------
// Render select doctor trong modal
// -----------------------------
function renderDoctorSelect() {
    selectDoctor.innerHTML = '<option value="">Select doctor...</option>';
    allDoctors.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.doctorId;
        opt.textContent = d.fullName;
        selectDoctor.appendChild(opt);
    });
}

// -----------------------------
// Reset form Schedule
// -----------------------------
function resetScheduleFormFields() {
    document.getElementById('scheduleDate').value = '';
    document.getElementById('scheduleStartTime').value = '';
    document.getElementById('scheduleEndTime').value = '';
    document.getElementById('scheduleMaxPatients').value = 20;
}

// -----------------------------
// Load bảng Doctors + View Schedule button
// -----------------------------
async function loadDoctorsSchedulesTable() {
    try {
        if (!allDoctors.length) await loadDoctorsForSchedule();

        const tbody = document.getElementById('tblDoctorsSchedules');
        tbody.innerHTML = '';

        if (!allDoctors.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No doctors available</td></tr>';
            return;
        }

        allDoctors.forEach((doc, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${doc.fullName}</td>
                <td>${doc.specialization || '-'}</td>
                <td>${doc.experience || 0}</td>
                <td>${doc.roomId || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-info btn-view-schedule" 
                        data-doctor-id="${doc.doctorId}" 
                        data-doctor-name="${doc.fullName}">
                        View Schedule
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Event cho nút View Schedule
        document.querySelectorAll('.btn-view-schedule').forEach(btn => {
            btn.addEventListener('click', async () => {
                const doctorId = btn.getAttribute('data-doctor-id');
                const doctorName = btn.getAttribute('data-doctor-name');
                await viewDoctorSchedule(doctorId, doctorName);
            });
        });
    } catch (err) {
        console.error('Error loading doctors schedules table:', err);
    }
}

// -----------------------------
// Hiển thị lịch tuần
// -----------------------------
function renderWeeklySchedule(schedules) {
    const tbody = document.querySelector('#scheduleWeekTable tbody');
    tbody.innerHTML = '';

    const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    // Nhóm lịch theo ngày
    const daySchedules = {};
    weekDays.forEach(d => daySchedules[d] = []);
    schedules.forEach(s => {
        const dateObj = new Date(s.date);
        const day = weekDays[dateObj.getDay() === 0 ? 6 : dateObj.getDay() - 1];
        daySchedules[day].push(s);
    });

    // Giờ từ 8 → 17
    const startHour = 8;
    const endHour = 17;
    for (let h = startHour; h <= endHour; h++) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${h}:00</td>`;

        weekDays.forEach(day => {
            const cellSchedules = daySchedules[day].filter(s => {
                const start = parseInt(s.startTime.split(':')[0]);
                const end = parseInt(s.endTime.split(':')[0]);
                return h >= start && h < end;
            });
            if (cellSchedules.length) {
                tr.innerHTML += `<td class="bg-info text-white">Max: ${cellSchedules[0].maxPatients}</td>`;
            } else {
                tr.innerHTML += `<td></td>`;
            }
        });

        tbody.appendChild(tr);
    }
}

// -----------------------------
// Xem lịch khám của bác sĩ (bảng tuần)
// -----------------------------
async function viewDoctorSchedule(doctorId, doctorName) {
    try {
        viewScheduleBody.innerHTML = '<p class="text-muted">Loading...</p>';

        const token = localStorage.getItem("token");
        const res = await fetch(`/api/schedules?doctorId=${doctorId}`, {
            headers: { 'Authorization': 'Bearer ' + token }
        });

        if (!res.ok) {
            alert("Failed to fetch schedule");
            return;
        }

        const schedules = await res.json();

        let html = `
                    <table class="table table-bordered table-sm text-center" id="scheduleWeekTable">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Monday</th>
                                <th>Tuesday</th>
                                <th>Wednesday</th>
                                <th>Thursday</th>
                                <th>Friday</th>
                                <th>Saturday</th>
                                <th>Sunday</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>`;

        viewScheduleBody.innerHTML = html;
        renderWeeklySchedule(schedules);

        modalViewSchedule.show();
    } catch (e) {
        console.error("View schedule error:", e);
        alert("Failed to load schedule!");
    }
}

// -----------------------------
// Nút Add Schedule
// -----------------------------
document.getElementById('btnAddSchedule').addEventListener('click', () => {
    renderDoctorSelect();
    selectDoctor.value = '';
    resetScheduleFormFields();
    modalSchedule.show();
});

// -----------------------------
// Lưu Schedule
// -----------------------------
document.getElementById('btnSaveSchedule').addEventListener('click', async () => {
    const doctorId = selectDoctor.value;
    const date = document.getElementById('scheduleDate').value;
    const startTime = document.getElementById('scheduleStartTime').value;
    const endTime = document.getElementById('scheduleEndTime').value;
    const maxPatients = document.getElementById('scheduleMaxPatients').value;

    if (!doctorId || !date || !startTime || !endTime) {
        alert("Please fill all fields");
        return;
    }

    const dto = {
        doctorId: parseInt(doctorId),
        date: date,
        startTime: startTime + ":00",
        endTime: endTime + ":00",
        maxPatients: parseInt(maxPatients)
    };

    try {
        const token = localStorage.getItem("token");

        const res = await fetch("/api/schedules", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(dto)
        });

        if (res.ok) {
            alert("Schedule created successfully!");
            modalSchedule.hide();
            resetScheduleFormFields();
        } else {
            const err = await res.text();
            alert("Error: " + err);
        }
    } catch (e) {
        console.error("Save schedule error:", e);
        alert("Failed to save schedule!");
    }
});

// -----------------------------
// Initial load
// -----------------------------
loadDoctorsSchedulesTable();
