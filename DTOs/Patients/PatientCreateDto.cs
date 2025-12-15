namespace ClinicAppointment.DTOs.Patients
{
    public class PatientCreateDto
    {
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Phone { get; set; } = null!;
        public string Password { get; set; } = null!;  // Plain password
        public DateTime? Dob { get; set; }
        public string? Address { get; set; }
    }
}
