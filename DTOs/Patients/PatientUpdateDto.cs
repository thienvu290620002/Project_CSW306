namespace ClinicAppointment.DTOs.Patients
{
    public class PatientUpdateDto
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public int? GenderId { get; set; }
        public DateTime? Dob { get; set; }
        public string? Address { get; set; }
    }
}
