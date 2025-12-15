namespace ClinicAppointment.DTOs.Auth
{

    public class LoginResponseDto
    {
        public string Token { get; set; } = "";
        public string FullName { get; set; } = "";
        public string Role { get; set; } = "";
        public int? DoctorId { get; set; }
        public int? PatientId { get; set; }
    }
}
