namespace ClinicAppointment.DTOs.Appointments
{
    public class AppointmentCreateDto
    {
        public int PatientId { get; set; }
        public int DoctorId { get; set; }
        public int? ScheduleId { get; set; }
        public DateTime AppointmentTime { get; set; }
        public string Status { get; set; } = "Pending";
        public string? Reason { get; set; }
    }
}
