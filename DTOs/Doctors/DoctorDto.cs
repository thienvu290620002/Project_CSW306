namespace ClinicAppointment.DTOs.Doctors
{
    public class DoctorDto
    {
        public int DoctorId { get; set; }
        public string FullName { get; set; } = default!;
        public string Email { get; set; } = default!;
        public string Phone { get; set; } = default!;
        public string? Specialization { get; set; }
        public int? Experience { get; set; }
        public int? RoomId { get; set; }
    }


}
