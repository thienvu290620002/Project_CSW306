namespace ClinicAppointment.DTOs.Appointments
{

    public class AppointmentUpdateDto
    {
        public DateTime? AppointmentTime { get; set; }
        public string? Status { get; set; }
        public string? Reason { get; set; }
        public int? ScheduleId { get; set; }
    }

}
