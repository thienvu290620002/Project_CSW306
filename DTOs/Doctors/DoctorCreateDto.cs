namespace ClinicAppointment.DTOs.Doctors
{
    public class DoctorCreateDto
    {
        // Các trường User
        public string FullName { get; set; } = default!;
        public string Email { get; set; } = default!;
        public string Phone { get; set; } = default!;
        public string Password { get; set; } = string.Empty;

        // Các trường Doctor
        public string? Specialization { get; set; }
        public int? Experience { get; set; }
        public int? RoomId { get; set; }
    }
}