namespace ClinicAppointment.DTOs.Appointments
{
    public class AppointmentStatusUpdateDto
    {
        public string Status { get; set; } = default!; // Pending, Confirmed, Completed, Cancelled
    }
}
