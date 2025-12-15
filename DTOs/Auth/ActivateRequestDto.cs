namespace ClinicAppointment.DTOs.Auth
{
    public class ActivateRequestDto
    {
        public string Email { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }
}
