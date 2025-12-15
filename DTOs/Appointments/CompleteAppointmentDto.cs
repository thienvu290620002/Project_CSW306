namespace ClinicAppointment.DTOs.Appointments
{


    public class CompleteAppointmentDto
    {
        public string Diagnosis { get; set; } = default!;
        public string? Prescription { get; set; }
        public string? Note { get; set; }
    }
}
