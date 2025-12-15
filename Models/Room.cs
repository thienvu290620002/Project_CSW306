namespace ClinicAppointment.Models
{
    public class Room
    {
        public int RoomId { get; set; }
        public int? RoomNumber { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime? CreateAt { get; set; }
        public DateTime? UpdateAt { get; set; }

        public ICollection<Doctor> Doctors { get; set; } = new List<Doctor>();
    }
}
