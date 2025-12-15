namespace ClinicAppointment.DTOs.Doctors
{
    public class DoctorAttachDto
    {
        public int UserId { get; set; }

        public string? Specialization { get; set; }
        public int? Experience { get; set; }
        public int? RoomId { get; set; }
    }
}
