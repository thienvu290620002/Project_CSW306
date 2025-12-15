namespace ClinicAppointment.DTOs.Appointments
{
    public class AppointmentBookDto
    {
        public int DoctorId { get; set; }
        public int? ScheduleId { get; set; }
        public DateTime AppointmentTime { get; set; }
        public string? Reason { get; set; }
    }

}
