using System.Text.Json.Serialization;

namespace ClinicAppointment.DTOs.Patients
{
    public class PatientDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Phone { get; set; } = null!;

        public int? GenderId { get; set; }
        public string? Gender { get; set; }
        public DateTime? Dob { get; set; }
        public string? Address { get; set; }
    }
}
