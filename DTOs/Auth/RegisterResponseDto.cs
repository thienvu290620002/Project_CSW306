namespace ClinicAppointment.DTOs.Auth
{
    public class RegisterResponseDto
    {
        public int UserId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string ActiveCode { get; set; } = string.Empty;
    }

}
