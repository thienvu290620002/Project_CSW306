namespace ClinicAppointment.DTOs.Doctors
{
    public class DoctorUpdateDto
    {
        // Các trường User có thể cập nhật
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public int? GenderId { get; set; }

        // Các trường Doctor
        public string? Specialization { get; set; }
        public int? Experience { get; set; }
        public int? RoomId { get; set; }
        public string? Biography { get; set; }
    }

}
