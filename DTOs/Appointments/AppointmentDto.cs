using ClinicAppointment.DTOs.Patients;

namespace ClinicAppointment.DTOs.Appointments
{
    public class AppointmentDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public int DoctorId { get; set; }
        public int? ScheduleId { get; set; }
        public DateTime AppointmentTime { get; set; }
        public string Status { get; set; } = default!;
        public string? Reason { get; set; }
        public string? DoctorName { get; set; }
        public string? PatientName { get; set; }
        public PatientDto? Patient { get; set; }
    }

  



}
