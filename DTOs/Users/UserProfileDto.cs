namespace ClinicAppointment.DTOs
{
    public class UserProfileDto
    {
        public int UserId { get; set; }
        public string Fullname { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Phone { get; set; } = null!;
        public string RoleName { get; set; } = null!;

        public bool IsDoctor { get; set; }
        public bool IsPatient { get; set; }

        public int? DoctorId { get; set; } // nếu là doctor
        public int? PatientId { get; set; } // nếu là patient
    }
}
